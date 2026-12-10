---
"@repo/db": patch
"uenroll-scraper": patch
---

Apply pending production database migrations before deploying the scraper after CI passes on main. Drizzle now loads only server environment settings, so migrations can run without a frontend analytics key.
