# Supabase Students

Express app for managing student rows in a Supabase Postgres table. The server already subscribes to Postgres changes for `public.students` and relays them to the page using Server-Sent Events. The auth middleware exists, but the current page and student API do not yet sign users in or require a token.

## Run locally

1. Install Node.js 18.11 or newer.
2. Install dependencies:

   ```powershell
   npm install
   ```

3. Ensure the project-root `.env` contains:

   ```dotenv
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_KEY=your-publishable-or-legacy-anon-key
   ```

   `.env.example` is a template. `SUPABASE_KEY` must be a browser-safe publishable/anon key, never a service-role or secret key. Keep `.env` local; it is ignored by Git.
4. Ensure the Supabase project has a `public.students` table with `id`, `name`, `major`, and `gpa` columns. If setting up a new table, see [`supabase-setup.sql`](./supabase-setup.sql). The script's authenticated-only policies should be applied only after the app's API has been wired to pass and enforce the user's access token; the current API is not yet authenticated.
5. Start the server:

   ```powershell
   npm start
   ```

   Then open [http://localhost:3000](http://localhost:3000). Use `npm run dev` to restart automatically when server files change.

## Add Supabase Authentication

1. Enable the Email provider in **Supabase Dashboard → Authentication → Providers** and configure the allowed redirect URL (for local work, `http://localhost:3000`).
2. Create a browser Supabase client using the project URL and publishable/anon key. This is safe to expose; never put a service-role key in browser code.
3. Use `supabase.auth.signUp({ email, password })` and `supabase.auth.signInWithPassword({ email, password })` in the page. Store the resulting session using the Supabase client and provide a sign-out control.
4. On API requests, send `Authorization: Bearer <session.access_token>`. Attach the existing `protect` middleware to the student router (`router.use(protect)` in `src/routes/studentRoutes.js`). Forward the same bearer token to the Supabase client used by the controllers so Postgres RLS evaluates the signed-in user, rather than the anonymous key.
5. After the API and page both use authenticated sessions, run the RLS policies in `supabase-setup.sql`. Those demo policies let any signed-in user read and change all student rows; use owner-based policies for private data.

## Realtime

The current implementation uses Supabase Realtime `postgres_changes` in `server.js`, then forwards table changes through `/events`; `public/script.js` listens and refreshes the table. Realtime must be enabled for `public.students` in the `supabase_realtime` publication (the SQL setup does this). If you switch to authenticated-only RLS, subscribe from the browser using the signed-in Supabase client, or otherwise ensure the subscription carries an authorized user's token; the current server-side anonymous subscription will not receive rows protected from anonymous users.

## GitHub and website submission

Repository: https://github.com/MaverickEffenberg/supabase-node-tutorial

The project is not deployed to a public website yet. Deploy the Express server to a Node.js host; set `SUPABASE_URL`, `SUPABASE_KEY`, and `PORT` as deployment environment variables, then add the deployed domain to Supabase's allowed redirect URLs.
