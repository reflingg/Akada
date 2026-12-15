# Connecting accounts to Supabase

Until these steps are done, the app runs in **demo mode**: sign up and sign in work, but accounts
are saved on that one device only.

## 1. Create the project (free)

1. Go to <https://supabase.com> and sign up (GitHub sign-in is quickest).
2. Click **New project**. Name it `bookwise`, set a strong database password (save it in a password
   manager), and pick the region closest to Nigeria (for example **West EU (Ireland)** or **Europe (Frankfurt)**).
3. Wait about 2 minutes for it to start.

## 2. Create the profiles table

1. In the project, open **SQL Editor** → **New query**.
2. Paste everything from [`schema.sql`](schema.sql) and click **Run**.

## 3. Set the sign-in settings

Open **Authentication** → **URL Configuration**:

- **Site URL**: your live web address (for example `https://bookwise.ng`). While testing on your
  computer, use `http://localhost:8000`.
- **Redirect URLs**: add both `http://localhost:8000/**` and your live address followed by `/**`.

Open **Authentication** → **Providers** → **Email** and check that **Confirm email** is on
(students must click a link in their email before they can sign in).

## 4. Connect the app

Open **Project Settings** → **API** and copy:

- **Project URL** (looks like `https://abcd1234.supabase.co`)
- **anon public** key (a long text starting with `eyJ`)

Paste them into `data/courses.js`:

```js
supabase: { url: "https://abcd1234.supabase.co", anonKey: "eyJ..." },
```

The anon key is **meant to be public**: it's safe in the app because Row Level Security
(from `schema.sql`) stops students reading each other's data.
**Never** paste the `service_role` key into the app. That one is a real secret.

## 5. Emails

Supabase's built-in email sender only allows a few emails per hour, which is fine for testing.
Before launch, connect a proper email service (for example Resend, free for 3,000 emails a month) under
**Project Settings** → **Authentication** → **SMTP Settings**.
