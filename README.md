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

## Deploy to CloudPanel

The app requires Node.js 22–24. The target site is `supabase.mav.my.id`, hosted as a separate Node.js site in CloudPanel. Keep it isolated from other sites: use its own site user and app port, and only add or change the `supabase` DNS record.

1. In CloudPanel, create a **Node.js** site for `supabase.mav.my.id` using Node 24 LTS and an unused app port (the current site uses `3020`). CloudPanel creates the site's root directory and dedicated user.
2. Point the `supabase` DNS record at the server IP shown in CloudPanel. Do not change DNS records for other subdomains. Once DNS resolves, issue an SSL certificate for this domain in the site's **SSL/TLS** page.
3. Connect over SSH as the new site's user and clone this repository into the site's root directory (shown in CloudPanel), then install dependencies:

   ```sh
   git clone https://github.com/MaverickEffenberg/supabase-node-tutorial.git .
   npm ci
   ```

4. Create a `.env` file in the project directory with the Supabase project URL and **publishable** key:

   ```dotenv
   SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   PORT=3020
   ```

   Never use a `service_role` or secret key. Keep `.env` on the server; do not commit it.
5. Start `npm start` under a persistent process manager such as PM2 so the app stays up after SSH disconnects and restarts after a server reboot. CloudPanel's Node.js app port and `PORT` in `.env` must match.
6. In Supabase **SQL Editor**, run [`supabase-setup.sql`](./supabase-setup.sql). In **Authentication → URL Configuration**, set the Site URL to `https://supabase.mav.my.id` and add it to the allowed redirect URLs.
7. Test `https://supabase.mav.my.id`, create an account, sign in, and verify student CRUD and Realtime updates.

If SSH is unavailable, confirm the server's SSH port and firewall policy with the CloudPanel administrator; do not change global firewall or other site settings as a workaround.

[`render.yaml`](./render.yaml) remains available as an optional Render deployment fallback. Render's free service may sleep when idle; see its [free service limits](https://render.com/docs/free), [custom domain guide](https://render.com/docs/custom-domains), and [Node.js version guide](https://render.com/docs/node-version).

## Submission links

- GitHub: https://github.com/MaverickEffenberg/supabase-node-tutorial
- Website target: https://supabase.mav.my.id (DNS, deployment, Supabase setup, and SSL must be completed before it is live).
