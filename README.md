# Rocco website

Public pages for the Rocco iPhone app, served by GitHub Pages from the public repo `kXrock/rocco-website`:

| page | file | address |
|---|---|---|
| Home | `index.html` | https://heyrocco.app/ |
| How it works | `how-it-works.html` | https://heyrocco.app/how-it-works.html |
| Free trial | `pricing.html` | https://heyrocco.app/pricing.html |
| FAQ | `faq.html` | https://heyrocco.app/faq.html |
| About | `about.html` | https://heyrocco.app/about.html |
| Guides | `guides/index.html` | https://heyrocco.app/guides/ |
| Guide: daily cleaning routine | `guides/daily-cleaning-routine.html` | https://heyrocco.app/guides/daily-cleaning-routine.html |
| Tool: cleaning schedule maker (`schedule.js`, `schedule.css`; runs only in the browser, sends nothing) and blank template | `guides/cleaning-schedule-template.html` | https://heyrocco.app/guides/cleaning-schedule-template.html |
| Guide: weekly cleaning schedule | `guides/weekly-cleaning-schedule.html` | https://heyrocco.app/guides/weekly-cleaning-schedule.html |
| Guide: split chores fairly | `guides/split-chores-fairly.html` | https://heyrocco.app/guides/split-chores-fairly.html |
| Guide: motivation to clean | `guides/motivation-to-clean.html` | https://heyrocco.app/guides/motivation-to-clean.html |
| Compare | `compare/index.html` | https://heyrocco.app/compare/ |
| Compare: Rocco vs Sweepy | `compare/rocco-vs-sweepy.html` | https://heyrocco.app/compare/rocco-vs-sweepy.html |
| Compare: Rocco vs Tody | `compare/rocco-vs-tody.html` | https://heyrocco.app/compare/rocco-vs-tody.html |
| Compare: Rocco vs FlyLady | `compare/rocco-vs-flylady.html` | https://heyrocco.app/compare/rocco-vs-flylady.html |
| Compare: Sweepy alternatives | `compare/sweepy-alternatives.html` | https://heyrocco.app/compare/sweepy-alternatives.html |
| Compare: Rocco vs Finch | `compare/rocco-vs-finch.html` | https://heyrocco.app/compare/rocco-vs-finch.html |
| Compare: Finch alternatives | `compare/finch-alternatives.html` | https://heyrocco.app/compare/finch-alternatives.html |
| Quiz "How's your home doing?" (EN, TR) | `quiz.html`, `tr/quiz.html` (+ `quiz.css`, `quiz.js`, `quiz-data.js`; QR: `python3 tools/make_qr.py [pt]`; `pt` ve `quiz-data.js` `pt` alanı ASC'den gelince doldurulur) | https://heyrocco.app/quiz.html |
| Privacy Policy | `privacy.html` | https://heyrocco.app/privacy.html |
| Support | `support.html` | https://heyrocco.app/support.html |
| App Store redirect (noindex) | `go/index.html` | https://heyrocco.app/go/ |
| Not found (noindex) | `404.html` | served by GitHub Pages for any missing path |

Terms of Use: Apple's standard EULA (https://www.apple.com/legal/internet-services/itunes/dev/stdeula/).

The source lives in the private app repo (`kXrock/rocco`, folder `site/`). Edit it there, then publish:

```bash
python3 site/tools/check.py          # must print PASS
bash site/publish.sh "Privacy: mention X"
```

`publish.sh` does not publish `tools/` and, after a successful push, pings IndexNow (`tools/indexnow.sh`); a failed ping
does not fail the publish.

The same addresses are used in the app (`mobile/src/shared/config/links.ts`), in App Store Connect
(Privacy Policy URL, Support URL, Marketing URL) and in Google Auth Platform (Branding).
When the privacy policy changes, update its "Effective" date, its `<lastmod>` in `sitemap.xml`, its `dateModified`
in the page's JSON-LD and the App Privacy answers in App Store Connect.

## Design (2026-12-20)

White, quiet, one typeface (Instrument Sans, `fonts/`), upright phones with current app screens (`img/v3/app-*.webp`), rooms
rendered from the app's own 3D models (`img/v3/house`, `room-0..4`, `night`). No mascot art, badges, stat strips, cards
in rows or all caps. `style.css` is shared by every page, `home.css` and `home.js` are only for the home page, `quiz.css`
for the quiz. The header and footer live in `tools/layout.py`: edit them there and run `python3 site/tools/layout.py`,
which writes them into every page.

## SEO / GEO

Goal: search engines and AI answer engines (ChatGPT, Claude, Perplexity, Gemini, Copilot) can crawl, understand and
quote the site. All pages are plain HTML that works without JavaScript.

| file | what it is for |
|---|---|
| `<head>` of every page | title, description, canonical, Open Graph / Twitter card, `apple-itunes-app` banner, icons, manifest |
| JSON-LD in every page | structured data. The full app entity (`#app`, with features, languages and version; no prices), `#website` and `#maker` live on the home page; other pages point at them by `@id` |
| `robots.txt` | allows every crawler, names the AI crawlers explicitly, blocks only `go/`, points to the sitemap |
| `sitemap.xml` | every indexable page with `<lastmod>` (not `go/`, not `404.html`) |
| `llms.txt` | short map of the site for AI assistants (llmstxt.org format) |
| `llms-full.txt` | the complete fact sheet about Rocco in one markdown file, written to be quoted |
| `site.webmanifest`, `apple-touch-icon.png` | icons and app link for browsers and iOS |
| `0f8a17b5224b9176849829932d3f29bd.txt` | IndexNow key file (must stay published; the name and content are the key) |
| `404.html` | friendly not-found page, `noindex`, absolute `/` paths because it is served at any depth |
| `tools/check.py` | local checks, not published |
| `tools/indexnow.sh` | tells Bing and other IndexNow engines that every sitemap URL changed |
| `tools/set-domain.sh` | moves the site to a new address (see below) |
| `tools/faq_jsonld.py` | after editing answers in `faq.html`: `python3 site/tools/faq_jsonld.py site/faq.html` rebuilds its FAQPage data from the visible text |
| `tools/guides_jsonld.py` | after editing a guide: `python3 site/tools/guides_jsonld.py` rebuilds the JSON-LD of the four original guides and `guides/index.html` from the visible text; run `tools/link_pages.py` right after it, so the guides index lists every guide again |
| `tools/link_pages.py` | after adding a page under `guides/` or `compare/`: `python3 site/tools/link_pages.py` adds it to sitemap.xml, llms.txt, the guides index (cards and ItemList) and the compare list; safe to run again. Replaces the one-off `link_new_guides.py` |
| `tools/gen_finch.py` | writes both Finch pages; edit the text there, not in the HTML, then run `link_pages.py` and `check.py`. Facts about Finch, Habit Rabbit, Habitica, Voidpet Garden and Quabble come from their US App Store and Google Play pages; update `CHECKED` when you re-check them |
| `tools/app_facts.py` | when a new app version is live: `python3 site/tools/app_facts.py` copies the version, its date and the download size from the App Store into index.html (JSON-LD), about.html, llms.txt and llms-full.txt; `--check` only compares |

Run the checks before every publish:

```bash
python3 site/tools/check.py
```

It checks every page (one title, description length, canonical, Open Graph, JSON-LD parses, internal links and images
exist, no em or en dashes, no `index.html` links, a warning when "game" appears next to "Rocco is"), that `sitemap.xml`
lists exactly the indexable pages, that `llms.txt` links exist, and that no price appears
anywhere (founder, 2026-12-20: the site only says "free for 7 days" and sends people to the App Store for the price; no
competitor prices either). Every page in `compare/` must exist and
carry the trademark and facts note.

### When a feature or version changes

The same facts are written in several places. Update all of them, then run `tools/check.py`:

- `index.html`: the JSON-LD `#app` node (`featureList`, `softwareVersion`, `dateModified`, `inLanguage`).
- `pricing.html`: how the free trial, the Home plan, cancelling and refunds work (no prices).
- `faq.html`: the visible answers and its `FAQPage` JSON-LD.
- `how-it-works.html` and `about.html` when a feature or the maker details change.
- `llms.txt` (key facts) and `llms-full.txt` (everything; also its "Last updated" date).
- `sitemap.xml`: `<lastmod>` of every page you changed.
- `compare/*` (and the "How Rocco compares" section of `llms-full.txt`): Rocco's facts there must match too. The facts
  about Sweepy, Tody and FlyLady live only in these pages and must be re-checked against their App Store pages before
  each edit (Sweepy https://apps.apple.com/us/app/id1498897320, Tody https://apps.apple.com/us/app/id595339588,
  FlyLady https://apps.apple.com/us/app/id1115477521); then update the "checked on" date in the note on every compare page.

### Address

Since 2026-12-21 the site is served from its own domain, `https://heyrocco.app` (registered at Cloudflare, renews every
December; GitHub Pages custom domain: the `CNAME` file in this folder). DNS in Cloudflare, zone `heyrocco.app`: four A and
four AAAA records at the apex to GitHub Pages and `www` -> `kxrock.github.io`. Keep them "DNS only" (grey cloud): a
proxied record would put Cloudflare's bot rules between AI crawlers and the site.

Old addresses, all still working:

- `https://rocco.keremkaya.dev/*` (15 November to 21 December): the Cloudflare Worker `rocco-old-domain`
  (`tools/old-domain/`) sends every page to the same page here with a 301. It answers
  `/.well-known/apple-app-site-association` itself, because app versions up to 1.2.2 are tied to the old address and
  Apple does not follow redirects for that file. Do not delete the Worker while those versions are in use.
- `https://kxrock.github.io/rocco-website/*`: GitHub redirects it here (links in app versions up to 1.2.2, App Store
  Connect and Google Auth Platform).

To move again: `bash site/tools/set-domain.sh https://new.example.com` swaps the address in every site file; then change
`CNAME`, `quiz-data.js` (`shareHost`), `analytics.js` (hostname), `privacy.html` (two mentions without https) and the DNS.

### Off-site setup (state on 2026-12-21, after the move)

- [x] Google Search Console: Domain property `heyrocco.app`, verified by a TXT record at the apex (do not delete it).
      `https://heyrocco.app/sitemap.xml` submitted 12-21. The older property `keremkaya.dev` (TXT at that apex) still
      covers the portfolio and the old address.
- [x] GitHub: Enforce HTTPS is on for `kXrock/rocco-website`; `heyrocco.app` and `keremkaya.dev` are verified Pages
      domains of the account (TXT records `_github-pages-challenge-kXrock` in both zones, do not delete them), so no
      other GitHub account can claim them.
- [x] IndexNow (Bing, Yandex and others): `publish.sh` reports the new addresses; first report 12-21, HTTP 202.
- [x] Bing Webmaster Tools (signed in with the founder's Google account): `https://heyrocco.app/` added 12-21, verified by
      the CNAME record `6f98b6cd8699ef94677f363c7370fd88` -> `verify.bing.com` in the heyrocco.app zone (DNS only, do not
      delete it), sitemap submitted, all 34 pages sent by URL Submission and a first Site Scan started 12-21. New pages
      reach Bing by IndexNow, so the URL Submission API is not needed. The old `https://rocco.keremkaya.dev/` entry is still listed.
- [x] PostHog: nothing to change. Events from `heyrocco.app` arrive in the same project; no dashboard or insight filters
      on the old address.
- [ ] App Store Connect with 1.2.3: Marketing URL `https://heyrocco.app/`, Support URL `https://heyrocco.app/support.html`,
      Privacy Policy URL `https://heyrocco.app/privacy.html` (the old ones redirect).
- [x] Profile links changed to `https://heyrocco.app/` on 12-21: Facebook page, YouTube channel, Indie Hackers.
- [ ] Still an old address (redirects): AlternativeTo submission, Google Auth Platform.

## Site analytics (PostHog, cookieless; not yet published as of 11-23)

`analytics.js`: PostHog EU, same project as the app, public project key, `cookieless_mode: 'always'` (needs "cookieless
server hash mode" on in the PostHog project settings, or events are ignored). Only `$pageview`, `$pageleave` and
`site_app_store_click` leave (`before_send` drops anything else and adds `source: 'web'`); no autocapture, no recordings.
`python3 site/tools/add_analytics.py` adds the script tag to every page (new pages too; `check.py` fails without it).
The `go/` redirect page has no tag on purpose. `yt/` (YouTube bridge, noindex, disallowed in robots) sends one anonymous `site_youtube_click` event straight to PostHog (no analytics.js; props `yt_link` profile|video, `yt_video`, `ct`) and redirects to the App Store with `ct=youtube` (profile) or `ct=yt-<video>`; DNT/GPC skip the event, not the redirect. Privacy policy section "This website" (`#website`) must stay in step.
