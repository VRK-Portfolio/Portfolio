This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

The homepage route is `src/app/(site)/page.tsx`. The page auto-updates as you edit the file.

## Public portfolio

The public site uses a warm neutral palette, an electric-blue accent, responsive
editorial layouts, and matching light/dark themes. Its routes are:

- `/`: professional identity, engineering focus, and recent technical writing.
- `/about`: the saved biography, experience, skills, and certifications.
- `/blogs` and `/blogs/[id]`: existing published writing and article details.
- `/contact`: LinkedIn and GitHub links from the saved profile.

The site presents a professional profile, not freelance services or a personal
project showcase. Project case studies, the architecture demo, and engagement
pitches are removed. The homepage uses the saved name, bio, and portrait;
the portrait is capped at 300px wide on Home above 850px and is hidden with its loading
placeholder on smaller screens, while About focuses on the full biography
and career details. Published articles and
saved profile content are not rewritten. Search and social descriptions use the
saved professional bio instead of the legacy project-oriented `meta_description`.

Header and footer share real page links. The header indicates the active page;
the mobile menu announces its state, closes on selection or Escape, and returns
focus to its toggle on Escape. A skip link targets the main content. Entrance
animations and hover transitions respect reduced motion. Existing homepage
section URLs for skills, experience, and certifications now live under `/about`
(for example, `/about#Skills`).

The homepage hero has a full-width theme-aware blue/teal glow and fading grid,
beyond the centered text and portrait container,
built with CSS rather than video, canvas, or extra JavaScript. Only the background
drifts gently; the headline and portrait appear immediately without a fade-in.
Reduced-motion preferences keep the background static.
Both layers fade out gradually at the bottom, blending into the next section.

Public layout styling is scoped through `portfolio.css`; login reuses those
theme tokens while the admin workspace retains its separate theme. Contact links only to the saved LinkedIn and GitHub profiles,
without an email link or contact form.
All public pages and published articles are included in the sitemap.
The shared footer uses the same editorial wordmark, muted typography, and fine
dividers, with page navigation and a back-to-top link. Its responsive layout
preserves the chatbot launcher, docking animation, and keyboard controls.
The chat launcher and assistant panel share the public light/dark tokens,
compact rectangular controls, editorial typography, and thin dividers.
Messages, model labels, errors, and the empty state use the same palette;
the question field keeps 16px text on mobile.

Experience uses a compact, newest-role-first career timeline with company,
location, role titles, and year ranges rather than long responsibility text.
Skills are grouped by their saved categories in border-separated rows with
small icons and tool names, without individual cards or capability badges.
Skills APIs and admin editors use only name, icon, and category. Experience uses
company, location, and positions with role, dates, and current-position status.
Descriptions, responsibilities, capabilities, and proficiency are retired from
these contracts; reads omit legacy fields and writes accept the compact shape.
No database migration runs automatically. Legacy stored fields are left in
place on reads; saving an experience replaces its positions with the compact
records, so export legacy descriptions before editing if they must be retained.
Certifications use editorial credential rows with issuer/date information and
direct verification links. Public writing uses image-led, border-separated
article previews rather than the legacy dashboard cards; the writing index
features its first published article. Article pages share the same typography,
chips, and preview component, with a reading-width body and related writing
below the article. Loading placeholders follow these layouts. These public
variants retain the admin editing/deletion actions.

## Admin workspace

The authenticated `/admin` pages use HeroUI v3 with a neutral workspace design
inspired by `personal-audit-frontend`: a compact full-width header, a dark navy
collapsible navigation rail, blue-gray page surfaces, structured white panels,
and consistent rounded-rectangle controls. Navigation separates content,
configuration, and planned sections. Mobile uses a fixed bottom navigation bar with a "More" menu for
profile, certifications, and chatbot settings. Compact content editors use accessible scrollable
dialogs, presented as bottom sheets on small screens.
The dashboard displays live content counts, an article library, published/draft
totals and publishing progress derived from saved articles, and links to each editor;
unimplemented sections are labelled "Soon" instead of linking
to missing pages. Dialogs close with the close button, Cancel, or Escape
(not by clicking the backdrop).

