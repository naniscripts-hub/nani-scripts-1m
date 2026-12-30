# NANI SCRIPTS 1M — setup guide

This is a mobile-friendly starter website. Visitors can browse and copy published Roblox Studio/Luau scripts. Only the configured owner email can sign in and manage scripts.

## 1. Create your Supabase project
1. Open https://supabase.com/ and create a project.
2. In Project Settings → API, copy the Project URL and the public anon/publishable key.
3. Open `config.js` and paste those values into `supabaseUrl` and `supabaseAnonKey`.
4. Do NOT use a `service_role` or secret key in `config.js`.

## 2. Create the scripts table and permissions
1. In Supabase, open SQL Editor → New query.
2. Paste all of `schema.sql` and run it.
3. In Authentication settings, disable public sign-ups.
4. In Authentication → Users, create the owner account with the configured email `naniscripts1M@gmail.com`.
5. Set a strong, unique password directly in Supabase. Do not share it in chat or put it in these files.
6. If Supabase asks for email confirmation, complete the confirmation flow.

The SQL policies make published scripts readable by visitors and restrict all create/edit/delete operations to the owner email.

## 3. Preview and publish
- You can preview `index.html` locally, but Supabase must be configured for login and saving to work.
- Upload `index.html`, `styles.css`, `config.js`, and `app.js` to a GitHub repository.
- In GitHub repository Settings → Pages, deploy from the `main` branch and `/ (root)`.
- Your site address will be shown by GitHub Pages after deployment.

## 4. Important
- The browser key is public by design; database security comes from Supabase Row Level Security.
- Never share your password, one-time codes, or Supabase service-role key.
- Publish only scripts you wrote or have permission to share, and use them for legitimate Roblox Studio development.
- This starter does not include file downloads; visitors only get a Copy code button.
