# CashFlow

Track income, expenses, budgets, bills, goals, client work/hours, and
shared expenses in one workspace.

- **App:** `index.html` (single-file frontend) + Supabase (auth + Postgres
  with row-level security per user)
- **Landing page:** `landing.html` · **Legal:** `privacy.html`, `terms.html`
- **Hosting:** Vercel (`vercel.json` sets security headers)
- **Before launch:** work through `SECURITY.md` — especially verifying RLS
  is enabled on every table in the live Supabase project, and running
  `supabase/delete_account.sql` once for self-service account deletion.