Admin buttons follow the reference project's HeroUI theme: blue primary buttons
for Add/Save/Submit, bordered surface-colored secondary buttons for
Edit/Cancel/Retry and supporting actions, subtle ghost navigation controls, and
distinct danger actions for deletion. Button links share the same tokens,
8px corners, hover/pressed states, and 36/40/44px size scale; mobile actions
retain 44px touch targets. Legacy non-destructive `outline` props map to
secondary buttons.

The header's "Log out" action is available on desktop and mobile (icon-only on
small screens). It posts to `/api/auth/logout`, expires both HTTP-only token
cookies, cancels and clears cached queries, and replaces the current route with
`/login`, refreshing the router cache. Failed requests keep the admin page open
and display a retryable error instead of pretending logout succeeded.

Admin-only HeroUI adapters live in `src/components/admin/ui/AdminUI.tsx` and
the theme is imported only by the admin root layout through
`src/app/styles/admin.css`. Public pages and login do not import the admin theme.
HeroUI v3 needs no provider or Tailwind plugin.

All admin forms, including sign-in, use HeroUI inputs, labels, validation
messages, and buttons. Selects use keyboard-accessible HeroUI listboxes;
skill/current-position checkboxes and the chat-visibility switch use controlled
values so React Hook Form and saved payloads stay in sync. The editor uses
HeroUI toolbar controls, tooltips, and an image-options popover around TipTap.
The native file picker remains underneath the HeroUI upload card.

Admin forms use a light slate-and-blue palette, consistent field padding, and
integrated image-upload cards. Profile pictures, favicons, skill icons, blog
covers, and editor images show saved or locally selected previews alongside
the upload action and filename. Profile and skill images upload on Save;
blog cover and editor images upload immediately, with pending/error feedback.
Replacing an image keeps the existing upload and save endpoints. Blog covers
can also be removed from their upload card.

Blog creation opens a dedicated writing studio at `/admin/blogs/new`, not a
modal; existing articles open at `/admin/blogs/[id]/edit`. The studio pairs a
large headline and rich-text canvas with a settings sidebar for draft/published
status, category, author, editable auto-generated slug, and optional skills.
Live word/read-time counts, a three-step story checklist, and switchable writing
prompts make the workspace more guided without changing saved article content.
Cover and inline uploads retain their preview and error handling. Save Draft,
Publish Blog, and Update Blog use the existing APIs and return to the article
library only after success. Unsaved changes warn before reload or link-based
navigation; leaving is blocked while a save or upload is pending.

## Login

The login screen follows the public editorial design: the shared wordmark,
neutral backgrounds, blue accents, thin dividers, and a responsive sign-in panel.
It shares the public theme toggle and restores the saved light/dark preference.
Its HeroUI controls reuse the editorial palette without importing the admin theme.
Inputs have associated labels, password-manager autocomplete, 16px text, and
inline validation. Submission keeps the existing authentication endpoint and
dashboard destination, disables duplicate requests while pending, and announces
server/network errors without clearing entered values.

## Theme preference

The public header and login light/dark toggles save the selection to localStorage under
`theme` and restores it when the header mounts, including after reloads. Only
`light` and `dark` are accepted; missing or invalid values leave the existing
theme unchanged (light by default). If browser storage is unavailable, the
toggle still works for the current page and a console warning reports that
the preference could not be loaded or saved.

## Profile links

The homepage introduction displays icon-only GitHub and LinkedIn links using the
saved profile URLs. Both open in a new tab, have accessible names and tooltips,
and use the existing round-button styling in light and dark themes.

## Public loading states

