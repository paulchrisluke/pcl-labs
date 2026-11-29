# paulchrisluke.com: project picture and blog hub plan

Prepared 2026-11-29. Paul's decisions from the same day are in section 5.

**Short version**

- The live site is this repo's `main` branch, hosted on **Vercel** behind Cloudflare. Every push to `main` deploys to production.
- The old setup (Nuxt 3.18, Nuxt Content 2) **would not start locally**: its dev server watched every file in `node_modules` (about 47,000 file handles) and crashed. Upgrading to current versions fixed it. **The upgrade (Nuxt 4.7, Nuxt Content 3.17, Nuxt SEO 6.1, plus the www fix) was its own PR, [paulchrisluke/pcl-labs#52](https://github.com/paulchrisluke/pcl-labs/pull/52), merged and live since 2026-11-29.** The `blog-hub` branch is built on top of it.
- **Strategy (your update, 2026-11-29): video-first.** Each story's hub is a long-form YouTube video plus its canonical blog post here. The post embeds the video and carries the written version, so the site owns the search result and YouTube owns the watch. Daily short posts on X, Instagram stories, vertical clips, Medium and LinkedIn are spokes that point back.
- This branch also adds a first version of that hub: a typed front matter schema with an optional `video` (YouTube id, chapters) and `spokes`, a click-to-load YouTube embed with clickable chapters, `BlogPosting` + `VideoObject` structured data, video tags in the sitemap, the video thumbnail as the social image when there is no cover, an RSS feed, draft support, and **one draft sample post**, the We Are Mini Golf story (written first; its video slot is ready but empty). Drafts show in local dev and on Vercel preview deployments. In production they return 404 and are left out of the blog list, the sitemap and RSS.
- The biggest SEO problem today is not the blog. Every canonical tag, `og:url` and sitemap entry points at `https://paulchrisluke.com/...`, but Vercel redirects that address to `https://www.paulchrisluke.com/...`. Search engines are told the real page is one that redirects. **Fixed on this branch**: `site.url` is now `https://www.paulchrisluke.com`, which is Vercel's default and the address it already serves.

---

## 1. The project today

### Hosting and deploys

| What | Where |
|---|---|
| GitHub | `paulchrisluke/pcl-labs` (public), default branch `main` |
| Host | Vercel (deployments are created by `vercel[bot]`; the site uses `@vercel/analytics`). The DNS and proxy in front of it are Cloudflare. |
| Production deploy | `main` @ `584ca3d` (2026-03-08), the merge of PR #51 |
| Previews | Vercel builds a preview URL for every branch or PR push |
| CI | No GitHub Actions. Vercel's Git integration does the builds. There is no `vercel.json` (it was deleted in the rollback). |
| Live address | `https://www.paulchrisluke.com`. The apex `paulchrisluke.com` answers with a 307 redirect to `www`. |
| Analytics | Google Analytics (`G-NWGNSTDNNX` via `nuxt-gtag`) and Vercel Analytics |

### Why the checkout sits on `real-rollback`

In August and September 2025 the site grew an AI devlog pipeline: an external blog API ("Quill"), Twitch live status, Cloudflare Worker and R2 plans, auto-generated daily posts, and story videos. It started failing (PR #48 "blog gateway timeout", PR #49 "remove blog image fallback"). On 2026-03-08 you rolled it all back to the 2025-08-24 state (commit `9613466`) with static Markdown blog and portfolio content. You tried that on several branches (`force-rollback`, `rollback-pr`, `revert-to-9613466` and others); the one that landed was **`real-rollback`, merged as PR #51**. Your main checkout stayed on that branch afterwards. Its contents are identical to `main`, so it is just a stale branch name. All the `*rollback*` and `revert-*` branches, local and remote, can be deleted whenever you like. The pipeline code is still in git history (`ed56537` and earlier) if you ever want to look at it.

Your local `main` is also stale (`a82d907`, September 2025). `origin/main` is the real one.

### Stack (before this branch)

- Nuxt 3.18.1, Vue 3.5, Nitro 2.12, SSR on Vercel
- Nuxt Content 2.13 (Markdown files in `content/`, queried with `queryContent`)
- `@nuxtjs/seo` 3.1: sitemap, robots, canonical and Open Graph defaults, schema.org, OG images (off)
- Tailwind CSS 3 with the typography plugin, Headless UI, Heroicons, `vite-svg-loader`
- Yarn 1 (`yarn.lock`). No `.env`, no secrets, no environment variables.

### Content and pages

```
content/
  blog/        3 agency SEO articles from January 2024 (Shopify, e-commerce, legal marketing)
  portfolio/   11 case studies (Fiveable, Volkswagen, Bull City Legal, ...)
pages/
  index.vue                 home: services, 4 portfolio items, logos, stats, reviews, team
  blog/index.vue            /blog list
  blog/[blog].vue           /blog/<slug>
  portfolio/index.vue       /portfolio list
  portfolio/[portfolio].vue /portfolio/<slug>
  portfolio/[category]/[portfolio].vue   unused (no portfolio subfolders exist)
  about, contact, thank-you, privacy, terms
  shopify, crypto, healthcare, legal-practices, logistics   industry landing pages
components/   header, footer, hero, BlogList, ProductList, Reviews, ...
middleware/proposal-auth.ts   guards /proposals, but the proposals pages were removed in the rollback
```

The site still presents itself as **PCL-Labs, the agency** ("Top Rated Plus on Upwork..."). That stays (decision 2): PCL-Labs is your agency, and your stories are published on it as its founder.

### SEO state of the live site (checked 2026-11-29)

| Item | State |
|---|---|
| Sitemap | `/sitemap.xml` exists and lists all pages, posts and case studies, **all on the apex domain that redirects** |
| robots.txt | Cloudflare's managed block comes first (`Content-Signal: search=yes, ai-train=no`; it blocks GPTBot, ClaudeBot, Google-Extended, CCBot and others), then nuxt-robots: allow all, `Sitemap: https://paulchrisluke.com/sitemap.xml` |
| Canonical | Present on every page, **pointing at the apex domain that 307-redirects to www** |
| Title / description | Per page ("Fiveable \| PCL-Labs"). The home page's meta description is a leftover placeholder: "My amazing site." |
| Open Graph / X cards | `og:title`, `og:description` and `twitter:card` are present. `og:image` is the cover image on posts, but on `/blog` and `/portfolio` it is a relative path (`PCL-about-header.webp`), which social sites can't resolve. No generated OG images. |
| Structured data | `WebSite` and `WebPage` only. No `Article` / `BlogPosting`, no `Person` for you. |
| RSS | None (`/rss.xml` and `/feed.xml` return 404) |
| Other | The README publishes the old proposals password in a public repo. It no longer protects anything, but it's worth deleting, and not reusing anywhere. |

---

## 2. How to run it locally

Use Node 22 (`.nvmrc` on this branch says 22; Nuxt 4 needs 20.19+ or 22.12+). The shell default, Node 16, is too old.

```bash
cd ~/Repos2026/pcl-labs
```

```bash
git checkout blog-hub
```

```bash
nvm use 22
```

```bash
npx yarn@1.22.22 install
```

```bash
npx yarn@1.22.22 dev
```

Then open http://localhost:3000. The sample post is at http://localhost:3000/blog/we-are-mini-golf.

To check a production build (drafts should 404; they only show in dev and on Vercel previews):

```bash
npx yarn@1.22.22 build && PORT=3001 node .output/server/index.mjs
```

Notes:
- `yarn` isn't installed globally for nvm's Node 22, so `npx yarn@1.22.22` stands in for it. `corepack enable` would work too.
- Nuxt Content 3 keeps a local SQLite cache in `.data/` (already gitignored).
- On the **old** dependencies (`main`), `yarn dev` starts, then dies with `spawn EBADF` / `ENFILE: file table overflow`. That is the watcher bug the upgrade fixes. Stray `nuxt dev` processes left over from that crash can fill the system's file table: `pkill -f "nuxt dev"` clears them.

---

## 3. What changed: the upgrade PR and the `blog-hub` branch

### Upgrade (needed to run at all): PR #52

| Package | Before | After |
|---|---|---|
| nuxt | 3.18.1 | 4.7.0 |
| @nuxt/content | 2.13.4 | 3.17.0 (adds `better-sqlite3`) |
| @nuxtjs/seo | 3.1 | 6.1.0 |
| nuxt-gtag | 2.x | 5.1.0 |
| @vercel/analytics | 1.5 | 2.0.1 |
| vue / vue-router | 3.5.19 / 4.5 | 3.5.46+ / 4.6 |
| removed | `nuxi`, `unenv` (now bundled with Nuxt) | |

Tailwind stays on v3 on purpose. Tailwind 4 is a separate restyle job, and nothing needs it.

Code changes the upgrade needed:
- `content.config.ts` rewritten. Content 3 uses typed **collections**: `blog` and `portfolio`, each with a schema.
- `queryContent(...)` → `queryCollection(...)` and `<ContentDoc>` → `<ContentRenderer>` in the home, portfolio and blog pages. `_path` / `_id` → `path` / `id` in `BlogList` and `ProductList`.
- Unknown blog and portfolio slugs return a 404 page, as they do on the live site.
- `nuxt.config.ts`: content options moved to Content 3's format, and the redundant `charset` / `viewport` head entries were removed (Nuxt sets them by default).
- `process.server` → `import.meta.server` in the proposals middleware.

- Post and case-study pages set `og:title` / `og:image` from the document explicitly (Content 2 did this implicitly), and page titles stay "Fiveable | PCL-Labs" as on live.
- `site.url` → `https://www.paulchrisluke.com` (decision 1).

What I checked: `nuxt build` succeeds; the built server returns 200 for all 27 URLs in the live sitemap; `<title>`, meta description and `og:title` / `og:description` / `og:image` are identical to the live site on 11 pages (home, about, contact, blog list and 2 posts, portfolio list and 2 case studies, 2 industry pages), apart from apex → www. I didn't compare every page visually.

### Blog hub scaffold

- **Schema** (`content.config.ts`, `blog` collection): `title`, `description`, `date`, `updated`, `draft`, `author`, `image`, `imageAlt`, `imageThumbnail`, `tags`, `keywords`, optional `canonical`, optional `video` (`youtubeId`, `uploadDate`, `duration`, `chapters`, optional title, description and thumbnail overrides), `spokes[]`. Content 3 checks every post against it, so a typo in the front matter fails loudly instead of silently.
- **Post page** (`pages/blog/[blog].vue`): author and date line; the video when there is one (otherwise the cover image) with a "Watch on YouTube" link and a chapter list; the body, ending with the full transcript collapsed behind "Read the transcript"; an "Also on" row linking each spoke. Head: `og:type=article` with published and modified times and tags, a self canonical (or the `canonical` override), `noindex` on drafts.
- **Video embed** (`components/YouTubeEmbed.vue`): responsive 16:9, shows the thumbnail and a play button, and loads nothing from YouTube until the reader presses play (then `youtube-nocookie.com`). Clicking a chapter starts the embedded player at that time.
- **Structured data**: `BlogPosting` + `Person` on every post; `VideoObject` (name, description, thumbnail, upload date, duration, embed URL) added when the post has a video.
- **Social image**: the cover `image`, else the YouTube thumbnail (`maxresdefault.jpg`).
- **Transcript** (`components/content/Transcript.vue`): wrap the transcript in a `::transcript` block at the end of the post. It renders as a `<details>` element, collapsed behind "Read the transcript", with the text in the HTML, so search engines and screen readers get all of it. Chapters stay visible above.
- **Drafts**: `draft: true` shows with a yellow "Draft" banner in `nuxt dev` and on **Vercel preview deployments** (Vercel sets `VERCEL_ENV=preview` at build time, which turns on `runtimeConfig.public.showDrafts`). In production it is a 404, and it's left out of `/blog`, the sitemap and RSS (checked against a production build).
- **Blog cards** (`components/BlogList.vue`): every card is square. A post with no cover uses its YouTube thumbnail, and failing that a placeholder in the site's dark and indigo colours with the PCL-Labs mark. The placeholder also covers images that fail to load: the three 2024 agency posts' Cloudinary images all return 404 (on the live site too), so they show the placeholder until new images are added.
- **RSS**: `/blog/rss.xml` (prerendered, linked from every page's `<head>`).
- **Sitemap**: blog and portfolio collections feed it, drafts are filtered out, and video posts get a `<video:video>` entry (title, thumbnail, description, player URL, duration, date).

I tested the video parts with a temporary post using a video already embedded on the site (`BPISsiWFkpk`): the embed, chapter seeking, `VideoObject`, the og:image fallback and the video sitemap entry all worked. The test post was deleted before committing, so no published post has a video yet.
- **Sample post**: `content/blog/we-are-mini-golf.md`, a **draft** written from voice story 197 as a sample of the format. It's marked as a Claude draft at the top and has TODO comments where your own details belong (Danny, the course, the closing line). The Pub Street client and friends from the story are left out, since this is a public repo.

---

## 4. Proposal: video-first, with the blog as the canonical home

### The idea

Each story gets a **hub made of two things**:

1. **A long-form YouTube video** on your channel ([youtube.com/@paulchrisluke](https://www.youtube.com/@paulchrisluke)): you telling the story to camera, 8 to 20 minutes. YouTube owns the watch: recommendations, subscribers, comments.
2. **Its canonical post** at `paulchrisluke.com/blog/<slug>`: the video embedded at the top, then the written version (an article built from the transcript, tightened, with links and photos), chapters, and the transcript. The site owns the search result: Google indexes the text, shows the video thumbnail through `VideoObject`, and every spoke links here.

Everything else is a **spoke** that supports the hub and points back to it:

| Spoke | Cadence | What it is |
|---|---|---|
| X | Daily | Short posts in your X voice: one line from the story, a build update, an admission. Link the hub when there is one. |
| Instagram stories | Daily-ish | Talking to camera, like "Thoughts on AI". Link sticker to the post. |
| Short vertical clips | 3 to 5 per long video | 30 to 60 second cuts of the best moments, for YouTube Shorts, Reels and TikTok. Caption points at the full video or post. |
| Medium | Per story | The written version, imported with its canonical pointing at the post (below). |
| LinkedIn | Per story | A text post in your LinkedIn voice, link in the first comment or at the end. |
| Twitch | Ongoing | Live building. Stories often start here, and the transcripts feed the voice profile. |

A post has to work in three shapes:

- **Written first, video later**: no `video` yet; the cover image leads. Add `video:` when it's up, and the embed, chapters, `VideoObject` and video sitemap entry appear on their own. (The sample post is this shape.)
- **Video and article**: the normal case.
- **Video only**: a short write-up, chapters and the transcript. Still indexable, still the canonical home.

### The workflow, in order

1. **Story.** It lands in the voice D1 `stories` table (from a stream, a conversation, a day). Story 197 is the example.
2. **Script.** A loose outline in your long-form voice, built the way you tell stories: what you believed, what happened, the turn, where you landed. Bullet beats, not a teleprompter script; you talk best unscripted.
3. **Long video.** You record and post it to YouTube (with chapters in the description).
4. **Blog post.** The transcript is pulled (Whisper, the same way `collect/youtube.mjs` already does), turned into a written article in your voice, and committed as a `draft: true` post with `video:` filled in, the chapters, and the transcript in a `::transcript` block. You read it on the PR's Vercel preview (drafts show there), edit it, remove `draft`, merge; Vercel deploys.
5. **Clips and daily spokes.** Short clips are cut from the long video; X posts, Instagram stories, the LinkedIn post and the Medium import are written from the published post, each in that platform's voice. You post them yourself and add their URLs to `spokes:`.

Nothing is published without you: the draft flag, the PR and the merge are yours, and so is every spoke.

### What the voice profile can supply

- **Story material**: the `stories` table (id, title, body, links), and your records and drafts.
- **How you sound out loud**: `sources` rows with source `youtube` (2 videos so far, 2021 and 2024) and `twitch` (3 streams, 2024 to 2026-11-20). `voice.md` already calls these the truest sample of you and the model for video scripts.
- **Transcripts for new videos**: `collect/youtube.mjs` reads every video and stream on `@paulchrisluke` with `yt-dlp`, transcribes it with Whisper, and stores the text and thumbnail. The same transcript becomes the post's `::transcript` block and the raw material for the article. (YouTube sometimes refuses downloads from your machine; the script's `--files` mode uses your own video files from a Google Takeout instead.)
- **Platform voices** for the spokes: `voice.md` separates X, long form, talking to camera, LinkedIn and Instagram.

The voice repo stays private: only finished, approved text and the public video id reach this repo.

### URLs

- Keep **`/blog/<slug>`** for every story, video or not. The three existing posts are indexed there, and changing it would mean redirects for no gain. A separate `/videos` URL space would split the same story across two pages; instead, a `/videos` page can later list the posts that have a video.
- Slugs are short, human and permanent: `/blog/we-are-mini-golf`, not dates or IDs. Once a slug is published, it never changes. If it has to, add a 301 in `routeRules`.
- Later, when there are enough posts: tag pages at `/blog/tag/<tag>`, and maybe `/blog/page/2`. Not needed yet.
- The agency articles stay in `/blog` next to your stories (decision 2).

### Front matter (as built on this branch)

```yaml
---
title: "Five years later, someone brought our mini golf app back to life with AI"
description: "One or two sentences, ~150 characters. Shown in search results and link previews."
date: "2026-11-28"            # first published
updated: "2026-12-02"         # optional, last meaningful edit
draft: true                   # remove (or set false) to publish
author: "Paul Chris Luke"     # default
image: "https://res.cloudinary.com/pcl-labs/image/upload/.../mini-golf.webp"  # cover + og:image, 1200x630 or larger
imageAlt: "The WILD mini golf course at night in Siem Reap"
tags: ['Building', 'AI', 'Cambodia']
canonical: ""                 # leave empty: the post is its own canonical
video:                        # optional; add when the long video is up
  youtubeId: "dQw4w9WgXcQ"    # the part after watch?v=
  uploadDate: "2026-12-05"
  duration: "PT12M30S"        # ISO 8601
  chapters:
    - { time: "0:00", title: "Back at WILD" }
    - { time: "3:10", title: "Teaching Danny to code" }
spokes:
  - platform: x               # x | instagram | medium | linkedin | youtube | tiktok | twitch | other
    url: https://x.com/.../status/...
    postedAt: "2026-11-29"
  - platform: medium
    url: https://medium.com/@.../...
  - platform: youtube         # a Short cut from the long video
    url: https://youtube.com/shorts/...
---
```

`canonical` exists for the rare post whose real home is somewhere else (a guest post, say). Normally it stays empty, and the page points at itself.

### Spokes: how each one links back

| Spoke | What goes there | The link back |
|---|---|---|
| X | A short thread or single post in your X voice | The hub URL in the last post of the thread (X shows less reach for links in the first post) |
| Instagram | Carousel or reel caption | "Link in bio" pointing at the post. Instagram doesn't make caption links clickable |
| LinkedIn | A longer text post, or a link post | The hub URL in the first comment or at the end |
| Medium | The full story, republished | **Medium's import tool**, which sets `rel=canonical` to the hub automatically (below) |
| YouTube long video (the hub's other half) | The full story | The post URL first in the description and in a pinned comment |
| Shorts / Reels / TikTok clips | 30–60 s cuts from the long video | "Full story" link in the description, or link in bio |

After a spoke goes live, its URL gets added to `spokes:` in the post. That's one line, and the "Also on" row updates itself.

### Structured data

On this branch every post emits a `BlogPosting` with headline, description, image, published and modified dates, keywords, and a `Person` author, plus a `VideoObject` when it has a video. Google can then show the post as a video result with the thumbnail, which is the main reason to embed the video on the site rather than only link to it. Next steps:
- Done on this branch: the site's identity is the `Organization` PCL-Labs, with you as `founder`, and you are the `Person` author of every post (decision 2).
- Next: give your `Person` a photo and `sameAs` links (X, Instagram, LinkedIn, Medium, YouTube, GitHub). That ties the spokes to you as one person.

### Open Graph and X card images

- Today: the post's `image` is the `og:image`, else the YouTube thumbnail, with `summary_large_image` for X. A post with neither has no image.
- Proposed: turn on generated OG images in `nuxt-og-image` (`npx nuxt-og-image enable takumi`), using one template with title, your photo and the site name on a dark background, sized 1200×630. Use it whenever a post has no `image` or video, or always, if you like a consistent look in feeds. Also add `og:image:width` and `og:image:height` (the build warns that they're missing).

### Sitemap and RSS

- Sitemap: done on this branch (collections feed it, drafts are excluded, video posts get video tags). Submit it in Google Search Console and Bing Webmaster Tools once the www fix is live.
- RSS: `/blog/rss.xml` is done. It currently includes the three agency articles. Medium, Substack, LinkedIn newsletters and readers can all import from it.
- Later: full-content RSS (`<content:encoded>`), and an Atom or JSON feed if something asks for it.

### Republishing the Medium essays here, with Medium pointing back

1. Export or copy each essay into `content/blog/<slug>.md`. Keep its **original Medium publish date** in `date` and add `updated` if you edit it. Add the Medium URL to `spokes`.
2. Publish the post here.
3. On Medium, the import tool (Medium → Import a story → paste the hub URL) creates a copy with `rel=canonical` pointing at paulchrisluke.com. For an essay that **already exists** on Medium, edit the story → ··· → "Customize canonical link" (older accounts: Story settings → Advanced → canonical link) and paste the hub URL.
4. Google then treats paulchrisluke.com as the original, and the Medium copy stops competing with it. Medium followers still see it in their feed. Expect a few weeks for Google to switch which copy it ranks.
5. Decision 5: bring over **all public essays** (not drafts or unlisted stories). Start with the strongest, a few at a time, so each one gets a proper read and a cover image.

### From a voice-profile draft to a post

See "The workflow, in order" above. A post written before its video follows the same steps without step 3: the draft goes into `content/blog/<slug>.md` with `draft: true`, you rewrite it in `yarn dev`, and you merge when it's right. Drafts also show on the PR's Vercel preview URL, so you can read them on your phone.

One thing to fix in the voice repo: `collect/website.mjs` reads every `content/blog/*.md` as your writing. It should skip `draft: true` posts, or the profile will start learning from AI drafts of itself.

### Change vs add

**Change in the existing site**
- Canonical domain: done (www).
- Cloudflare AI-crawler block: off (dashboard setting, decision 3).
- The home page's "My amazing site." description, relative `og:image` paths on `/blog` and `/portfolio`.
- The blog list's heading and look, so your stories and the agency guides sit together well.
- Delete the proposals password from the README, the orphan `proposal-auth` middleware, the unused `portfolio/[category]` page, the stale `*rollback*` branches, and the `console.log`s.

**Add alongside**
- Everything in section 3 (already on this branch).
- A photo and profile links for your `Person` schema, and a short founder section on the About page.
- Generated OG images.
- A `/videos` page listing posts that have a video, once there are a few.
- Later, a script that turns a new YouTube upload into a draft post (transcript, chapters from the description, `video:` filled in). Not today.
- Tag pages, when there are enough posts.
- Search Console and Bing verification and sitemap submission.

### Suggested order

1. Land the Nuxt 4 upgrade on its own (decision 8), after checking a Vercel preview.
2. Turn off the Cloudflare AI-crawler block (decision 3).
3. Merge the blog hub after that.
4. Record the mini golf story as the first long video, then rewrite and publish the post with the video embedded. (Or publish the written version first and add the video when it's up.)
5. Person photo and profile links, OG images, Search Console.
6. Move over the public Medium essays, a few at a time.

---

## 5. Decisions (Paul, 2026-11-29) and what's still open

| # | Question | Decision | What it means |
|---|---|---|---|
| 1 | www or apex? | Best practice, the packages' default | `site.url` = `https://www.paulchrisluke.com`. That's Vercel's default primary domain and what it already serves, so canonicals, `og:url`, the sitemap and robots.txt now match the live address. Done on this branch. |
| 2 | Agency or person? | PCL-Labs is my agency and I own it, like Joe Johnson owning johngroup.com | The site stays PCL-Labs, the agency. Structured data: `Organization` PCL-Labs with you as `founder`; you are the `Person` author of posts. Your stories and the agency articles both stay under `/blog`. Done on this branch. |
| 3 | AI crawlers | Remove the Cloudflare block | This is a Cloudflare setting, not code: Cloudflare dashboard → paulchrisluke.com → **Security → Settings** (older dashboards: **Security → Bots**) → turn off **Block AI bots** and **Manage AI crawlers / managed robots.txt**. The site's own robots.txt already allows everything. It's live-site config, so you flip it; it wasn't changed from here. |
| 4 | Images | My call | Post images live in the repo under `public/blog/<slug>/` (e.g. `cover.jpg`, 1600 px wide or more, also used as the share image). They're versioned with the post, and Vercel's CDN serves them. Existing Cloudinary images stay where they are. A video post can skip the cover, since the YouTube thumbnail is used. |
| 5 | Medium essays | Everything public | All public Medium essays come over, with their canonical pointed here. |
| 6 | Story ID in front matter | "Why would we do that?" | No good reason, so it's gone: the `origin` field was removed from the schema and the sample post. |
| 7 | The sample post | Not read yet | Still waiting on your read. |
| 8 | Merge the upgrade separately? | Yes, merge | The Nuxt 4 upgrade goes in its own PR, gets checked on a Vercel preview, then merges to `main`. The blog hub follows in a second PR. |

Decided later the same day:

| # | Question | Decision | What it means |
|---|---|---|---|
| 9 | Transcript on the page | Full transcript, collapsed by default | `::transcript` block → `<details>` "Read the transcript"; text stays in the HTML. Chapters stay visible. Built. |
| 10 | Existing videos | Start fresh | No posts for the old channel videos. |

Still open:

1. **The sample post**: is this the shape you want (length, sections, "Also on" row)? Who was on the team, and what is Danny's part in your words?
2. **Video cadence and length.** One long video a week? 8 minutes or 20? Who cuts the clips: you, an editor, or a tool?
3. **The three 2024 agency posts' images** are gone from Cloudinary (404). New images, or leave the placeholder?
