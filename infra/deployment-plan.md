# Deployment Plan: GitHub Actions → Static Web App → Front Door (cheapest, July 2026)

Goal: publish randomtravelnotes.com via GitHub Actions to Azure Static Web Apps,
served through Azure Front Door, at the lowest cost that still includes Front Door.

## Cost summary (verified July 2026)

The existing Front Door Standard profile **`aos-edge`** (resource group
`staticsites-rg`) already hosts aos-usa.com, aos-technology.com, and
sherifalghali.com. Front Door's **$35/month base fee is per profile**, so adding
randomtravelnotes.com as another endpoint + custom domain + origin + route to
`aos-edge` incurs **no new base fee** — only incremental usage.

| Component | Tier | Cost |
| --- | --- | --- |
| Static Web App (new) | **Standard** (for the supported FD lockdown) | ~$9 / month |
| Front Door base | reuse existing `aos-edge` profile | **$0 additional** |
| Front Door usage | requests + data for a low-traffic blog | a few cents / month |
| Blob storage (images) | LRS, ~5 MB today | < $0.01 / month |
| GitHub Actions | public repo | $0 (free) |

**Realistic total ≈ $9/month.** Front Door adds effectively nothing because the
profile is already running.

Sources: [Front Door pricing](https://azure.microsoft.com/en-us/pricing/details/frontdoor/)
(base fee is per profile), [SWA + Front Door requires Standard](https://learn.microsoft.com/en-us/azure/static-web-apps/front-door-manual).

## The one cost decision worth making

The only remaining cost is the **Static Web App tier**:

- **SWA Standard (~$9/month)** — Microsoft's supported path behind Front Door.
  Lets you lock the app to Front Door only (`X-Azure-FDID`), so the raw
  `*.azurestaticapps.net` hostname can't be reached directly.
- **SWA Free ($0/month)** — point the existing Front Door origin at the Free
  app's default hostname. Works, but you cannot lock it down, so the raw
  `*.azurestaticapps.net` URL stays publicly reachable. That's a non-issue here:
  every page already emits a `canonical` tag pointing at randomtravelnotes.com,
  so search engines consolidate to the real domain.

**Recommendation:** start on **SWA Free ($0/month total)** since Front Door is
free to extend and the lockdown isn't meaningful for a static blog. Move to
Standard only if you later want the origin locked or a formal SLA.

## Cheapest Front-Door-inclusive choices

1. **Front Door Standard, never Premium** (Premium base is ~$330/month).
2. **No WAF policy.** WAF adds per-policy + per-request fees and a static blog
   has no attack surface (no server, no forms, no auth). Add later only if needed.
3. **Enable caching + compression on the Front Door route** so static assets are
   served from the edge — this drives edge→origin data transfer (a billed meter)
   toward zero and offloads the SWA.
4. **Single Front Door profile/endpoint.** Front Door is global; there is no
   per-region charge to optimize.
5. **Images stay on Blob, served directly** (already set up), not proxied through
   Front Door, so they add no Front Door data-transfer cost.

## Phases

### Phase 0 — Prerequisites
- **Git**: the project is not a git repo yet. `git init`, commit, create a GitHub
  repo, and push `main` (GitHub Actions needs a remote).
- Domain `randomtravelnotes.com` registered with DNS access.
- Azure auth working (Az PowerShell via `Connect-AzAccount -DeviceCode`).

### Phase 1 — Provision
Two resources, both in `staticsites-rg` (where the existing Front Door and the
image storage account already live):

1. **New Static Web App** (`stapp-randomtravelnotes`), Free or Standard per the
   decision above.
2. **Additions to the existing `aos-edge` Front Door profile** (not a new
   profile — that's what keeps it free):
   - custom domain `www.randomtravelnotes.com` (+ apex if wanted)
   - an endpoint `randomtravelnotes` (matching the per-site convention already
     used by the `sherifalghali` endpoint)
   - an origin group + origin pointing at the new SWA's `*.azurestaticapps.net`
     default hostname
   - a route mapping the custom domain → origin group, HTTPS-only, with caching

`infra/main.bicep` currently creates a **standalone** Front Door profile — it
needs a rewrite to instead reference `aos-edge` as an `existing` resource and add
the child endpoint/domain/origin/route. (Offered as the next step.) The SWA and
Front Door additions can equally be done with a short Az.Cdn PowerShell script,
since that module (v5) is already installed and authenticated.

### Phase 2 — CI/CD
- Add repo secret `AZURE_STATIC_WEB_APPS_API_TOKEN` (SWA → Manage deployment token).
- Push to `main`. `.github/workflows/azure-static-web-apps.yml` runs
  `npm run build` (static export to `out/`) and uploads it with `skip_app_build`.

### Phase 3 — Custom domain + TLS
DNS on `randomtravelnotes.com`:

| Record | Name | Value |
| --- | --- | --- |
| TXT | `_dnsauth.www` | `customDomainValidationToken` |
| CNAME | `www` | `frontDoorEndpointHostname` |
| A/ALIAS | apex | Front Door endpoint (or redirect apex → www) |

Managed TLS auto-issues once the TXT validates.

### Phase 4 — Lock down + cache
- In `public/staticwebapp.config.json`, add a `forwardingGateway` with
  `requiredHeaders: { "X-Azure-FDID": "<frontDoorId>" }` and
  `allowedForwardedHosts: ["www.randomtravelnotes.com"]` so the raw
  `*.azurestaticapps.net` hostname can't bypass Front Door.
- Enable caching + compression on the Front Door route (add `cacheConfiguration`
  to the route in `infra/main.bicep`).

### Phase 5 — Verify
- `https://www.randomtravelnotes.com` serves over HTTPS with a valid cert.
- The `*.azurestaticapps.net` origin rejects direct requests (403).
- Blob images load (CSP already allows the blob host).

## As provisioned (2026-07-20, via Az PowerShell)

| Resource | Value |
| --- | --- |
| Static Web App (Free) | `stapp-randomtravelnotes` in `staticsites-rg` |
| SWA default hostname | `jolly-flower-0246d4b0f.7.azurestaticapps.net` |
| Front Door profile | `aos-edge` (reused; no new base fee) |
| Front Door endpoint | `randomtravelnotes-fzhghdcfavfxakdy.z02.azurefd.net` |
| Origin group / origin | `og-randomtravelnotes` → SWA default hostname |
| Custom domain | `www.randomtravelnotes.com` (pending DNS validation) |
| Route | `route-default` (HTTPS-only, default domain enabled for testing) |

**DNS records to add at the registrar for `randomtravelnotes.com`:**

| Type | Name | Value |
| --- | --- | --- |
| CNAME (DNS-only) | `www` | `randomtravelnotes-fzhghdcfavfxakdy.z02.azurefd.net` |
| TXT | `_dnsauth.www` | *(validation token — get from `Get-AzFrontDoorCdnCustomDomain`)* |

The TXT validates the managed TLS cert; the CNAME routes traffic. On Cloudflare
the CNAME must be **DNS only (grey cloud)** so Front Door handles edge TLS. Apex
(`randomtravelnotes.com`) can be an ALIAS/redirect to `www` later.

Remaining: create GitHub repo + push, set `AZURE_STATIC_WEB_APPS_API_TOKEN`
secret, add DNS above, then the first push deploys and Front Door goes live.

## Ongoing cost control
- Stay on Front Door Standard; no WAF.
- Cache aggressively; keep images on Blob (keeps Front Door data transfer low).
- Set an Azure **budget alert** (e.g. $50/month) on the resource group.
