RUN UNION ON YOUR COMPUTER
1. Install Node.js (LTS version) from nodejs.org.
2. Unzip union-web.zip. Open the union-web folder.
3. Open a terminal in that folder (Windows: type cmd in the folder's address bar, press Enter).
4. Type:  npm install     (first time only)
5. Type:  npm run dev
6. Open http://localhost:3000 in your browser. Press Ctrl+C in the terminal to stop.

MAKE YOURSELF ADMIN (after you create your account on the site)
In Supabase > SQL Editor, put your email in this line and press Run:
insert into public.admins (user_id) select id from auth.users where email = 'YOUR_EMAIL';

The file .env.local holds your project address and publishable key. It may be hidden.
