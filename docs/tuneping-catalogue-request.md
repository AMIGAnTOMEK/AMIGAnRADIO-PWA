# Tuneping — missing public RMF channels

## Read-only findings (2026-12-10)

- Radio Browser search `name=RMF&countrycode=PL&hidebroken=false&limit=1000`: 167 records, 0 exact official mount matches for the 21 targets in either url or url_resolved. This is a scoped search, not proof of global absence; check exact URL, aliases and alternative official streams before any public submissions.
- Tuneping search returned 190 records and no exact target mount. Anonymous batch control RMF FM UUID `813658e2-50a8-4ab3-ae33-03f1710d3a56`: HTTP 200, ACAO *, cache max-age=5, weak ETag, classification song, is_stale false, confirmed_at 2026-12-10T22:14:13.129Z, Neptunica — What If?. Independent simultaneous official reference not checked; no target route verified.
- Workflow [48660379198](https://github.com/AMIGAnTOMEK/AMIGAnRADIO-PWA/actions/runs/48660379198), log only, no artifacts or production build.
- Anonymous 1,000 requests/day/IP, 2 requests/s, up to 20 station IDs per batch. Poll only playing channel, proposed 60 s normally / 120 s when budget low, obey Retry-After, no API key in public JS, reject stale / non-song data, visibly link Data by Tuneping. Shared IPs may share quota; do not circumvent limits.
- Tuneping uses Radio Browser UUIDs; no documented API to create stations or guaranteed import interval. Ask provider about public directory import, eligibility and metadata polling. No public catalog entry or email submitted yet.
- Tuneping fronts its own API with Cloudflare; this does not use AMIGAnRADIO's Worker or quota.

## Proposed message to hello@tuneping.com (not sent)

Hello Tuneping team,

We are developing AMIGAnRADIO, a radio player PWA. We would like to use your anonymous now-playing API for publicly available RMF streams that do not currently appear in the Tuneping catalogue. We will use the required attribution, respect the anonymous limits, and only request metadata for the active station. Could you advise whether adding missing publicly available station entries to Radio Browser is sufficient for Tuneping to import and monitor them, what the expected import process is, and whether you can review these channels for coverage? We do not seek access to subscription-only streams. Below are the public stream addresses currently used by our player; official broadcaster identifiers are provided for reference.

| Station | Official RMF ID | Public playlist stream |
|---|---:|---|
| FMF CLASSIC | 261 | https://rs103-krk.rmfstream.pl/rmf_classic_fmf |
| RMF 20s | 236 | https://rs103-krk.rmfstream.pl/rmf_20s |
| RMF Classic Czas skupienia | 255 | https://rs103-krk.rmfstream.pl/rmf_classicplus_sku |
| RMF Classic Klasyka z werwą | 253 | https://rs103-krk.rmfstream.pl/rmf_classicplus_wer |
| RMF Classic Mindfulness | 227 | https://rs103-krk.rmfstream.pl/rmf_classicplus_min |
| RMF Classic Morricone Westerny | 226 | https://rs103-krk.rmfstream.pl/rmf_classicplus_wes |
| RMF Classic Muzyka Oscarowa | 250 | https://rs103-krk.rmfstream.pl/rmf_classicplus_osc |
| RMF Classic Na pirackich wodach | 225 | https://rs103-krk.rmfstream.pl/rmf_classicplus_pir |
| RMF Classic Śródziemie | 223 | https://rs103-krk.rmfstream.pl/rmf_classicplus_srd |
| RMF Classic Świat Czarodziejów | 224 | https://rs103-krk.rmfstream.pl/rmf_classicplus_cza |
| RMF Classic Tarantino | 254 | https://rs103-krk.rmfstream.pl/rmf_classicplus_tar |
| RMF Classic Thor | 222 | https://rs103-krk.rmfstream.pl/rmf_classicplus_tho |
| RMF Jesienny vibe | 242 | https://rs103-krk.rmfstream.pl/rmf_top8 |
| RMF Ladies | 239 | https://rs103-krk.rmfstream.pl/rmf_ladies |
| RMF Leniwa niedziela | 237 | https://rs103-krk.rmfstream.pl/rmf_leniwa_niedziela |
| RMF Na wiosnę | 248 | https://rs103-krk.rmfstream.pl/rmf_top14 |
| RMF Top 1000 | 244 | https://rs103-krk.rmfstream.pl/rmf_top10 |
| RMF True Crime | 266 | https://rs103-krk.rmfstream.pl/rmf_true_crime |
| RMF W kuchni | 238 | https://rs103-krk.rmfstream.pl/rmf_w_kuchni |
| RMF Classic Hans Zimmer | 251 | https://rs103-krk.rmfstream.pl/rmf_classicplus_zim |
| RMF Classic John Williams | 252 | https://rs103-krk.rmfstream.pl/rmf_classicplus_wil |

Thank you for your guidance.

## Next validation gates

1. Confirm duplicate-free directory identities, public availability and broadcaster terms; only add genuine missing public stations via supported Radio Browser contribution process after approval.
2. Discover UUIDs after index import and compare Tuneping raw/artist/title against official current and previous timestamped tracks across real transitions; exclude stale/unknown/programme and station placeholders.
3. Test direct Chromium fetch from PWA origin; retain official stream audio unchanged and avoid any own Worker. No production integration until evidence is sufficient.

Sources: https://tuneping.com/pl/docs/ ; https://tuneping.com/terms/ ; https://tuneping.com/imprint/ ; https://docs.radio-browser.info/ ; https://www.radio-browser.info/ .
