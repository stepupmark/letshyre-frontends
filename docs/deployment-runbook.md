# Deployment runbook

How the three frontends get from `main` to the internet, how to set each one up from nothing, and
what to do when a deploy fails. [deployment.md](deployment.md) explains the design and why each
choice was made; this page is the hands-on guide. [ADR 0022](adr/0022-hosting-s3-cloudfront.md)
records the decision.

| App       | Live at            | Bucket                        | CloudFront functions                    | GitHub environment     |
| --------- | ------------------ | ----------------------------- | --------------------------------------- | ---------------------- |
| marketing | `beta.letshyre.ai` | `letshyre-prod-web-marketing` | `marketing-router`, `marketing-headers` | `marketing-production` |
| app       | `app.letshyre.ai`  | `letshyre-prod-web-app`       | `app-router`, `app-headers`             | `app-production`       |
| admin     | `adm.letshyre.ai`  | `letshyre-prod-web-admin`     | `admin-router`, `admin-headers`         | `admin-production`     |

- `main` is production. There is no staging.
- AWS region for the buckets: **ap-south-1** (Mumbai). The certificate is in **us-east-1**,
  because CloudFront only reads certificates from there.
- DNS is at **GoDaddy** (`ns29/ns30.domaincontrol.com`). Route 53 isn't used.
- Everything in AWS is set up by hand in the console. The edge function code lives in
  `infra/cloudfront/`; the deploy scripts in `tooling/deploy/`.
- Never paste access keys, passwords or MFA codes into chat, issues, commits or docs.

---

## Contents

