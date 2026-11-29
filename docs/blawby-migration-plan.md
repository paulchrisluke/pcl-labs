# Moving paulchrisluke.com onto Blawby

> **Superseded (2026-11-29):** the migration is now tracked in [paulchrisluke/pcl-labs#55](https://github.com/paulchrisluke/pcl-labs/issues/55), with Blawby issues [#2163](https://github.com/blawby/blawby/issues/2163) (agency vertical), [#2164](https://github.com/blawby/blawby/issues/2164) (article slug), [#2165](https://github.com/blawby/blawby/issues/2165) (redirects), [#2166](https://github.com/blawby/blawby/issues/2166) (transcript block), [#2167](https://github.com/blawby/blawby/issues/2167) (VideoObject) and [#2168](https://github.com/blawby/blawby/issues/2168) (YouTube). Decisions there override this document: Blawby's own blog URLs and article layout, a new `agency` vertical, Business plan comped, case studies as articles.

Prepared 2026-11-29. Read against `blawby/blawby` `main` as of that day (not the retired `blawby-ai-chatbot`). This builds on `docs/blog-hub-plan.md`: the strategy and decisions there stay the same, and only where the site runs changes.

## Short version

- **Make PCL-Labs a Blawby tenant** (`service` vertical) and rebuild paulchrisluke.com there: home and industry pages from page blocks, the 11 case studies as pages at the same `/portfolio/<slug>` addresses, and posts in the tenant blog at the same `/blog/<slug>` addresses.
- **Why:** one system for the site, posts, social posting, analytics and MCP, the same one that already runs blawby.com, instead of a separate Nuxt repo on Vercel. Running your own agency on Blawby also means using your product every day.
- **Keep every URL.** Build on the tenant's Blawby subdomain first, check it page by page against the live site, then point the domain. The current Vercel site stays deployable for a week as the rollback.
- **Four gaps to close in Blawby first or alongside:** a collapsed transcript block, `VideoObject` data on articles (unconfirmed), X/LinkedIn/YouTube posting (later), and a way to bring this site's Google Analytics ID along (or accept Blawby's own insights).
- **Effort:** about 3 to 5 working days for the content and pages, plus the Blawby feature work, plus a half-day cutover.

---

## 1. What Blawby already covers

| paulchrisluke.com today (Nuxt on Vercel) | Blawby tenant | Notes |
|---|---|---|
| `/blog`, `/blog/<slug>`, drafts | Tenant blog: `/blog`, `/blog/<slug>`, `/blog/category/<slug>`; draft → `preview_url` → publish | Published articles **need a category**. `visibility: unlisted` = reachable by URL, out of feeds and sitemap. |
| `/blog/rss.xml` | `server/routes/blog/rss.xml.get.ts` | Same path. |
| `/sitemap.xml`, robots | Blawby sitemap plus a per-tenant filter | |
| `BlogPosting` JSON-LD, article Open Graph | `components/blog/ArticlePage.vue`, `composables/useSocialMetadata.ts` | |
| YouTube video in a post | A `video` block ("A YouTube video") on pages; the publishing skill puts a YouTube embed in articles | Check the article editor accepts it on a tenant blog. |
| Home, about, contact, 5 industry pages | Site pages built from blocks: `hero`, `feature_grid`, `testimonial_grid`, `stat_grid`, `team_grid`, `showcase`, `media_text`, `faq`, `cta`, `contact_cta`, `video_feature` and more | `create_site_page` / `update_site_page` over MCP; any path works (`pages/[...tenant_path].vue`). |
| Contact form | Tenant contact page + submissions | Replaces the current form. |
| Spokes | `create_post` / `publish_post` for Facebook, Instagram (reel, carousel) and Discord | |
| Analytics | Blawby insights, `query_search_console`, `query_google_analytics` | |
| Custom domain | Cloudflare for SaaS custom hostnames (`server/utils/domains.ts`) | **Needs a paid plan**: `custom_domains` is off on free and on for Growth and above (`server/utils/billing-entitlements.ts`). |
| Redirects for moved URLs | `organization_redirects` table, served by `server/middleware/zz-redirects.ts` | I didn't find an MCP tool that creates them; check the dashboard. |
| Writing through Claude | The whole surface is MCP tools | The same way `blawby-publishing` runs blawby.com. |

## 2. Gaps

| Gap | Why it matters | Proposal |
|---|---|---|
| **Collapsed transcript** | Paul decided: full transcript on the page, collapsed, still in the HTML. No such block in the page-block list. | Add a `details`/"transcript" content block to Blawby (small: a `<details>` with a summary and markdown body). Useful to every tenant that posts video. |
| **`VideoObject` on articles** | Lets Google show the post as a video result; the reason the post embeds the video. | Check `ArticlePage.vue`; add `VideoObject` from the article's video block if it's missing. |
| **X, LinkedIn, YouTube, Medium posting** | They're spokes in the plan; Blawby posts to Facebook, Instagram and Discord only. | Keep them manual for now. Add channels to Blawby later if they earn it. Medium stays manual: its import tool sets the canonical. |
| **Google Analytics `G-NWGNSTDNNX`** | Keeps the history in one GA property. | Check whether tenants can set their own GA ID; otherwise use Blawby insights and keep the old property read-only. |
| **Portfolio as a collection** | 11 case studies with cover, tags and a listing page. | Build each as a page under `/portfolio/<slug>` and the index with a `page_grid` or `showcase` block. No new Blawby feature needed. |

## 3. URL map (every URL in today's sitemap)

