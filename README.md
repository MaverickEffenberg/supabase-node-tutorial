# Supabase Students

Student CRUD app built with Express, Supabase Auth, Postgres RLS, and Supabase Realtime.

## Run locally

1. Use Node.js 22 or newer (required by the installed Supabase JS package).
2. Install dependencies:

   ```powershell
   npm install
   ```

3. Copy `.env.example` to `.env`, then set the Supabase project URL and **publishable** key:

   ```powershell
   Copy-Item .env.example .env
   ```

   A legacy `anon` key is also supported. Never use a `service_role` or secret key; `.env` is ignored by Git.
4. In Supabase **Authentication → Providers**, enable Email. In **SQL Editor**, run [`supabase-setup.sql`](./supabase-setup.sql) to create the table, authenticated-only RLS policies, and enable its Realtime publication.
5. Add `http://localhost:3000` to Supabase's allowed redirect URLs.
6. Start the server and open [http://localhost:3000](http://localhost:3000):

   ```powershell
   npm start
   ```

   Use `npm run dev` for automatic restarts during development.

Create an account in the page; confirm the email if Supabase requests it, then sign in. The student API validates the access token and forwards it to Postgres, so the signed-in user's RLS policies apply. The demo policies allow every authenticated user to manage all students; use owner-scoped policies for private data.

The browser subscribes directly to `public.students` with the signed-in Supabase client. Realtime events and CRUD requests are therefore subject to the same RLS rules.

## Deploy to DomaiNesia

The app is intended for a Node.js host (not static-only hosting) and requires Node.js 22 or newer. DomaiNesia's [hosting plans](https://www.domainesia.com/hosting/) list Node.js for Nimbus Go and higher tiers; verify that your account's cPanel offers a Node.js app feature and Node 22+ before deploying.

1. In MyDomaiNesia, check **Services → Hosting** to identify your package. If it has cPanel's **Setup Node.js App**, create a Node.js application using Node 22+, and set its application root to the project folder.
2. In cPanel, create the subdomain `supabase.mav.my.id` and associate it with the Node.js app. If DNS is managed separately, create the A/CNAME record using the target given by DomaiNesia. Enable HTTPS/SSL for the subdomain.
3. Deploy the public GitHub repository: `https://github.com/MaverickEffenberg/supabase-node-tutorial`. Use `server.js` as the startup file and install dependencies with `npm install`.
4. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the Node.js app's environment settings. Do not upload `.env` or use a service-role key. Ensure the hosting app supports persistent Node processes and long-lived Realtime connections.
5. In Supabase **Authentication → URL Configuration**, set the site URL to `https://supabase.mav.my.id` and add it to the allowed redirect URLs.
6. After DNS and SSL are active, test `https://supabase.mav.my.id`.

If your account does not include Node.js 22+ app hosting, use a DomaiNesia VPS with Node.js and a reverse proxy, or upgrade to a compatible hosting plan. The exact DNS target and cPanel options depend on the hosting package.

## Submission links

- GitHub: https://github.com/MaverickEffenberg/supabase-node-tutorial
- Website: `https://supabase.mav.my.id` after the DomaiNesia hosting, DNS, and SSL steps above are complete.
