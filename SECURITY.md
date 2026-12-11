# CashFlow — pre-launch security checklist

Code changes in this PR cover headers, legal pages, and password length.
The items below must be verified in dashboards — they cannot be fixed from
this repo, and the app is not launch-ready until they are done.

## Supabase (critical)

- [ ] **Row Level Security is ENABLED on every table** in the live project
      (transactions, budgets, goals, bills, recurring, friends, people,
      expense_splits, split_participants, client_work_entries,
      dhoot_work_rates, dhoot_work_shifts, dhoot_work_clock,
      dhoot_pay_receipts). The setup SQL in `index.html` only helps if it was
      actually run. Check: Database → Tables → each table shows RLS enabled
      with owner-only policies, and no policy grants access to `anon`.
- [ ] Two-account test: create accounts A and B, add data as A, then confirm
      B sees none of A's rows (in the app and via direct REST calls with the
      publishable key + B's token).
- [ ] Auth → Providers → Email: **Confirm email** ON.
- [ ] Auth → Policies / password settings: minimum length **10+**,
      leaked-password protection ON (if available on your plan).
- [ ] Auth → Rate limits / CAPTCHA: enable CAPTCHA (hCaptcha/Turnstile) for
      sign-up, sign-in, and password reset if available.
- [ ] Auth → URL configuration: Site URL is the production domain only;
      redirect allow-list contains only production (and preview if needed) —
      no wildcards you don't control.
- [ ] Never put the `service_role` key in frontend code, this repo, or
      Vercel client env vars. Only the publishable/anon key belongs here.
- [ ] Database backups enabled / point-in-time recovery considered;
      test a restore or at least a manual export.

## Vercel

- [ ] Custom domain connected with HTTPS; `vercel.json` security headers
      verified live (e.g. securityheaders.com) after deploy.
- [ ] CSP note: the app uses inline scripts/handlers, so `script-src`
      includes `'unsafe-inline'`. Removing inline handlers later would let
      this be tightened. Test imports/exports/PDF after deploy — CSP can
      block workers/blobs if directives need adjusting.
- [ ] Deployment protection / preview URLs reviewed so previews with real
      data access are not publicly guessable.

## App / product

- [ ] Replace `support@example.com` in `privacy.html` and `terms.html`
      with a real monitored support email.
- [ ] Self-service account deletion: today deletion is by email request.
      For app-store launch, add a Supabase Edge Function (service-role,
      server-side only) that deletes the auth user; tables cascade via
      `on delete cascade`.
- [ ] Hide/remove the in-app "Copy complete database setup SQL" buttons
      once setup is complete — they expose the full schema to every
      signed-in user and look unfinished.
- [ ] Lucide script still has no SRI hash (see comment in `index.html`);
      add a verified digest or self-host it.
- [ ] Error monitoring + uptime check set up; a way for users to report
      security issues (this file / support email).

## Reporting

Security issues: email the support address above. Please do not access
other users' data while testing.
