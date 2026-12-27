# PWA hosting decision

27.12.2026: owner abandoned separate Cloudflare TEST hosting after repeated API 403/10000 errors and explicitly chose to continue on the normal public GitHub Pages installation. The manual owner-only Pages workflow is restored. VERSION and PUBLISH_VERSION match 0.1.123; actual deployment is exclusively by the owner through Run workflow. DC links to this same public URL, so PWA changes become visible from DC after deployment; no DC repository edits or Android release changes. No downloadable test ZIP. The platform-required Pages deployment artifact retains the existing one-day retention. Cloudflare provisioning and diagnostic scripts/workflow removed; unused pwa-test credentials should be revoked/removed by the owner. Existing RDS Workers are unrelated and unchanged.

## Historical abandoned configuration

# PWA TEST — separate HTTPS deployment

Source stays on main. The owner manually runs the existing Build and publish AMIGAnRADIO PWA workflow with target=test (default). No ZIP artifact is uploaded in this mode. The test job builds once, marks only dist as TEST, uploads directly to a dedicated Cloudflare Pages project and verifies the exact live commit. The resulting HTTPS address is in the run Summary. The test host is a different origin, so production service worker/cache, IndexedDB and localStorage cannot be shared. The TEST site is publicly reachable by URL (noindex is not authentication). No changes to DC or stable Pages; target=pages remains guarded by VERSION == PUBLISH_VERSION.

One-time setup: in the existing repository's Settings → Environments → pwa-test → Environment secrets, add CLOUDFLARE_ACCOUNT_ID (Cloudflare account ID) and CLOUDFLARE_API_TOKEN (account-scoped token with Cloudflare Pages Edit; do not send secrets through chat). The workflow creates only amiganradio-pwa-test if not present, using Direct Upload and branch main. It refuses to modify a Git-integrated or custom-domain project. The exact pages.dev address is returned by Cloudflare; do not assume the preferred name is available. If project setup or credentials fail, the test job fails without touching the stable site. No push-triggered builds or dispatch from automation. No GitHub Actions downloadable test artifact. The existing public GitHub Pages deployment still requires its platform-internal deployment artifact.

Official docs: https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/

First deployment returned HTTP 403 on named project lookup after a successful application build. Provisioning now lists account projects first and creates the dedicated project only after successful enumeration. Authentication errors abort before the build and report HTTP status and numeric Cloudflare API error codes without logging secrets. A persistent 403 on list indicates access/account configuration needs verification; root cause of original 403 not yet established.