1. [How it fits together](#1-how-it-fits-together)
2. [What happens on every deploy](#2-what-happens-on-every-deploy)
3. [One-time AWS setup](#3-one-time-aws-setup)
4. [Setting up one app (bucket, functions, distribution, DNS)](#4-setting-up-one-app)
5. [The deploy user (IAM)](#5-the-deploy-user-iam)
6. [GitHub setup](#6-github-setup)
7. [The first deploy of an app](#7-the-first-deploy-of-an-app)
8. [Day to day](#8-day-to-day)
9. [Rolling back](#9-rolling-back)
10. [Changing things later](#10-changing-things-later)
11. [Troubleshooting](#11-troubleshooting)
12. [Monitoring](#12-monitoring)
13. [Outside AWS and GitHub](#13-outside-aws-and-github)
14. [Moving marketing to `www.letshyre.ai`](#14-moving-marketing-to-wwwletshyreai)
15. [Reference](#15-reference)

---

## 1. How it fits together

```
 developer ── pull request ──► CI (ci.yml): lint, typecheck, tests, builds, Lighthouse, e2e
                                   │  merge (branch protection requires the `ci` check)
                                   ▼
 push to main ──► Deploy (deploy.yml)
                    verify  → the whole of ci.yml again, on the pushed commit
                    plan    → which apps changed since each one's last successful deploy
                    build   → one job per app, with the repository variables → artifact
                    deploy  → one job per app, in <app>-production, with the AWS key
                                   │
                                   ▼
             S3 bucket (private) ◄── OAC ── CloudFront distribution ◄── GoDaddy CNAME ◄── visitors
                                             viewer request:  <app>-router
                                             viewer response: <app>-headers
```

- **Three of everything.** Each app has its own bucket, distribution, functions, WAF rules and
  GitHub environment. A bad deploy of one can't touch the others.
- **The bucket is private.** Only its distribution can read it, through Origin Access Control
  (OAC). S3 static website hosting stays off.
- **The router function** (viewer request) sends any other host to the canonical one, and decides
  which S3 file answers a URL. For the SPAs: files under `/assets/` and a few root files pass
  through; every other path gets `/index.html`. For marketing, `/` uses the saved homepage or `/en`.
  The router strips trailing slashes and nested `/index.html` suffixes. Locale pages map to `<path>/index.html`.
- **The headers function** (viewer response) turns each HTML file's CSP from S3 metadata into a
  header, removes every `x-amz-*` header, and adds HSTS, `nosniff`, `X-Frame-Options`,
  `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Permissions-Policy` and `X-Robots-Tag`.
- **The build has no AWS access, and the deploy never builds.** What ships is the build job's
  artifact.

---

## 2. What happens on every deploy

### 2.1 Triggers

| Trigger               | What `plan` picks                                                                                                                                                          | Runs `verify` (CI) first |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| Push to `main`        | Every app whose files changed since the commit of **its last successful deployment**, built at the pushed commit. An app with no successful deployment yet always deploys. | Yes                      |
| Nightly, 00:30 UTC    | Marketing only, rebuilt at the commit that's **live** (not `main`'s head), so future-dated blog posts go live. Nothing if marketing has never deployed.                    | No: that commit passed   |
| Run workflow (manual) | The app you pick (`all`, `marketing`, `app` or `admin`), at the head of the branch you run it on.                                                                          | Yes                      |

What counts as a change to an app (`tooling/deploy/affected.ts`):

- anything under `apps/<app>/`;
- shared files, which count for **every** app: `packages/`, `tooling/csp.ts`, `tooling/deploy/`,
  `.github/workflows/deploy.yml`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`,
  `turbo.json`, `.nvmrc`.

Docs, `infra/cloudfront/`, `ci.yml` and other files deploy nothing. Because the comparison is with
the last **successful** deploy rather than the previous commit, a failed deploy is caught up by the
next push. If the deployed commit has vanished from history (a force-push), every app deploys.

After that, the `enabled` step keeps only the apps listed in `ENABLED` in
`.github/workflows/deploy.yml`. Today that's all three: `'["marketing", "app", "admin"]'`.

### 2.2 The jobs, in order

| Job      | Where it runs                     | What it does                                                                                                                                                                                                                                      |
| -------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `verify` | calls `ci.yml`                    | The full CI for all three apps: lint, typecheck, unit tests, tooling lint and typecheck, `test:edge`, `test:deploy`, `test:i18n`, `ui:drift`, `knip`, the builds, Lighthouse, the app's critical Playwright journeys. Skipped on the nightly run. |
| `plan`   | `ubuntu-24.04`, 5 min             | Runs `affected.ts`, then filters by `ENABLED`. Output: `include=[{"app":"…","ref":"<sha>"}]`.                                                                                                                                                     |
| `build`  | one per app, 30 min, no AWS       | Checks out `ref` with full history (sitemap dates come from `git log`), installs everything, runs `pnpm turbo run build --filter=<app> --concurrency=1`, uploads `build/client` + `build/csp.map` as `build-<app>`, kept 30 days.                 |
| `deploy` | one per app, side by side, 30 min | In the `<app>-production` environment. Steps below.                                                                                                                                                                                               |

The `deploy` job's steps:

1. **Check out** this run's commit (for the deploy scripts only) and install the root workspace's
   dependencies (`--filter letshyre`: just the AWS SDK).
2. **Check the settings** (`preflight.ts`): `AWS_REGION`, `BUCKET`, `DISTRIBUTION_ID`, `SITE_HOST`
   must be set and look right; `CLOUDFRONT_DOMAIN` and `CSP_MODE` must look right when set. Fails
   in seconds on a typo. For marketing it also checks that `VITE_SITE_URL` is on `SITE_HOST`, that
   `infra/cloudfront/marketing-hosts.json` serves that host rather than redirecting it, and that the
   file and `VITE_INDEXABLE` agree on whether it's indexed. Warns, without failing, if `SITE_HOST`
   doesn't resolve in DNS yet.
3. **Download** the `build-<app>` artifact into `apps/<app>/build`.
4. **Sign in to AWS** with the repository secrets `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`.
5. **Plan the deploy** (`deploy.ts --dry-run`): reads the bucket and its manifest, prints what
   would be uploaded, removed and pruned, and sets `needed` (whether the files or the live commit
   would change).
6. **Record the deploy** (`record.ts start`), only when `needed`: creates a GitHub deployment in
   `<app>-production` for the **built** commit, marked in progress.
7. **Upload and invalidate** (`deploy.ts`), described in 2.3.
8. **Record it live**: marks the deployment `success` with the site's URL. This happens before the
   smoke test, because once the files are uploaded that build is what's serving.
9. **Record the failure**: if the upload failed or the job was cancelled, marks the deployment
   `failure`.
10. **Smoke test** (`smoke.ts`), described in 2.4.
11. **Tell IndexNow**: marketing only, and only when `VITE_INDEXABLE` is `true` and `INDEXNOW_KEY` is
    set (after the move to `www.`). It sends nothing, with a warning, until the live host serves
    this build's key file and an `/en` without `noindex`.

Rules the workflow keeps:

- Only one Deploy run at a time (`concurrency: deploy-production`), never cancelled halfway. GitHub
  keeps one run waiting behind it; a newer waiting run replaces the older waiting one.
- `permissions: {}` at the top; each job asks for only what it needs. Only `deploy` can write
  deployment records.
- One app's failed build doesn't stop the other apps' deploys. Its own deploy job fails at the
  artifact download.
- Every action is pinned to a commit SHA; Dependabot proposes updates weekly after a 14-day
  cooldown, and npm updates after 7 days.

### 2.3 What `deploy.ts` does to the bucket

1. **Reads the build**: every file under `build/client`, minus files that must never be served:
   dotfiles, `*.md`, `*.xml.data`, `*.json.data`, and marketing's root `index.html` (a fallback
   shell; the edge redirects `/` to a localized homepage). Each file gets a content type from a fixed table (an
   unknown extension fails the deploy), a cache header, and for HTML its CSP from `csp.map` as S3
   metadata (`x-amz-meta-csp`, `x-amz-meta-csp-mode`). Marketing's `404/index.html` gets no CSP
   metadata, because no viewer-response function runs on errors.
2. **Checks the bucket.** It stops if `_deploy/manifest.json` names another app ("check BUCKET"),
   or if the bucket has files but no manifest at all. That's what keeps a mistyped `BUCKET` from
   overwriting the wrong site.
3. **First deploy only**: writes an empty manifest that claims the bucket for this app, so a first
   deploy that fails halfway can be retried.
4. **Uploads in four phases**, each finished before the next starts, 16 files at a time, stopping
   new uploads after the first failure:
   1. `assets/*` not already in the bucket (hashed names never change content);
   2. public files (images, `robots.txt`, `sitemap.xml`, …);
   3. `.data` files (marketing);
   4. HTML.

   Files other than assets upload only when their **fingerprint** (bytes + content type + cache
   header + CSP metadata) differs from the last manifest's.

5. **Removes** files that left the build, **except** `assets/*`: a tab opened on the previous
   release may still load them.
6. **Invalidates `/*`** if anything was uploaded or removed, and waits up to 15 minutes for it to
   complete. Nothing changed means no invalidation.
7. **Prunes** old assets that left the build more than **30 days** ago (counted from the deploy
   that dropped them).
8. **Writes the new manifest** (`_deploy/manifest.json`, `no-store`): the app, the commit, the time,
   every file's fingerprint, and when each retired asset left. A deploy that fails before this
   step leaves the old manifest, so the next deploy re-sends anything half done.

Cache headers it sets:

| Files                                                                                   | `Cache-Control`                                         |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `assets/*`                                                                              | `public, max-age=31536000, immutable`                   |
| `.html`, `.data`, `.xml`, `.txt`, `.json`, `.webmanifest`                               | `public, max-age=0, s-maxage=31536000, must-revalidate` |
| everything else (images, favicons, `og/*`, fonts outside `assets/`, `.csv`, `.docx`, …) | `public, max-age=86400, s-maxage=31536000`              |

Browsers revalidate HTML on every visit (a cheap 304); the edge keeps it until the next deploy's
invalidation.

### 2.4 What the smoke test checks

`smoke.ts` calls the live site through CloudFront with plain `fetch`, three tries per URL with a
10-second timeout. It stops at once if `SITE_HOST` doesn't resolve. Any `x-amz-meta-*` header on
any response is a failure.

**App and admin**

- `/` and a dashboard route (`/employer/dashboard` for app, `/candidates` for admin): 200 HTML with
  the CSP header (ending in `frame-ancestors 'none'`), HSTS, `nosniff`, `X-Frame-Options: DENY`
  and `X-Robots-Tag: noindex`.
- `/shared-scorecard/abc.def`: 200 HTML (a route with a dot still gets the shell).
- `/_deploy/manifest.json`: 200 HTML, i.e. the shell, never the manifest.
- A real `/assets/*.js`: 200 with `immutable`.
- `/assets/does-not-exist-0000.js`: 404 and **not** HTML.
- `https://<CLOUDFRONT_DOMAIN>/en`: 301 to `https://<SITE_HOST>/en`.

**Marketing**

- `/` and `/index.html` return 302 with `Cache-Control: private, no-store`. Without a saved language,
  `/?utm_source=smoke` redirects to `/en?utm_source=smoke`. With `lh_locale=hi`, it redirects to `/hi?utm_source=smoke`.
- `/en/` → 301 `/en` and `/en/pricing/index.html` → 301 `/en/pricing`.
- `/en` and `/en/pricing`: 200 HTML with the CSP header and the security headers. `/en` has
  `X-Robots-Tag: noindex` exactly when the build's `/en` page is `noindex`, and none
  otherwise.
- `/en.data`: 200 `text/x-script`. `/sitemap.xml`: 200 XML. `/robots.txt`: 200 `text/plain`.
- `/en/does-not-exist`: 404 HTML with HSTS, `nosniff` and `X-Frame-Options` `DENY` or `SAMEORIGIN`.
- `/en/policy` and an English-only page under `/hi/`: 404.
- `/_deploy/manifest.json`: 404 HTML.
- A real asset is `immutable`; a missing asset is a 404; the CloudFront domain 301s to the host.

A failed smoke test fails the run. It does **not** roll back on its own (section 9).

---

## 3. One-time AWS setup

Done once for the whole account. Skip what already exists.

### 3.1 Account

1. Root user: turn on MFA, then stop using it.
2. **IAM Identity Center** → create an admin user for yourself and use that from now on.
3. **CloudTrail** → create a trail with management events.
4. **Billing → Budgets** → a monthly cost budget of **$30** with an email alert.

### 3.2 Certificate (ACM)

1. Switch the console region to **US East (N. Virginia) us-east-1**.
2. **Certificate Manager** → Request → Request a public certificate.
3. Domain names: `letshyre.ai` **and** `*.letshyre.ai`. Validation: **DNS validation**. Key
   algorithm: RSA 2048.
4. ACM shows one CNAME name/value pair (both names share it).
5. In **GoDaddy** → My Products → `letshyre.ai` → DNS → DNS Records:
   - If there are any **CAA** records, add one: `0 issue "amazon.com"`. Without it ACM can't
     issue. (There were none on 19 Nov 2026.)
   - Add a **CNAME**. GoDaddy adds `.letshyre.ai` itself, so the **Name** is only the part before
     it (for example `_3f2a…`); the **Value** is ACM's value. **Never delete this record**: ACM
     renews the certificate with it every year.
6. Wait until the certificate says **Issued** (usually 5–30 minutes).

This one certificate covers `beta.`, `app.`, `adm.`, `www.` and the apex.

---

## 4. Setting up one app

Do this once per app. The order used was app, then admin, then marketing. The steps use
**admin's** names; swap in the other app's names from the table at the top. Steps marked
**marketing only** are skipped for app and admin.

Gather these as you go; you'll need them in sections 5 and 6:

- the distribution **ID** (`E…`)
- the distribution **domain** (`dXXXXXXXXXXXXX.cloudfront.net`)
- the **account ID** (12 digits, top-right menu of the console)

### 4.1 S3 bucket

Console region: **ap-south-1**.

1. **S3 → Create bucket**: name `letshyre-prod-web-admin`, General purpose.
2. Object Ownership: **ACLs disabled** (bucket owner enforced).
3. **Block all public access**: on (all four boxes).
4. Bucket versioning: **Enable**.
5. Default encryption: **SSE-S3**, bucket key enabled.
6. Create. Then **Management → Create lifecycle rule**:
   - Name `cleanup`, apply to all objects.
   - **Permanently delete noncurrent versions of objects**: 30 days after they become noncurrent.
   - **Delete expired object delete markers or incomplete multipart uploads**: tick expired object
     delete markers.
7. **Properties → Static website hosting**: leave **disabled**.
8. Leave the bucket **empty**. The first GitHub deploy fills it and writes the manifest. A bucket
   with files but no manifest makes the deploy stop (section 11).

Check: the Permissions tab says "Bucket and objects not public".

### 4.2 CloudFront functions

**CloudFront → Functions → Create function**, twice. On the flat-rate plans a function can't be
shared between distributions, so each app has its own pair.

**`admin-router`** (viewer request)

1. Name `admin-router`, runtime **cloudfront-js-2.0**.
2. Paste the whole of `infra/cloudfront/spa-router.js` and change only the `HOST` line:

   ```js
   var HOST = "adm.letshyre.ai"
   ```

   App uses the same file with `"app.letshyre.ai"`. Marketing uses
   `infra/cloudfront/marketing-router.js` as committed: its hosts come from
   `marketing-hosts.json` through `pnpm cloudfront:hosts` (deployment.md §10).

3. **Save changes**, then on the **Test** tab try (event type Viewer request, stage Development):

   | Host header            | URL path               | Expected result                             |
   | ---------------------- | ---------------------- | ------------------------------------------- |
   | `adm.letshyre.ai`      | `/candidates`          | request continues with URI `/index.html`    |
   | `adm.letshyre.ai`      | `/assets/index-abc.js` | request continues unchanged                 |
   | `adm.letshyre.ai`      | `/robots.txt`          | request continues unchanged                 |
   | `dXXXX.cloudfront.net` | `/candidates`          | 301 to `https://adm.letshyre.ai/candidates` |

4. **Publish** tab → **Publish function**.

**`admin-headers`** (viewer response)

1. Name `admin-headers`, runtime **cloudfront-js-2.0**.
2. Paste `infra/cloudfront/headers.js` **unchanged**. It picks the headers by host: entries for
   `app.letshyre.ai` and `adm.letshyre.ai`, and every other host is marketing, sent `noindex`
   unless it's the `INDEXED` host from `marketing-hosts.json`.
3. Save, then **Publish**.

Before pasting, `pnpm test:edge` runs the repo's tests for these functions.

### 4.3 Distribution

**CloudFront → Distributions → Create distribution.**

**Origin**

- Origin domain: pick `letshyre-prod-web-admin.s3.ap-south-1.amazonaws.com` from the list. Not the
  `s3-website` endpoint.
- Origin access: **Origin access control settings (recommended)** → **Create new OAC** → Signing
  behavior **Sign requests**. Origin type S3.
- No origin path, no custom headers.

**Default cache behavior**

- Viewer protocol policy: **Redirect HTTP to HTTPS**.
- Allowed HTTP methods: **GET, HEAD**.
- Restrict viewer access: No.
- Cache policy: **CachingOptimized** (managed).
- Origin request policy: **none**. (Never forward `Host` to S3.)
- Response headers policy: **none** for app and admin. **Marketing only**: the managed
  **SecurityHeadersPolicy**.
- Function associations:
  - Viewer request → **CloudFront Functions** → `admin-router`
  - Viewer response → **CloudFront Functions** → `admin-headers`
  - Origin request / origin response: none.

**Settings**

- Pricing plan: **Free** for admin, **pay-as-you-go** for app, flat-rate **Pro** for marketing.
- Alternate domain name (CNAME): `adm.letshyre.ai`.
- Custom SSL certificate: the `letshyre.ai` / `*.letshyre.ai` certificate from 3.2.
- Security policy: **TLSv1.2_2021** (or newer).
- Supported HTTP versions: **HTTP/2** and **HTTP/3**.
- IPv6: **On**.
- Default root object: **leave empty**. The router decides.
- Standard logging: off for app and admin. **Marketing only**: standard logs → CloudWatch Logs,
  90-day retention.

**Security (WAF)**: enable it, with:

- a **rate-based rule** per IP over 5 minutes: **300** for admin, **1,000** for app, **2,000** for
  marketing (it must not block the smoke test, Lighthouse and social-card bots);
- the AWS managed **Amazon IP reputation list**.

Don't add the managed "core rule set": it protects servers, and there's no server here.

Create the distribution. Note its **ID** and **domain name**.

### 4.4 Bucket policy

After creating the distribution, the console offers a policy to copy. Paste it into the bucket's
**Permissions → Bucket policy**, then add **`s3:ListBucket`** and the bucket ARN without `/*`, so it
reads:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "CloudFrontRead",
      "Effect": "Allow",
      "Principal": { "Service": "cloudfront.amazonaws.com" },
      "Action": ["s3:GetObject", "s3:ListBucket"],
      "Resource": [
        "arn:aws:s3:::letshyre-prod-web-admin",
        "arn:aws:s3:::letshyre-prod-web-admin/*"
      ],
      "Condition": {
        "StringEquals": {
          "AWS:SourceArn": "arn:aws:cloudfront::<ACCOUNT_ID>:distribution/<DISTRIBUTION_ID>"
        }
      }
    }
  ]
}
```

Without `ListBucket`, S3 answers a missing file with **403** instead of 404.

### 4.5 The `/assets/*` behavior

Distribution → **Behaviors → Create behavior**:

- Path pattern: `/assets/*`
- Origin: the same bucket
- Viewer protocol policy: Redirect HTTP to HTTPS; GET, HEAD
- Cache policy: **CachingOptimized**; no origin request policy
- Response headers policy: none (**marketing only**: SecurityHeadersPolicy)
- Viewer request: **none**. Viewer response: **`admin-headers`**.

### 4.6 Error pages

- **App and admin: none.** Don't add the usual SPA "403/404 → /index.html, 200" error responses.
  They make a missing JavaScript chunk come back as HTML with a 200, which breaks the app and gets
  cached at the edge. The router already sends routes to the shell.
- **Marketing only**: **Error pages → Create custom error response**:
  - 404 → response page `/404/index.html`, response code **404**, error caching minimum TTL **60**.
  - 403 → the same.

### 4.7 DNS

**GoDaddy → DNS Records**:

1. Delete any existing record named `adm` (A, AAAA or CNAME).
2. Add a **CNAME**: name `adm`, value the distribution's `dXXXX.cloudfront.net`, TTL 1 hour.

App's record is `app`, marketing's is `beta`. `www` and the apex come with the move (section 14).

### 4.8 Check the distribution

Once it says **Deployed** (a few minutes):

- `https://adm.letshyre.ai` answers over HTTPS with a valid certificate. An error from the empty
  bucket is fine at this point.
- `http://adm.letshyre.ai` redirects to `https://`.
- `https://dXXXX.cloudfront.net/anything` 301s to `https://adm.letshyre.ai/anything`.

```powershell
curl.exe -sI https://adm.letshyre.ai/
```

```powershell
curl.exe -sI https://dXXXX.cloudfront.net/candidates
```

### 4.9 Snapshot the configuration (optional, recommended)

So the console settings can be reviewed and rebuilt, save the distribution's config in the repo
after setup and after every later console change, with an AWS CLI signed in as your own admin
user (not `gha-deploy`, which can't read it):

```powershell
aws cloudfront get-distribution-config --id <DISTRIBUTION_ID> --query DistributionConfig > infra/cloudfront/admin.distribution.json
```

---

## 5. The deploy user (IAM)

GitHub signs in as one IAM user, `gha-deploy`, for all three apps.

### 5.1 Create it (once)

1. **IAM → Users → Create user** `gha-deploy`. **No** console access.
2. Don't attach managed policies. Add the inline policy below instead.
3. **Security credentials → Create access key** → "Third-party service". The secret is shown once:
   paste the pair straight into the GitHub secrets (6.1), and nowhere else.

### 5.2 Its policy

**IAM → Users → `gha-deploy` → Permissions → Add permissions → Create inline policy → JSON.** It
allows only listing, reading, writing and deleting objects in the three site buckets, and
invalidating the three distributions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListSiteBuckets",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": [
        "arn:aws:s3:::letshyre-prod-web-marketing",
        "arn:aws:s3:::letshyre-prod-web-app",
        "arn:aws:s3:::letshyre-prod-web-admin"
      ]
    },
    {
      "Sid": "WriteSiteObjects",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
      "Resource": [
        "arn:aws:s3:::letshyre-prod-web-marketing/*",
        "arn:aws:s3:::letshyre-prod-web-app/*",
        "arn:aws:s3:::letshyre-prod-web-admin/*"
      ]
    },
    {
      "Sid": "InvalidateSites",
      "Effect": "Allow",
      "Action": ["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"],
      "Resource": [
        "arn:aws:cloudfront::<ACCOUNT_ID>:distribution/<MARKETING_DISTRIBUTION_ID>",
        "arn:aws:cloudfront::<ACCOUNT_ID>:distribution/<APP_DISTRIBUTION_ID>",
        "arn:aws:cloudfront::<ACCOUNT_ID>:distribution/<ADMIN_DISTRIBUTION_ID>"
      ]
    }
  ]
}
```

When you set up a new app, **add its bucket and distribution here** before its first deploy, or
the deploy fails with `AccessDenied`.

The deploy user can't change functions, distributions, WAF or bucket settings. Those only change
by hand in the console.

---

## 6. GitHub setup

Repository → **Settings**.

### 6.1 Repository secrets

**Secrets and variables → Actions → Secrets → Repository secrets**:

| Secret                  | Value                        |
| ----------------------- | ---------------------------- |
| `AWS_ACCESS_KEY_ID`     | `gha-deploy`'s access key ID |
| `AWS_SECRET_ACCESS_KEY` | its secret access key        |

These are the only secrets the deploy uses. (The nightly API contract check in `ci.yml` uses its
own optional `CONTRACT_*` secrets; it isn't part of deploying.)

### 6.2 Repository variables (read by the build job)

**Secrets and variables → Actions → Variables → Repository variables**. They're baked into the
JavaScript at build time, so they're public, not secret. Every app's build gets the same set and
reads what it needs.

| Variable                 | Value now (beta)           | After the move to `www.`   | Read by                                    |
| ------------------------ | -------------------------- | -------------------------- | ------------------------------------------ |
| `VITE_ENV`               | `production`               | same                       | marketing, app                             |
| `VITE_INDEXABLE`         | `false`                    | `true`                     | marketing                                  |
| `VITE_SITE_URL`          | `https://beta.letshyre.ai` | `https://www.letshyre.ai`  | marketing, app                             |
| `VITE_APP_URL`           | `https://app.letshyre.ai`  | same                       | marketing, app                             |
| `VITE_API_BASE_URL`      | the API's `https://` URL   | same                       | marketing, app, admin (must be `https://`) |
| `VITE_COOKIE_DOMAIN`     | `.letshyre.ai`             | same                       | marketing, app                             |
| `VITE_LANGUAGE_SWITCHER` | `true` to show the menus   | same                       | marketing, app                             |
| `INDEXNOW_KEY`           | empty                      | 8–128 letters, digits, `-` | marketing's IndexNow step                  |

Why these are repository variables and not environment variables: the build job doesn't name an
environment (naming one would record a deployment), so it can only see repository variables.

Check `VITE_API_BASE_URL` points at the production API, not UAT: its host shows up in the live
CSP's `connect-src`.

### 6.3 Environments (read by the deploy job)

**Environments → New environment**, one per app: `marketing-production`, `app-production`,
`admin-production`. In each:

1. **Deployment branches and tags** → **Selected branches and tags** → add `main`. A deploy run
   from any other branch then fails at the deploy job, by design.
2. Optional: **Required reviewers** (for example on marketing while it's beta).
3. **Environment variables**:

| Variable            | marketing                     | app                     | admin                     |
| ------------------- | ----------------------------- | ----------------------- | ------------------------- |
| `AWS_REGION`        | `ap-south-1`                  | `ap-south-1`            | `ap-south-1`              |
| `BUCKET`            | `letshyre-prod-web-marketing` | `letshyre-prod-web-app` | `letshyre-prod-web-admin` |
| `DISTRIBUTION_ID`   | its `E…` ID                   | its `E…` ID             | its `E…` ID               |
| `CLOUDFRONT_DOMAIN` | its `dXXXX.cloudfront.net`    | same                    | same                      |
| `SITE_HOST`         | `beta.letshyre.ai`            | `app.letshyre.ai`       | `adm.letshyre.ai`         |
| `CSP_MODE`          | `enforce`                     | `report-only`           | `report-only`             |

- `CLOUDFRONT_DOMAIN` is the bare host: no `https://`, no slash.
- Never set `BUCKET`, `DISTRIBUTION_ID` or `SITE_HOST` as **repository** variables. An environment
  without its own value would silently use the repository one, and every app would point at the
  same site.

### 6.4 Branch protection on `main`

**Branches** (or **Rules → Rulesets**) → a rule for `main`:

- Require a pull request before merging.
- Require status checks to pass: **`ci`**. It's the one job in `ci.yml` that waits for all the
  others; skipped jobs report no status, so don't require the individual jobs.
- Require branches to be up to date before merging.
- Block force pushes.

Even a direct push to `main` runs the full CI in the Deploy run's `verify` job before anything
ships.

### 6.5 Turning an app on in the workflow

`.github/workflows/deploy.yml`, step `enabled` of the `plan` job:

```yaml
ENABLED: '["marketing", "app", "admin"]'
```

An app missing from this list is planned but never built or deployed. Remove an app from it to
pause its deploys (for example while its AWS side is being rebuilt) without deleting anything.

---

## 7. The first deploy of an app

Before it, all of these must be true:

- [ ] bucket created and **empty** (4.1)
- [ ] both functions published (4.2)
- [ ] distribution deployed, with both behaviors and function associations (4.3, 4.5)
- [ ] bucket policy includes `s3:ListBucket` (4.4)
- [ ] DNS CNAME added and resolving (4.7)
- [ ] `gha-deploy`'s policy lists the bucket and the distribution (5.2)
- [ ] repository variables the app reads are set (6.2)
- [ ] `<app>-production` environment with all six variables, `main` only (6.3)
- [ ] the app is in `ENABLED` (6.5)

Then:

1. **Actions → Deploy → Run workflow**, branch `main`, app = the new app.
2. Watch `verify`, `plan`, `build (<app>)` and `deploy (<app>)`.
3. The `deploy` job's summary shows `upload N, remove 0, prune 0 old assets` and `invalidate /*`.
4. The smoke test ends with `smoke: <app> on <host> answers as planned`.
5. **Code → Deployments → `<app>-production`** shows the commit as the active deployment.

A manual run is the sure way to do a first deploy: a push only deploys apps it changed. (An app
with no successful deployment yet does deploy on any push, though.)

Then check by hand in a browser:

- the site loads; a deep link (for admin, `https://adm.letshyre.ai/candidates`) loads; a hard
  refresh on it still loads;
- DevTools → Network → the HTML response has `content-security-policy-report-only`,
  `strict-transport-security`, `x-frame-options: DENY`, `x-robots-tag: noindex, nofollow` (app,
  admin and beta), and no `x-amz-*` headers;
- DevTools → Console has no CSP violations;
- signing in works (needs API CORS, section 13).

---

## 8. Day to day

### 8.1 Shipping a change

1. Open a pull request. CI runs for the apps the change reaches (anything under `.github/` or
   `tooling/` runs everything).
2. When the `ci` check is green, merge to `main`.
3. The merge starts **Deploy**: CI again on the merged commit, then each changed app builds and
   deploys. Nothing to do by hand, unless the change touches `infra/cloudfront/` (8.6).
4. Typical deploy: a few files uploaded, one invalidation, the smoke test, a few minutes in all
   after `verify`.

### 8.2 Deploying by hand

**Actions → Deploy → Run workflow** → branch `main` → app `all` / `marketing` / `app` / `admin`.

Use it for a first deploy, to redeploy after an AWS-side fix (DNS, a function, a variable), or to
ship an app whose files didn't change (a changed repository variable doesn't count as a change).

### 8.3 The nightly run

At 00:30 UTC (06:00 IST) Deploy rebuilds marketing at the commit that's live, so blog posts dated
today appear. It skips CI (that commit passed already). If nothing changed, it uploads nothing,
skips the invalidation and writes no deployment record. It does nothing at all until marketing has
had one successful deploy.

Separately, `ci.yml` runs at 02:00 UTC: every Playwright spec of every app on every browser, plus
the API contract check when it's configured. It deploys nothing.

### 8.4 Reading a deploy

- **Actions → Deploy → the run**: each job's log; the deploy job's **summary** shows how many files
  were uploaded, removed and pruned, and whether it invalidated.
- The **Plan the deploy** step lists every file: `+` upload, `-` remove, `x` prune.
- **Code → Deployments** (right side of the repo page): what's live per environment and from which
  commit. `plan` uses these records to decide what changed, so don't delete them.

### 8.5 Trying the deploy locally

No AWS access needed: build the app, then plan it against an empty bucket.

```powershell
pnpm turbo run build --filter=admin
```

```powershell
node tooling/deploy/deploy.ts --app admin --dry-run --offline
```

The tests behind the deploy scripts and edge functions:

```powershell
pnpm test:deploy
```

```powershell
pnpm test:edge
```

### 8.6 Changing an edge function

Deploy doesn't publish the functions in `infra/cloudfront/`, but its smoke test expects the new
behaviour. So when a pull request changes one, publish it **before** merging:

1. Check that the new function also works with the build that's live now. If it doesn't, split the
   change in two.
2. **CloudFront → Functions** → the function → **Build** → paste the file from the pull request →
   **Save changes** → **Test** → **Publish**. Wait until its status is **Deployed**.
3. Check the changed URLs on the live host.
4. Merge.

For the saved-language redirect, step 3 is these two commands. The first must answer
`302` with `location: /en`, the second `302` with `location: /hi`:

```powershell
curl.exe -sI https://www.letshyre.ai/
```

```powershell
curl.exe -sI -H "Cookie: lh_locale=hi" https://www.letshyre.ai/
```

The old redirect was a 301 kept for a day, so a browser that opened `/` before the change can keep
going to `/en` for up to 24 hours.

---

## 9. Rolling back

**Normal rollback** (artifacts are kept 30 days):

1. **Actions → Deploy**, open the last run that deployed the good version.
2. **Re-run jobs** → pick the **deploy** job for the app (or re-run failed/all jobs of that run).
3. It ships that run's build artifact, invalidates, smoke-tests, and records that run's commit as
   live. About two minutes.

The nightly marketing rebuild uses the live commit, so a rollback stays rolled back. The **next
push to `main` that changes the app** deploys again, so fix or revert on `main` before merging
anything else for that app.

**Older than 30 days**: revert the bad commit on `main` (a pull request) and let it deploy.

**A bad edge function**: CloudFront keeps every published version. Publish the last good code from
`infra/cloudfront/` again (Functions → the function → Build → paste → Save → Publish).

**Last resort**: S3 keeps old object versions for 30 days (bucket → object → Versions).

---

## 10. Changing things later

### 10.1 Enforcing the CSP

After about a week of report-only with no violations in the browser console:

1. Set the environment variable `CSP_MODE` to `enforce` in that app's environment.
2. **Run workflow** for that app. The CSP mode is part of each page's fingerprint, so every HTML
   file is uploaded again with the new mode, and the headers function sends
   `Content-Security-Policy` instead of `…-Report-Only`.

Do it one app at a time. To undo, set it back to `report-only` and run again.

### 10.2 Changing an edge function

1. Change the file in `infra/cloudfront/` and its test cases in `functions.test.ts`; run
   `pnpm test:edge`; merge it. (Changes there don't trigger a deploy.)
2. In the console, paste the new code into **each** distribution's copy of that function (remember
   the `HOST` line for the app and admin routers; marketing's hosts are already written in by
   `pnpm cloudfront:hosts`), test, **Publish**.
3. Function changes reach the edge in a few minutes; no invalidation is needed for the code, but
   responses already cached keep their old headers until the next invalidation. Run a manual
   deploy, or create an invalidation for `/*` in the console, to flush them.

### 10.3 Changing a distribution setting

Change it in the console, then re-run the snapshot command in 4.9 and commit the diff.

### 10.4 Changing a build variable

Change the repository variable, then **Run workflow** for the apps that read it (table in 6.2). A
variable change alone doesn't trigger a deploy.

A **new** `VITE_*` variable also needs: the app's `env.schema.ts`, its `.env.example`, the `env`
block in `.github/workflows/ci.yml`, and the `build` job's `env` block in
`.github/workflows/deploy.yml`.

### 10.5 Rotating the AWS key (every 90 days, or at once if it leaks)

1. IAM → `gha-deploy` → Security credentials → **Create access key** (a user can hold two).
2. Update the two GitHub secrets with the new pair.
3. **Run workflow** for one app and check it succeeds.
4. Back in IAM, **Deactivate**, then **Delete** the old key.

If a key leaks: deactivate it in IAM first, then do the steps above.

### 10.6 A new file type in a build

The deploy refuses any extension it has no content type for. Add the extension to `TYPES` in
`tooling/deploy/files.ts`, and for marketing also to the `FILE` pattern in
`infra/cloudfront/marketing-router.js` (then republish that function).

---

## 11. Troubleshooting

| Where / message                                                                              | Cause                                                                                                                                      | Fix                                                                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deploy: `the bucket has N files but no _deploy/manifest.json: check BUCKET, or pass --adopt` | Files were uploaded by hand, or by an old pipeline. The deploy won't overwrite a bucket it doesn't recognise.                              | If `BUCKET` is right: empty the bucket (S3 → bucket → **Empty**) and re-run the deploy job. Once a deploy has written the manifest, every later deploy proceeds. (Or run `deploy.ts --app <app> --adopt` locally with admin AWS credentials and the production variables.) |
| Deploy: `this bucket holds the X site, not Y: check BUCKET`                                  | That environment's `BUCKET` points at another app's bucket.                                                                                | Fix `BUCKET` in `<app>-production`.                                                                                                                                                                                                                                        |
| Check the settings: `✖ BUCKET is not set` (or another name)                                  | The variable is missing from `<app>-production`, or spelled differently.                                                                   | Add it to the environment (6.3).                                                                                                                                                                                                                                           |
| Check the settings: `… doesn't look like …`                                                  | A typo: `https://` in `CLOUDFRONT_DOMAIN`, a distribution ARN instead of the ID, etc.                                                      | Use the formats in 6.3.                                                                                                                                                                                                                                                    |
| Warning: `<host> doesn't resolve yet`, then smoke: `doesn't resolve: add its DNS record`     | No CNAME at GoDaddy yet, or it hasn't propagated.                                                                                          | Add the record (4.7), wait, re-run the deploy job. The files are already uploaded.                                                                                                                                                                                         |
| Build: `ZodError` naming a `VITE_*` variable                                                 | A repository variable is missing. Environment variables aren't visible to the build job.                                                   | Add it under **Repository variables** (6.2), re-run.                                                                                                                                                                                                                       |
| Build: `VITE_API_BASE_URL must use https in production builds`                               | The variable is `http://`.                                                                                                                 | Use the `https://` URL.                                                                                                                                                                                                                                                    |
| Deploy: `AccessDenied` from S3 or CloudFront                                                 | `gha-deploy`'s policy doesn't list this bucket or distribution, or the IDs are wrong.                                                      | Update the policy (5.2).                                                                                                                                                                                                                                                   |
| Deploy: `InvalidClientTokenId` / `SignatureDoesNotMatch`                                     | Wrong or deleted access key in the secrets.                                                                                                | Re-enter the secrets, or rotate (10.5).                                                                                                                                                                                                                                    |
| Deploy job: `Branch "x" is not allowed to deploy to <app>-production`                        | A manual run from a branch other than `main`.                                                                                              | Run it on `main`.                                                                                                                                                                                                                                                          |
| Deploy: `<file>: no content type for this extension`                                         | The build has a file type the table doesn't know.                                                                                          | 10.6.                                                                                                                                                                                                                                                                      |
| Deploy: `<file>: no policy for … in csp.map`                                                 | The build's `csp.map` is missing a page's policy.                                                                                          | A build bug: rebuild locally and check the app's postbuild output.                                                                                                                                                                                                         |
| Deploy: artifact `build-<app>` not found                                                     | That app's build failed in this run.                                                                                                       | Fix the build failure above it in the same run.                                                                                                                                                                                                                            |
| `plan` prints `nothing to deploy`                                                            | No app changed since its last successful deploy (or the nightly found no live marketing).                                                  | Expected. Use **Run workflow** to force one.                                                                                                                                                                                                                               |
| An app changed but wasn't built                                                              | It isn't in `ENABLED` (6.5).                                                                                                               | Add it.                                                                                                                                                                                                                                                                    |
| Smoke: wrong `location` on the host redirect, or everything 301s in a loop                   | The router's `HOST` (marketing: the published `marketing-hosts.json` stage) doesn't match `SITE_HOST`, or the alternate domain is missing. | Fix `HOST` in that distribution's router and republish; check the alternate domain (4.3).                                                                                                                                                                                  |
| Smoke: `/` answers 301, expected 302                                                         | The published `marketing-router` is older than the one in the repo.                                                                        | Publish `infra/cloudfront/marketing-router.js` (8.6), then re-run the deploy job.                                                                                                                                                                                          |
| Smoke: missing `content-security-policy…`, `x-robots-tag`, HSTS; or `x-amz-meta-csp leaked`  | The headers function isn't attached as **viewer response** on that behavior, or isn't published.                                           | Attach `<app>-headers` to **both** behaviors (4.3, 4.5) and publish it.                                                                                                                                                                                                    |
| Smoke: missing asset returns HTML / 200                                                      | SPA error pages were added on app or admin, or the router lacks the `/assets/` rule.                                                       | Remove custom error responses on app/admin (4.6).                                                                                                                                                                                                                          |
| Missing files answer **403** instead of 404                                                  | The bucket policy lacks `s3:ListBucket`.                                                                                                   | 4.4.                                                                                                                                                                                                                                                                       |
| Every URL answers **403 AccessDenied** XML                                                   | No OAC on the origin, or the bucket policy names the wrong distribution.                                                                   | Check the origin's OAC and the policy's `AWS:SourceArn`.                                                                                                                                                                                                                   |
| Browser certificate error on the domain                                                      | The alternate domain isn't on the distribution, or the wrong certificate is chosen.                                                        | 4.3.                                                                                                                                                                                                                                                                       |
| Old content still shows after a deploy                                                       | The deploy saw nothing changed (no invalidation), or the browser cached it.                                                                | Check the deploy summary; hard-refresh. HTML is `max-age=0`, so a normal reload revalidates.                                                                                                                                                                               |
| Deploy times out waiting for the invalidation                                                | CloudFront took longer than 15 minutes.                                                                                                    | Re-run the deploy job; nothing new uploads, and it finishes.                                                                                                                                                                                                               |
| `build` and `deploy` show as skipped on a push                                               | `verify` (CI) failed, or `plan` found nothing.                                                                                             | Read the `verify` jobs; fix and push.                                                                                                                                                                                                                                      |
| Sign-in fails with a CORS error in the console                                               | The API doesn't allow the new origin.                                                                                                      | Section 13.                                                                                                                                                                                                                                                                |

---

## 12. Monitoring

- **CloudWatch alarms**, per distribution (alarms for CloudFront live in us-east-1):
  `5xxErrorRate` above 1% for 5 minutes; for marketing also a jump in `4xxErrorRate` after a deploy
  (a broken router shows up as 404s first).
- **Marketing logs**: 90 days in CloudWatch Logs. In the week after a launch, look at 404s by path.
- **WAF**: watch the blocked-request count in the first week; raise a rate limit if real traffic
  is being blocked.
- **CSP**: reports go nowhere yet. Check the browser console during UAT. When an error-reporting
  service exists, add `report-to` in the headers functions; no rebuild needed.
- **Cost**: the $30/month budget alert (3.1).
- **GitHub**: a failed Deploy run emails whoever triggered it. Watch the Actions tab after merges.

---

## 13. Outside AWS and GitHub

Before real users sign in on the new hosts:

- **API CORS** allows exactly `https://app.letshyre.ai`, `https://adm.letshyre.ai` and
  `https://beta.letshyre.ai` (contact form, newsletter); later `https://www.letshyre.ai`. No wildcard.
- **API email templates** (password reset, invitations, shared scorecards) link to
  `https://app.letshyre.ai`.
- **Razorpay** dashboard: add `app.letshyre.ai` to the allowed website domains. Live mode refuses
  checkout on unlisted domains.
- **OAuth / social sign-in** redirect URIs move to `app.letshyre.ai`.
- **Existing users** (fewer than 10): tell them the new address and that they'll sign in once more.
  Old bookmarks, reset emails and scorecard links stop working.
- Test the app's `Permissions-Policy` and `Cross-Origin-Opener-Policy` with a Razorpay test-mode
  payment and an interview recording.
- Run the **Staging UAT** list in [launch-checklist.md](launch-checklist.md) against `beta.` and
  `app.`.

---

## 14. Moving marketing to `www.letshyre.ai`

Full runbook: [deployment.md §10](deployment.md#10-runbook-betaletshyreai--wwwletshyreai). DNS stays
at GoDaddy, so `www.letshyre.ai` is canonical and GoDaddy forwards the bare domain to it. In short:

1. List every record in the zone and confirm each `*.letshyre.ai` host serves HTTPS (HSTS
   `includeSubDomains`). Lower the `www` TTL two days ahead.
2. Add `www.letshyre.ai` as an alternate domain on the marketing distribution.
3. Set `infra/cloudfront/marketing-hosts.json` to the "moving" stage, `pnpm cloudfront:hosts`,
   merge, publish `marketing-router` and the three headers functions.
4. GoDaddy: `www` CNAME to the distribution; forward `letshyre.ai` to `https://www.letshyre.ai`,
   permanent (301), no masking.
5. Variables: `VITE_SITE_URL=https://www.letshyre.ai`, `VITE_INDEXABLE=true`, `INDEXNOW_KEY`, and
   `SITE_HOST=www.letshyre.ai` in `marketing-production`. Set the file to "live", merge, publish the
   functions, **then** deploy marketing and app.
6. Verify: smoke test, `beta.` 301s to `www.`, Search Console and Bing, submit the sitemap, Rich
   Results Test. IndexNow runs from the deploy. Keep `beta.` redirecting for at least a year.

---

## 15. Reference

### 15.1 Files

| Path                                   | What it is                                                                       |
| -------------------------------------- | -------------------------------------------------------------------------------- |
| `.github/workflows/deploy.yml`         | The Deploy workflow: verify, plan, build, deploy                                 |
| `.github/workflows/ci.yml`             | CI for pull requests, nightly, and as Deploy's `verify`                          |
| `.github/workflows/blog.yml`           | Blog post checks on pull requests that touch marketing content                   |
| `.github/actions/setup/action.yml`     | pnpm, Node from `.nvmrc`, `pnpm install --frozen-lockfile` (optionally filtered) |
| `.github/dependabot.yml`               | Weekly updates: actions after 14 days, npm after 7                               |
| `tooling/deploy/affected.ts`           | Which apps a run deploys, at which commit                                        |
| `tooling/deploy/preflight.ts`          | Checks the deploy job's settings                                                 |
| `tooling/deploy/deploy.ts`             | The upload, removal, invalidation, prune and manifest                            |
| `tooling/deploy/build.ts`              | Reads a build into files with types, cache headers, CSP metadata, fingerprints   |
| `tooling/deploy/files.ts`              | Content types, cache headers, skip list, manifest key                            |
| `tooling/deploy/plan.ts`               | The bucket check and the deploy plan                                             |
| `tooling/deploy/aws.ts`                | The S3 and CloudFront calls                                                      |
| `tooling/deploy/record.ts`             | GitHub deployment records                                                        |
| `tooling/deploy/smoke.ts`              | The post-deploy smoke test                                                       |
| `infra/cloudfront/spa-router.js`       | Viewer request for app and admin (change `HOST` per copy)                        |
| `infra/cloudfront/marketing-router.js` | Viewer request for marketing                                                     |
| `infra/cloudfront/headers.js`          | Viewer response for all three (same code everywhere)                             |
| `infra/cloudfront/functions.test.ts`   | Tests for the three functions (`pnpm test:edge`)                                 |
| `tooling/csp.ts`                       | Builds and parses each app's `csp.map`                                           |
| `apps/<app>/scripts/postbuild.ts`      | Checks the CSP and the JS budget after every build                               |

### 15.2 Headers each site sends

| Header                       | marketing (beta)                                                                                  | app                                                | admin               |
| ---------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------- |
| CSP (per page, from S3)      | `…-Report-Only` until enforced                                                                    | same                                               | same                |
| `Strict-Transport-Security`  | `max-age=63072000; includeSubDomains`                                                             | same                                               | same                |
| `X-Content-Type-Options`     | `nosniff`                                                                                         | `nosniff`                                          | `nosniff`           |
| `X-Frame-Options`            | `DENY`                                                                                            | `DENY`                                             | `DENY`              |
| `Referrer-Policy`            | `strict-origin-when-cross-origin`                                                                 | `strict-origin-when-cross-origin`                  | `no-referrer`       |
| `Cross-Origin-Opener-Policy` | `same-origin`                                                                                     | `same-origin-allow-popups` (Razorpay popups)       | `same-origin`       |
| `Permissions-Policy`         | `camera=(), microphone=(), geolocation=()`                                                        | `camera=(self), microphone=(self), geolocation=()` | all `()`            |
| `X-Robots-Tag`               | `noindex, nofollow` on every host but `www.` once live, and on `.data`, `search.json`, `feed.xml` | `noindex, nofollow`                                | `noindex, nofollow` |

Marketing's 404 page is the exception: CloudFront runs no viewer-response function on errors, so it
gets the managed SecurityHeadersPolicy's headers (`SAMEORIGIN`, one-year HSTS) and no CSP.

### 15.3 Content types

`.html` `text/html; charset=utf-8` · `.data` `text/x-script` · `.js` `text/javascript` · `.css`
`text/css` · `.json` `application/json` · `.webmanifest` `application/manifest+json` · `.xml`
`application/xml; charset=utf-8` (`feed.xml`: `application/rss+xml; charset=utf-8`) · `.txt`
`text/plain; charset=utf-8` · `.csv` `text/csv; charset=utf-8` · `.ico` · `.png` · `.jpg`/`.jpeg` ·
`.webp` · `.avif` · `.svg` · `.woff2` · `.docx` · `.xlsx`. Anything else fails the deploy.

### 15.4 Setup checklist per app

| Step                                                                 | marketing | app | admin |
| -------------------------------------------------------------------- | --------- | --- | ----- |
| Bucket: private, versioned, SSE-S3, lifecycle, empty                 | ☐         | ☐   | ☐     |
| `<app>-router` published with the right `HOST`                       | ☐         | ☐   | ☐     |
| `<app>-headers` published                                            | ☐         | ☐   | ☐     |
| Distribution: OAC, CachingOptimized, functions, domain, cert, WAF    | ☐         | ☐   | ☐     |
| `/assets/*` behavior with the headers function                       | ☐         | ☐   | ☐     |
| Bucket policy with `ListBucket`                                      | ☐         | ☐   | ☐     |
| Error pages 404/403 → `/404/index.html`, SecurityHeadersPolicy, logs | ☐         | —   | —     |
| GoDaddy CNAME (`beta` / `app` / `adm`)                               | ☐         | ☐   | ☐     |
| Bucket and distribution in `gha-deploy`'s policy                     | ☐         | ☐   | ☐     |
| `<app>-production` environment, `main` only, six variables           | ☐         | ☐   | ☐     |
| Repository variables the app reads                                   | ☐         | ☐   | ☐     |
| Listed in `ENABLED`                                                  | ☐         | ☐   | ☐     |
| First manual deploy green, smoke test passed                         | ☐         | ☐   | ☐     |
| API CORS allows the host                                             | ☐         | ☐   | ☐     |
| Distribution config snapshot committed                               | ☐         | ☐   | ☐     |