Public page navigation uses a full-screen loader that fades in while the
Next.js link navigation or route-loading boundary is pending and fades out
when content is ready, including the wait before a server response arrives.
Each fade takes 500ms with a soft ease-out curve. Once shown, the loader stays
for at least 600ms so fast responses do not reverse an unfinished entrance;
longer loads exit as soon as content is ready. This hold does not delay fetching
or rendering the destination, and is skipped for reduced motion.
It follows the current light/dark theme, announces loading to screen readers,
and uses the editorial `vr.` wordmark with a thin animated accent rail instead
of a generic spinner. Reduced motion keeps a static rail and disables animation.
Links and browser history retain
their normal behavior; already-loaded routes and same-page anchor jumps do not
introduce an artificial loading delay. Admin loading screens are unchanged.
Same-page section links (including Home) never activate the page loader.
They scroll smoothly with an offset for the fixed header; reduced motion uses
instant scrolling. Links to sections on a different page retain the page loader.

Experience, Recent Blogs, the `/blogs` listing, and blog detail
(including Similar Blogs) use shimmer placeholders while their data loads,
matching the existing Basic Info, Skills, and Certifications pattern.
New skeletons preserve section styling, expose labelled loading statuses,
hide decorative placeholders from assistive technology, and disable pulsing
when reduced motion is requested. They are replaced by content or an error
when loading finishes. Admin loading screens are unchanged.
Public routes now seed these queries on the server: the homepage, listing, and
published blog articles render their content without waiting for JavaScript.
The existing shimmers remain available when components are used without preload
data. The five-minute React Query freshness window avoids immediately fetching
the same content again after hydration; ordinary client refreshes still work.
Server database/validation failures propagate rather than becoming empty content.
Metadata and layout share a request-memoized profile database read. Public profile,
homepage sections, and published blog reads also use a 60-second tagged data cache.
Admin saves/deletes invalidate the affected tags immediately, including blog
unpublishing and skill names populated into articles. The next request blocks for
fresh data rather than returning stale content after an admin change.
Direct MongoDB changes rely on time-based revalidation and may briefly serve
previous data while refreshing. Dates are validated again after cache deserialization.
Public HTML and React Server Component payloads use 60-second incremental static
regeneration, including blog pages generated on their first request. The sitemap
shares the published-blog data cache and its invalidation tag. Publishing,
unpublishing, deletion, and profile edits invalidate dependent page caches.
The existing `unstable_cache` API is retained for compatibility; migrating to its
recommended replacement, `use cache`, requires enabling Cache Components across
the app.

Public `GET /api/blogs` (including `X-Recent`) and `GET /api/blogs/[slug]`
reuse those tagged reads and return only published posts. HTTP responses require
revalidation rather than a separate CDN stale-while-revalidate window, so they
cannot outlive tag invalidation. `Vary: X-Recent` separates listing variants.
Admin readers use authenticated `GET /api/blogs?scope=admin`, a separate React
Query key, and `private, no-store` responses to keep drafts out of public caches.
Missing-article and error API responses use `no-store`. Already-open tabs retain the
existing five-minute client freshness window; invalidation affects subsequent
server reads, not content already displayed in another browser.

Next.js caches optimized images for at least 24 hours (or longer if the source
requires it), negotiates AVIF/WebP, and serves responsive portrait sizes. Uploaded
images have unique URLs; replace an image with a new upload rather than overwriting
its URL, since image caches cannot be tag-invalidated. Inline article images use
their source host's cache policy. Do not add a separate HTML/API CDN cache without
wiring its purge behavior to publishing, deletion, and unpublishing. Multi-instance
self-hosting requires a shared Next.js cache handler and coordinated invalidation.

## SEO audit improvements

The homepage H1 identifies the profile owner;
the About page holds the detailed professional profile.
Skill names and role labels are styled text rather than unnecessary public headings.
Repeated experience descriptions appear once with their associated companies and
roles; admin views retain each saved description for editing.
Recent Blogs uses "Read Article"; screen-reader text identifies the linked
article. Credential links similarly identify their certification.
Published articles offer lightweight LinkedIn, X, and WhatsApp
sharing links without third-party plugins. Metadata declares the existing
180px Apple touch icon, and Next.js disables the `X-Powered-By` response header.
Hosting/network response time and genuine external backlinks require measurement
and work outside the application; code changes cannot guarantee audit scores.

