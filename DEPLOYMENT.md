# Deploying the storefront to Vercel

The site is a standard Next.js app, so Vercel needs no build configuration.
Vercel's free Hobby plan is for non-commercial projects only; a business site
needs the **Pro** plan.

## 1. Before the first deploy

1. **Allow the site's domains in the API's CORS settings.** The API
   (`el-moore.onrender.com`) currently only accepts `http://localhost:3000` and
   `http://localhost:3001`. Without this, listings, the showroom, favourites
   and sign-in fail in the browser. Add:
   - the production domain, e.g. `https://el-moore.com` (and `https://www.el-moore.com`)
   - the Vercel domain, e.g. `https://<project>.vercel.app`
   - optionally preview deployments, which get a new URL per branch (a pattern
     such as `https://<project>-*-<team>.vercel.app`, if the API supports one)
2. **Keep the API awake.** Free Render services sleep when idle; the first
   visitor then waits (or times out after 30s). Use a paid Render instance in
   production, ideally in the region closest to your visitors.

## 2. Create the project

1. In Vercel: **Add New → Project**, import the GitHub repository.
2. **Root Directory:** the folder containing this file (`storefront`) if the
   repository holds more than the storefront.
3. **Framework preset:** Next.js (detected). Build command, output directory
   and install command: leave the defaults.
4. **Node.js version:** comes from `engines` in `package.json` (24.x).

## 3. Environment variables

Set these in **Project → Settings → Environment Variables** for Production (and
Preview if previews should work). All are public (`NEXT_PUBLIC_`): they're built
into the browser code, so never put secrets in them. After changing one,
redeploy: they're read at build time.

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | The live domain, e.g. `https://el-moore.com`. If unset, Vercel's production domain is used. |
| `NEXT_PUBLIC_API_BASE_URL` | The API, e.g. `https://el-moore.onrender.com` |
| `NEXT_PUBLIC_R2_PUBLIC_BASE_URL` | Public R2 bucket URL (same as `.env.local`) |
| `NEXT_PUBLIC_R2_PRIVATE_BASE_URL` | Private R2 bucket URL (same as `.env.local`) |
| `NEXT_PUBLIC_MARKETER_PORTAL_URL` | The marketer portal; the footer's "Be A Marketer" link is inert until set |

## 4. Domain

**Project → Settings → Domains**: add the domain and follow the DNS
instructions. Then set `NEXT_PUBLIC_SITE_URL` to it and redeploy, and make
sure the domain is in the API's CORS list (step 1).

## 5. What happens automatically

- **Preview deployments** (every branch and pull request) are kept out of
  search engines: robots.txt disallows everything and pages carry `noindex`.
  Only the production deployment is indexable.
- **Images** are optimised by Vercel (AVIF/WebP) and cached for 30 days.
  Photos from the API are allowed from `*.r2.dev`; other hosts are served
  unoptimised. Image optimisation counts toward the plan's usage.
- **Sitemap** (`/sitemap.xml`) rebuilds at most hourly, including live
  listings and blog posts.

## 6. After the first deploy, check

- [ ] Home page showroom shows listings (if empty: CORS, step 1)
- [ ] A listing page and a blog post open
- [ ] Sign in works
- [ ] `https://<domain>/robots.txt` lists the sitemap on your domain
- [ ] Sharing the link (WhatsApp, X, LinkedIn) shows the El-Moore preview card
- [ ] The browser tab shows the El-Moore icon
