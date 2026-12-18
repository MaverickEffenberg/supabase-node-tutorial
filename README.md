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

## Deploy for free with Render and your DomaiNesia domain

The app requires Node.js 22–24. The included [`render.yaml`](./render.yaml) configures a free Render web service. Render free services can sleep after 15 minutes without requests, so the first visit after idle can take about a minute. This is suitable for a class demo, not production.

1. Sign in to Render and create a **Blueprint** from this public GitHub repository. Review `render.yaml` and select the free web-service plan.
2. During setup, enter `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` from Supabase **Project Settings → API**. Never provide a service-role/secret key, and do not upload `.env`.
3. Wait for the service to deploy and note its `*.onrender.com` hostname.
4. In the Render service's **Settings → Custom Domains**, add `supabase.mav.my.id`.
5. In MyDomaiNesia's DNS manager, add the CNAME record for host `supabase` pointing to the exact target shown in Render. Remove conflicting records for that subdomain, then verify the domain in Render. Render provisions HTTPS after DNS verification.
6. In Supabase **Authentication → URL Configuration**, set the Site URL to `https://supabase.mav.my.id` and add that address to the allowed redirect URLs.
7. Test `https://supabase.mav.my.id`.

The domain remains registered at DomaiNesia; Render runs the Node app. Render free web services support custom domains and managed TLS, but sleep when idle. See Render's [free service limits](https://render.com/docs/free), [custom domain guide](https://render.com/docs/custom-domains), and [Node.js version guide](https://render.com/docs/node-version).

## Submission links

- GitHub: https://github.com/MaverickEffenberg/supabase-node-tutorial
- Website target: `https://supabase.mav.my.id` after the Render service, DNS, and SSL steps above are complete.
