(() => {
  const cfg = window.NANI_CONFIG || {};
  const ready = cfg.supabaseUrl && cfg.supabaseAnonKey &&
    !cfg.supabaseUrl.includes("PASTE_") && !cfg.supabaseAnonKey.includes("PASTE_");
  const $ = id => document.getElementById(id);
  $("year").textContent = new Date().getFullYear();
  const grid = $("scriptGrid"), panel = $("ownerPanel"), dialog = $("loginDialog");
  let db = null, currentUser = null, scripts = [];

  function message(el, text, error=false){ el.textContent=text; el.style.color=error?"#fca5a5":"#9aa9c2"; }
  function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function codeBlock(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
  function ownerAllowed(user){return !!user && (user.email||"").toLowerCase()===cfg.ownerEmail.toLowerCase();}

  if(ready && window.supabase) db = window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
  else grid.innerHTML='<p class="muted">Setup needed: add your Supabase project URL and public anon key in config.js, then follow README.md.</p>';

  async function loadScripts(){
    if(!db) return;
    let query=db.from("scripts").select("id,title,description,category,code,published,created_at").order("created_at",{ascending:false});
    if(!currentUser || !ownerAllowed(currentUser)) query=query.eq("published",true);
    const {data,error}=await query;
    if(error){grid.innerHTML='<p class="muted">Could not load scripts. Check your Supabase setup and table policies.</p>';return;}
    scripts=data||[]; renderScripts();
    if(currentUser && ownerAllowed(currentUser)) renderManage();
  }
  function renderScripts(){
    const q=$("search").value.trim().toLowerCase();
    const shown=scripts.filter(s=>[s.title,s.description,s.category].join(" ").toLowerCase().includes(q));
    grid.innerHTML=shown.length?shown.map(s=>`<article class="script-card"><span class="tag">${escapeHtml(s.category)}</span><h3>${escapeHtml(s.title)}</h3><p>${escapeHtml(s.description||"No description yet.")}</p><div class="card-actions"><button class="primary" data-copy="${escapeHtml(s.id)}">Copy code</button></div></article>`).join(""):'<p class="muted">No scripts found yet.</p>';
    grid.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",()=>copyScript(b.dataset.copy,b)));
  }
  async function copyScript(id,button){
    const s=scripts.find(x=>x.id===id); if(!s)return;
    try{await navigator.clipboard.writeText(s.code);button.textContent="Copied!";setTimeout(()=>button.textContent="Copy code",1300);}
    catch{const t=document.createElement("textarea");t.value=s.code;document.body.appendChild(t);t.select();document.execCommand("copy");t.remove();button.textContent="Copied!";setTimeout(()=>button.textContent="Copy code",1300);}
  }
  function renderManage(){
    $("manageList").innerHTML=scripts.length?scripts.map(s=>`<div class="manage-item"><div><strong>${escapeHtml(s.title)}</strong><p class="muted">${escapeHtml(s.category)} · ${s.published?"Published":"Unpublished"}</p></div><div class="manage-actions"><button class="outline" data-edit="${escapeHtml(s.id)}">Edit</button><button class="outline" data-delete="${escapeHtml(s.id)}">Delete</button></div></div>`).join(""):'<p class="muted">You have not uploaded any scripts yet.</p>';
    $("manageList").querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editScript(b.dataset.edit));
    $("manageList").querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>deleteScript(b.dataset.delete));
  }
  function editScript(id){
    const s=scripts.find(x=>x.id===id);if(!s)return;
    $("scriptId").value=s.id;$("title").value=s.title;$("category").value=s.category;$("description").value=s.description||"";
    $("code").value=s.code;$("published").checked=s.published;$("formHeading").textContent="Edit script";
    $("cancelEdit").classList.remove("hidden");$("scriptForm").scrollIntoView({behavior:"smooth"});
  }
  function resetForm(){$("scriptForm").reset();$("scriptId").value="";$("published").checked=true;$("formHeading").textContent="Upload a script";$("cancelEdit").classList.add("hidden");}
  async function deleteScript(id){
    if(!confirm("Delete this script? This cannot be undone."))return;
    const {error}=await db.from("scripts").delete().eq("id",id);
    if(error){alert("Delete failed: "+error.message);return;}await loadScripts();
  }
  $("search").addEventListener("input",renderScripts);
  $("loginOpen").onclick=()=>dialog.showModal();
  $("loginClose").onclick=()=>dialog.close();
  $("loginForm").onsubmit=async e=>{
    e.preventDefault();if(!db)return;
    message($("loginMessage"),"Signing in…");
    const {data,error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
    if(error){message($("loginMessage"),error.message,true);return;}
    if(!ownerAllowed(data.user)){await db.auth.signOut();message($("loginMessage"),"This account is not the configured owner account.",true);return;}
    currentUser=data.user;dialog.close();$("loginForm").reset();panel.classList.remove("hidden");await loadScripts();panel.scrollIntoView({behavior:"smooth"});
  };
  $("logout").onclick=async()=>{await db.auth.signOut();currentUser=null;panel.classList.add("hidden");await loadScripts();};
  $("cancelEdit").onclick=resetForm;
  $("scriptForm").onsubmit=async e=>{
    e.preventDefault();if(!db||!ownerAllowed(currentUser)){message($("formMessage"),"Owner login required.",true);return;}
    const payload={title:$("title").value.trim(),category:$("category").value,description:$("description").value.trim(),code:$("code").value,published:$("published").checked};
    const id=$("scriptId").value;
    const result=id?await db.from("scripts").update(payload).eq("id",id):await db.from("scripts").insert(payload);
    if(result.error){message($("formMessage"),result.error.message,true);return;}
    message($("formMessage"),"Saved successfully.");resetForm();await loadScripts();
  };
  if(db){
    db.auth.getSession().then(async({data})=>{
      currentUser=data.session?.user||null;
      if(currentUser && ownerAllowed(currentUser)){panel.classList.remove("hidden");}
      else if(currentUser){await db.auth.signOut();currentUser=null;}
      await loadScripts();
    });
    db.auth.onAuthStateChange(async(_event,session)=>{
      currentUser=session?.user||null;
      if(currentUser && ownerAllowed(currentUser))panel.classList.remove("hidden");
      else panel.classList.add("hidden");
    });
  }
})();