## Crawler rules

[`src/app/robots.ts`](./src/app/robots.ts) serves `/robots.txt` using Next.js
metadata routing. All crawlers may access public pages, including blogs;
`/api` paths are disallowed. Admin and login URLs are deliberately not blocked
in robots.txt, so crawlers can read their `noindex, nofollow` metadata and
`X-Robots-Tag` response headers. Blocking crawling would prevent search engines
from seeing those indexing exclusions. Admin authentication is unchanged.
These rules are advisory, not access control or guaranteed removal from search
results. Login and admin metadata additionally use `noindex, nofollow`.
About and Contact declare their own sharing titles, descriptions, and URLs.

[`src/app/sitemap.ts`](./src/app/sitemap.ts) serves `/sitemap.xml`, containing
the homepage, About, Contact, blog listing, and all currently published blogs, never drafts, admin, login,
or API routes. Blog modification dates use saved `updatedAt`, falling back
to `createdAt`; missing dates are omitted, not replaced with the request time.
Canonical, schema, social-sharing, and crawler URLs share the deployment origin
`https://www.vijayrameshkumar.dev` from [`site-url.ts`](./src/libs/site-url.ts),
not an older website URL saved in Basic Info. Robots advertises that sitemap
without needing the database. Publishing, unpublishing, and deleting blogs update
the sitemap on the next request without a rebuild; blog database/validation failures
are surfaced rather than producing a misleading partial sitemap.

## Schema.org structured data

Each public content component renders its own JSON-LD script through
[`StructuredData`](./src/components/site/structured-data/StructuredData.tsx);
there is no page-level schema aggregator or separate database query for schema.
Basic Info describes the person, website, and profile page. Skills, Experience,
and Certifications emit separate scripts linked to the same person ID.
Their section URLs point to the matching anchors on About.
Recent Blogs describes exactly the visible published cards with a Blog and
ordered ItemList; the full listing also includes CollectionPage and breadcrumbs.
Blog Detail emits BlogPosting and breadcrumbs inside the loaded article.
Admin components, drafts, and missing posts do not receive article schema.
Saved authors, cover images, and available creation/modification dates are used
without inventing dates or assigning another author's post to the portfolio owner.

