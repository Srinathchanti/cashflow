# CashFlow — security checklist

Status as of 2026-12-11, after the dashboard hardening session and the
launch-polish PR. Checked items were verified live; unchecked items are
the remaining manual steps.

## Supabase

- [x] **Row Level Security ENABLED on all 14 tables** (transactions,
      budgets, goals, bills, recurring, friends, people, expense_splits,
      split_participants, client_work_entries, dhoot_work_rates,
      dhoot_work_shifts, dhoot_work_clock, dhoot_pay_receipts) — verified
      in the dashboard, owner-only policies on every table.
- [x] Duplicate legacy `own` policies tightened from role `public` to
      `authenticated` (36 policies converted, 0 public policies remain).
- [x] Self-service account deletion installed: `delete_my_account()` RPC
      (see `supabase/delete_account.sql`), execute granted to
      `authenticated` only; Tools → Delete account works end to end.
- [x] Auth → Email: **Confirm email** ON, anonymous sign-ins OFF,
      minimum password length **10** (verified saved).
- [x] Auth → URL configuration: Site URL `https://cashflowog.vercel.app`,
      redirect allow-list `https://cashflowog.vercel.app/**`.
      (Update both when a custom domain is connected. The landing page
      forwards auth-hash links from `/` to `/app`, so email links keep
      working with the landing front door.)
- [ ] Two-account test: create accounts A and B, add data as A, then
      confirm B sees none of A's rows.
- [ ] Leaked-password protection — unavailable on the Free plan
      (Pro+ only); enable if the project is upgraded.
- [ ] CAPTCHA (hCaptcha/Turnstile) for sign-up/sign-in/reset — needs
      provider keys first; enabling without keys breaks auth. When keys
      exist, also add the CAPTCHA widget + token to the auth forms.
- [ ] Database backups / point-in-time recovery considered; test a
      restore or at least a manual export.
- Never put the `service_role` key in frontend code, this repo, or
  Vercel client env vars. Only the publishable key belongs here
  (enforced by `tests/smoke.test.mjs`).

## Vercel / headers

- [x] `vercel.json` security headers live: CSP, HSTS,
      X-Content-Type-Options, X-Frame-Options DENY, Referrer-Policy,
      Permissions-Policy. `/` serves the landing page, `/app` the app.
- [ ] Custom domain connected with HTTPS; then update Supabase Site
      URL/redirects, canonical + absolute `og:image` URLs (TODO comments
      in `index.html` / `landing.html`), and re-verify headers
      (e.g. securityheaders.com).
- [ ] Deployment protection / preview URLs reviewed so previews with
      real data access are not publicly guessable.

### Removing CSP `'unsafe-inline'` (path)

`script-src` still includes `'unsafe-inline'` because the app is a
single file with ~224 inline `onclick=` handlers (~40 more
`oninput/onchange/onsubmit`) plus inline `<script>` blocks. To drop it:

1. Extract inline scripts to external files (or hash/nonce them —
   impractical at this size).
2. Replace inline handlers with `addEventListener` / event delegation
   (a `data-action` attribute + one delegated listener covers most).
3. Move inline `style=` attributes out or keep `style-src
   'unsafe-inline'` (lower risk) while tightening `script-src` first.
4. Ship CSP as `Content-Security-Policy-Report-Only` for a week, fix
   violations, then enforce.

This pairs naturally with splitting `index.html` into modules — the
main code-quality follow-up after launch.

## App / product

- [x] Privacy policy + terms live, linked from sign-up; support email
      pulimamidisrinath123@gmail.com.
- [x] In-app "Copy complete database setup SQL" buttons hidden from
      signed-in users.
- [x] SRI hashes on all CDN scripts (including Lucide); heavy
      export/import libraries lazy-loaded with the same digests.
- [x] Smoke tests + CI (`tests/smoke.test.mjs`,
      `.github/workflows/ci.yml`).
- [ ] Error monitoring + uptime check set up.

## Reporting

Security issues: pulimamidisrinath123@gmail.com. Please do not access
other users' data while testing.