| Current URL | On Blawby | How |
|---|---|---|
| `/` | Tenant home | Website draft/publish (`save_website_draft`, `publish_website`) with hero, services, portfolio grid, logos, stats, reviews, team, CTA blocks |
| `/about` | Site page `/about` | `create_site_page` |
| `/contact`, `/thank-you` | Tenant contact page; `/thank-you` → the contact confirmation page | Redirect `/thank-you` if the confirmation path differs |
| `/privacy`, `/terms` | Site pages, or Blawby's tenant legal pages if they exist | Keep the paths |
| `/shopify`, `/crypto`, `/healthcare`, `/legal-practices`, `/logistics` | Site pages at the same paths | Rebuilt from blocks, same copy |
| `/portfolio` | Site page with a grid of the case studies | |
| `/portfolio/<slug>` (11) | Site pages at the same paths | Markdown body → blocks; cover image as the first image block |
| `/blog` | Tenant blog index | |
| `/blog/<slug>` (3 published + the mini golf draft) | Tenant blog articles, same slugs | `create_blog_post` (Markdown → blocks), one category ("Guides" for the 2024 posts, "Stories" for Paul's) |
| `/blog/rss.xml` | Same path | |
| `/sitemap.xml`, `/robots.txt` | Blawby's | Check the AI-crawler stance there matches decision 3 (allow) |

Target: **zero URL changes**, so no redirects are needed. Anything that can't keep its path gets a 301 in `organization_redirects` before cutover.

## 4. Steps

**A. Tenant setup (about an hour; needs Paul or a platform admin)**
1. Create the organization "PCL-Labs", vertical `service`, locale `en`, on a plan with custom domains (Growth or above, or comped by the platform).
2. Note its Blawby subdomain, which is where everything gets built and checked.
3. Add Paul as owner, and connect Instagram and Facebook if the spokes should post from this tenant.

**B. Blawby features (one PR each to `blawby/blawby`, following its `AGENTS.md`)**
1. Transcript block (collapsed `<details>`, markdown body, in the HTML).
2. `VideoObject` on articles with a YouTube block (if missing).
3. Optional: tenant GA ID.

**C. Content (2 to 4 days, all over MCP)**
1. Categories: "Stories" and "Guides".
2. The three 2024 posts → published articles. Their Cloudinary images are 404, so upload new covers or publish without.
3. The mini golf post → a **draft** article. It stays a draft until Paul approves it.
4. 11 case studies → pages at `/portfolio/<slug>`, images re-hosted in Blawby media (the Cloudinary case-study images still work, but moving them removes the dependency).
5. Industry pages, about, privacy, terms → pages at the same paths, same copy.
6. Home page and navigation, matching today's menu (Services & Portfolio, Blog, About & Reviews, Industries, Contact).

**D. Check before cutover (half a day)**
1. A script runs every URL in the live sitemap against the tenant subdomain: status 200, and the same `<title>`, meta description and `og:image` (the same check used for the Nuxt 4 upgrade).
2. Screenshots of home, `/blog`, one post, one case study and one industry page for Paul.
3. Rich Results Test on one post and one case study.

**E. Cutover (half a day; Paul does the DNS)**
1. In Blawby: add `www.paulchrisluke.com` and `paulchrisluke.com` as custom domains; www is primary, apex redirects to www (as today).
2. In Cloudflare (Paul's zone): lower the TTL, then point `www` (CNAME) and the apex (CNAME flattening) at Blawby's custom-hostname target, as the Blawby domains page shows.
3. Wait for the hostname and SSL to go active, then re-run the URL check against the real domain.
4. Search Console: submit the sitemap again; watch coverage for a week.
5. **Rollback:** point DNS back at Vercel. The Vercel project stays untouched for a week.

**F. After**
1. Archive the `pcl-labs` repo (read-only) once the week is clean. Keep it; it's the history.
2. Update the voice repo: `collect/website.mjs` reads this repo's Markdown. Switch it to Blawby's MCP/API (`list_blog_posts`, `list_site_pages`), and skip drafts.
3. Move the blog-hub plan's workflow onto Blawby: drafts via `create_blog_post`, preview via `preview_url`, spokes via `create_post`.

## 5. What happens to today's work

- **Carries over:** the strategy, decisions, workflow, all copy, the posts, the mini golf draft, the URL scheme, and the SEO fixes (www canonical, `BlogPosting`).
- **Retired at cutover:** the Nuxt code in this repo, including the blog hub merged today (video embed, spokes row, RSS, draft previews). The transcript block and `VideoObject` get rebuilt inside Blawby, where every tenant benefits.

## 6. Risks

| Risk | Mitigation |
|---|---|
| Rankings dip from changed URLs or titles | Same paths, same titles; check every sitemap URL before cutover. |
| Custom hostname/SSL delay on cutover | Do it at a quiet hour with a low TTL; rollback is one DNS change. |
| The site depends on Blawby's uptime | It's the same platform your customers depend on. Blawby's canaries and release process cover it. |
| Agency pages look like a "service business" template | Blocks are flexible (hero, showcase, stats, testimonials); check the screenshots against today's look before cutover. |
| Spokes on X/LinkedIn stay manual | Same as today; nothing lost. |

## 7. Open questions for Paul

1. **Plan:** put the PCL-Labs tenant on Growth (custom domains), or comp it as the platform owner?
2. **Vertical:** `service` is the closest fit for an agency. OK?
3. **Blawby PRs:** should I open the transcript-block and `VideoObject` PRs on `blawby/blawby` myself, and who reviews and merges there? (Your standing merge approval covers this repo, not Blawby.)
4. **Tenant access:** will you create the tenant and give this session MCP access to it, or should I set it up locally first with `yarn local:setup` and the seed flow to prototype?
5. **Analytics:** keep the old GA property, or switch to Blawby insights only?
6. **Timing:** move now, or publish the mini golf story (and its video) on the current site first?