Schema URLs use `https://www.vijayrameshkumar.dev/`, the canonical portfolio domain,
rather than the older website URL that may still be saved in Basic Info.
Relative images resolve against that domain. Profile schema includes only the
name, bio, avatar, GitHub, and LinkedIn links, not private contact details.
Scripts reuse each component's existing loaded data, update alongside that
content, and are omitted during initial loading or when no content is available.
Public routes seed the existing component queries through React Query hydration,
so the component-level scripts, headings, and content are also present in server
HTML. Standalone components without seeded data still load on the client.
JSON-LD escapes `<` to prevent saved text from closing its script tag.
Validate deployed pages with the [Schema Markup Validator](https://validator.schema.org/)
or Google's [Rich Results Test](https://search.google.com/test/rich-results).
Schema markup does not guarantee a search rich result.

## Basic info API

The public site layout reads the Basic Info collection server-side to generate
its default page title/title template, description, author/creator,
Open Graph, and Twitter metadata. It uses `name`, `bio`, `website_url`,
and `avatar_url`; private contact fields are not included.
File-based app icons use the shared `vr.` wordmark from `src/app/icon.svg`,
with ICO, Apple touch, and manifest PNG variants. They apply across public,
login, and admin pages instead of using the legacy saved `favicon_url`.
The canonical deployment origin supplies the metadata base for relative images/icons. Public
routes remain dynamic so saved profile changes appear on the next request.
An unconfigured collection uses a generic "Portfolio" title and logs a warning;
database failures or invalid saved metadata are surfaced rather than hidden.
The layout does not assign a homepage canonical URL to every blog.
The default title is `<name> | Mastra AI & EDS Frontend Engineer` (53 characters
for Vijay Rameshkumar), shared by Open Graph and Twitter. Child pages retain the
`%s | <name>` title template.
The blog listing has its own title, canonical, and description derived from the
published count and categories. Each published blog has metadata generated from
its saved title, plain-text content preview (up to 160 characters), author,
cover image, skills/category, and real dates. Article titles use an absolute title
to avoid appending branding to an already long saved headline. Titles longer than
60 characters are shortened at a word boundary for SEO/social metadata; the full
saved headline remains unchanged in the article H1 and schema. Open Graph uses
the article type and Twitter uses a large-image card when a cover exists.
Missing/unpublished article routes return 404, not indexable placeholder pages.
Server blog reads are memoized per render so metadata and page content reuse data.
Portraits and article hero images load eagerly at high priority; blog-card images
use responsive sizes and descriptive alt text, and links identify their article.
Default HTML, Open Graph, and Twitter descriptions use the saved professional
Bio. The legacy **SEO Description** field remains accepted by the Basic Info
API and editor for compatibility, but no longer supplies public metadata.
Its existing 150-220 character validation remains unchanged.

`POST /api/basic-info` accepts a JSON body validated by
[`BasicInfoSchema`](./src/@types/BasicInfo.types.ts).
The `bio` remains limited to 1-150 characters.
The `about_me` must contain 100 to 300 words. Do not send `created_at`
or `updated_at`; Mongoose generates these timestamps.

Invalid fields return HTTP 422 with `success: false`,
`error: "Parameter validation failed"`, and a `validationErrors` array
containing each field name and validation message. Malformed JSON
returns HTTP 400 with `error: "Invalid request body"`.

## Certification dates

Certification issue and expiration dates use `Date` objects in the application
and Mongoose model. The admin form displays them as `YYYY-MM-DD` values and
converts submitted values to UTC dates, preserving the selected calendar day.
New certifications default both dates to today (UTC).

Certification reads and creates wait for MongoDB before querying, including
on cold starts. The shared connection helper waits for an in-flight connection
and reconnects instead of returning a stale disconnected client. The
certification request has a 15-second client timeout; errors stop the loading
shimmer and show **Retry certifications**. A successful empty collection shows
an explicit empty state, and failed background refreshes retain existing cards.

## Experience editor

The admin experience page supports adding and editing company details and
multiple positions, without responsibility tags or long descriptions.
Each experience keeps at least one position.
Position end dates are optional; marking a position as current clears its end
date. Date inputs use `YYYY-MM-DD` and are submitted as UTC dates.
Failed saves leave the form open with its values and an error message.

## Blog data

Blog creation uses `BlogsTypeSchema`: `title`, `slug`, `category`, and `content`
are required. Optional fields include skill IDs, status, author, cover image,
and timestamps. The API serializes timestamps as ISO strings; the listing schema
parses them into `Date` values while preserving omitted timestamps.
The listing API populates skills as `{ _id, name }`
objects, validated by `BlogListingSchema`.
The public `/blogs` page lists all published posts using the recent blog cards,
with no display limit. Drafts and posts without an explicit published status are
hidden publicly but remain available in admin. The page shows an empty state
when no published posts exist and reports loading failures.
Recent blog cards use the slug for their links and display content previews,
cover images, and skill names. `maxCount` limits the displayed published cards;
View More links to `/blogs` only when additional published posts exist.

The admin blog form supports creating and editing title, URL slug, category,
author, cover image upload, draft/published status, skill references, and rich-text
content. A slug is suggested from the title when the slug is empty. Image
uploads must finish before saving. Save failures keep the form and its content
open; successful creates, updates, and deletions refresh the listing.
Edit and Delete act on the selected blog ID; Delete removes it immediately.
Cover files upload through `/api/upload`; the returned persistent URL is saved
as `coverImage`. The form previews the uploaded or existing image. Editing
preserves the current cover unless a replacement upload succeeds or Remove
cover image is selected. Failed uploads block saving until retried or explicitly
discarded.

Blog writes require authentication: `POST /api/blogs` creates a blog, while
`PUT /api/blogs/[id]` updates it and `DELETE /api/blogs/[id]` deletes it.
`BlogWriteSchema` validates nonempty fields/content, URL-safe slugs, skill IDs,
and optional cover image URLs or root-relative paths. Identity and timestamps
cannot be overwritten by the form: the server generates creation/update
timestamps and preserves the original creation timestamp when editing.
Invalid input returns HTTP 400, unauthenticated writes return HTTP 401, and
missing update/delete targets return HTTP 404.

## Image uploads

`POST /api/upload` stores SVG, PNG, JPG, and WebP images in public Vercel Blob
storage. Blog covers, the rich text editor, profile images, and skill icons use
this endpoint.

For local development:

1. Create or open a public Blob store in your Vercel project's Storage settings.
2. Obtain a read/write token for that store and add it to the existing
   `.env.local` file as `BLOB_READ_WRITE_TOKEN=<your-token>`. Preserve the other
   environment variables.
3. Restart `npm run dev`, then retry the upload.

Keep the token server-side: never use a `NEXT_PUBLIC_` prefix, commit it, or
share it in chat. Environment files are already ignored by Git.

Vercel deployments can also use a valid `VERCEL_OIDC_TOKEN` together with
`BLOB_STORE_ID`. OIDC tokens expire; a copied token in `.env.local` is not a
permanent local credential. Refresh the OIDC credentials through your Vercel
setup, or use a store read/write token for local development.
If the SDK cannot find usable credentials, the endpoint returns HTTP 503 with
setup guidance. Failed uploads do not insert an image into the editor.

## Site footer

Public pages share a theme-aware footer with the current copyright year,
section navigation, and a floating bottom-right Chat with me button. The button
smoothly docks into its reserved footer slot when that slot is fully visible,
then floats again when scrolling away. The same button keeps keyboard focus
throughout; reduced-motion preferences disable the transition.
The portfolio chatbot opens as a fixed bottom-right
panel. The panel stays visible while scrolling, fits mobile viewports, and
scrolls messages independently. Close it with the close button or Escape.
User messages appear in right-aligned blue bubbles, and assistant responses
(including any requested blog titles) appear in left-aligned neutral bubbles.
Both bubble colors adapt to the selected light or dark theme.
The chatbot posts
`{ prompt, pathname }` to `/api/chat` and expects `{ success: true, text, blogs }`.
Retrieved published blogs appear only as clickable titles that open in a new
tab. Link data comes from matched blog records, not AI-generated links;
repeated chunks of the same blog produce one title. Deleted or unpublished
blogs are excluded.

On `/blogs/[slug]`, the current path is passed through a per-request Mastra
context. When asked about "this blog" or to summarize the current article, the
server retrieves its full content before calling the model. This fetches the
published article directly by its URL slug, including full readable content,
author, category, dates, and skills; it does not depend on vector indexing or
similarity thresholds. Other questions use the complete live portfolio facts,
even when asked on a blog page.
Missing or unpublished current articles return no blog details, and navigating
to another page updates the context on the next chat request.

Skill-only questions about the current article use a direct lookup of its
saved skill associations and return only those names, without model generation.
Missing skills are reported explicitly; they are never inferred from the URL,
title, category, or content. The retrieval tool also supports `detail: "skills"`
for equivalent questions routed by the agent, with a verbatim answer enforced
by the API. Blog links are opt-in (`includeBlogLinks: true`) for explicit blog
lists, recommendations, or link requests, not appended to factual answers.

Requests for the owner's complete skills list read all records from the skills
collection directly, independently of vector indexing and the four-match
semantic-search limit. The answer includes every saved, nonempty skill name
(deduplicated), with no model summarization or inferred additions. The tool
exposes the same exhaustive lookup with `currentBlog: false, detail: "skills"`;
current-blog skill requests remain scoped to that article.
Skill lookups are authorized by the original question, not a model-selected
`detail` flag or rewritten query. Certificate issue-date questions (including
"certficate") look up the named certification directly and return only its
saved issue date. Missing records or dates are reported without guessing;
these answers do not depend on embeddings or model generation.
Failed requests display an error and keep the question for retrying.
Unfiltered blog-list requests such as "show me the list of blogs" fetch every
published blog's title and slug directly from MongoDB, newest first. They do
not require Gemini, credential decryption, local embeddings, or existing
vector chunks. Drafts are excluded and links remain title-only.
Blog-count questions such as "how many total blogs written by vijay" use a
direct MongoDB count of published records, not vector matches or chunks.
Explicit Vijay questions match his saved author-name variants (Vijay,
Vijay Rameshkumar, and Vijay Ramesh Kumar), excluding other authors.
Counts work on any page without an LLM call and return only the count sentence,
without blog links. Filtered or compound questions retain normal retrieval.
Named-skill capability questions return only saved capabilities from the MongoDB
vector collection, without model generation, web search, or added technology
features. Unknown skills or missing capabilities return an explicit not-found
message. Historical skill text and structured capability metadata remain
readable. New skills ingestion indexes only names and categories; re-ingestion
replaces old skill chunks, so capabilities are no longer available from newly
indexed compact records.

### General question answering and verification

The API retrieves MongoDB evidence **before** model generation; it no longer
depends on the model deciding to call a tool or on an Ollama embedding server
being reachable inside Vercel. All saved Basic Info, skill names/categories,
certifications, experience role titles/dates, and published
blog metadata are supplied as structured facts. This preserves complete lists,
counts, comparisons, dates, and compound questions instead of selecting only
four vector chunks. Collection changes are visible without re-ingestion.

The current article is retrieved in full only for current-page questions.
For other article-content questions, deterministic lexical matching ranks
published-blog passages by title/category/body terms and supplies up to eight
1,600-character passages alongside the complete catalog. This does not require
embeddings, but unusual synonyms or questions needing passages outside that
selection may still need a more specific article reference. Drafts and deleted
articles are excluded. Saved blog skill associations, not mentions in prose,
remain authoritative for skills.

The model receives the evidence as reference data with tool calling disabled
for this generation. The shared retrieval tool uses the same pipeline when
invoked separately. Database failures return errors instead of a misleading
not-found answer; an empty database or unsupported fact must not authorize
answers from model knowledge. Questions partly supported by saved data should
answer the supported parts and identify what is missing. No system can promise
correct answers to every possible wording or facts that have never been saved.

Run the repeatable end-to-end checks against a running application:

```bash
node scripts/verify-chat.mjs http://localhost:3000
# After deployment:
node scripts/verify-chat.mjs https://www.vijayrameshkumar.dev
```

This opt-in check uses the configured provider (and consumes its tokens). It
compares answers with the application's saved records across profile/contact,
skills, jobs, certificates, blog lists/counts/current-page context, missing or
unpublished pages, unsupported facts, and prompt-injection controls. It exits
nonzero on any failure. The local automated retrieval/API regression tests use
isolated test data and do not call a real model.

### Chatbot settings

Open **Chatbot Settings** in the admin sidebar (`/admin/chat-settings`) to save
the active provider, model ID, temperature, output token limit, API key, and
site-wide chat-button visibility. Supported providers are Ollama, Google Gemini,
OpenAI, Anthropic, and Groq. Use a model that supports tool calling. Model IDs
must be available to your account/local Ollama installation. Provider errors
are surfaced rather than silently switching models. New Google configurations
suggest `gemini-3.8-flash`; Google no longer makes `gemini-2.5-flash` available
to new users. Existing saved model IDs are not silently replaced at runtime.
Unavailable-model, invalid-key/access, quota, and service-overload errors show
actionable messages in the chat window without exposing provider payloads or
credentials. Failed questions remain in the input for retrying.

Before saving a cloud API key, set the server-only environment variable
`CHAT_SETTINGS_ENCRYPTION_KEY` to a random 32-byte hexadecimal value (generate
with `openssl rand -hex 32`) and restart the server. Keep it outside source
control, backed up securely, and stable across deployments: changing it makes
existing saved keys unreadable. Keys are encrypted with AES-256-GCM in MongoDB;
authenticated settings responses expose only a saved-key indicator. Leaving
the key field blank keeps the key only for the same provider. Switching
providers requires a new key; saving Ollama removes the saved cloud key.
Only one provider configuration is retained at a time.

On Vercel, configure the encryption key in the **Production** environment and
redeploy; a local environment file is not deployed. Local and hosted servers
sharing saved credentials must use the same encryption key. Configuration
failures report stable `CHAT_ENCRYPTION_KEY_MISSING`,
`CHAT_ENCRYPTION_KEY_INVALID`, `CHAT_API_KEY_DECRYPTION_FAILED`, or
`CHAT_API_KEY_MISSING` codes without exposing keys. Chat server logs identify
the failing phase and error type/status without logging provider request
payloads.

Without saved settings, chat keeps the Ollama `llama3.2` default. Ollama generation
uses its OpenAI-compatible `/v1` API at server-only `OLLAMA_BASE_URL` (default
`http://localhost:11434`). Embeddings/ingestion keep their existing local Ollama
configuration; changing the chat provider does not change embedding models.
Public chat retrieval does not call that service: it reads live MongoDB facts
and published blog passages. Local Ollama is required only when running the
embedding ingestion scripts, not for general deployed questions.
Cloud generation sends retrieved portfolio context and the visitor's question
to the selected provider.

Visibility changes apply after **Save chat settings**. Public pages refresh
visibility every 30 seconds while open, on focus, or on reload. Hiding removes
both the floating/footer launcher and chat panel, and `/api/chat` rejects new
questions while disabled. Settings reads and writes require the existing admin
authentication; the public visibility endpoint returns only the visibility flag,
provider, and model ID. The chat window displays the configured LLM provider
and model as compact badges below the question input, using the same refresh interval. No API keys,
saved-key indicators, or private generation settings are exposed publicly.

## RAG ingestion

The full ingestion flow in `src/mastra/ingestion/index.ts` also runs
`seedBlogs`, `seedCertifications`, and `seedExperience`. These functions can
be called individually from a server-side ingestion script after configuring
the MongoDB environment. Ingestion uses local Ollama with `nomic-embed-text`.
Basic Info uses the same validated, upsert-before-cleanup embedding pipeline
as the other sources; missing records or embedding failures propagate instead
of being logged as if ingestion succeeded.

Only published blogs are indexed, including content, category, author, dates,
related skill names, and a public blog path. Certifications include issuer,
issue/expiration dates, credentials, and covered skills. Experience is indexed
per position with company, location, role, dates, and current-position status.
HTML content is converted to text before chunking.

Chunks retain their record context and are stored in the existing vector
collection under `blogs`, `certifications`, and `experience`. Stable IDs allow
reruns to update existing chunks; stale chunks (including unpublished or deleted
records) are removed after successful writes. An empty source clears only its
own chunks. Embedding failures leave existing vectors untouched and propagate
to the caller. Run ingestion again after editing source records; CRUD endpoints
do not automatically reindex content. Importing the full-ingestion entry point
currently starts the full ingestion automatically.

## Testing

Run the unit test suite with `npm test -- --run`.

Tests for components that use TanStack Query should use
`renderWithQueryClient` from [`src/tests/tan-query.ts`](./src/tests/tan-query.ts).
It creates an isolated query client for each render, disables retries, and
disables cache garbage-collection timers. Mock API requests with MSW using
schema-valid fixtures, and await loaded content with `findByRole` or
`findByText` rather than asserting synchronously while loading placeholders
are displayed.

Hook tests can pass the `wrapper` from `createTestQueryWrapper` to
Testing Library's `renderHook`; the helper also exposes the isolated
`queryClient` for cache assertions and cleanup.

Run `npm run test:coverage` for application and
[`Next.js configuration`](./next.config.ts) coverage.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
