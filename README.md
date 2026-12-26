# Phoenix Charter LLC | Website

All 18 pages are built and linked: Home, About Us, six service pages, Our Fleet, Locations, Blog with six articles, and Contact Us. Open `index.html` to start.

## Launch checklist

1. Add the logo, phone, email, office address and social links (see Content to confirm).
2. Set `quoteUrl`, `contactEndpoint`, `newsletterEndpoint` and `siteUrl` in `assets/js/main.js`.
3. Confirm which coach types the company runs and remove any others (see Our Fleet).
4. Get client approval for the text, then add real reviews, team members, credentials and photos.
5. Replace `www.YOUR-DOMAIN.com` with the real domain in every page head and in the two files inside `launch/`. Then remove the `AT LAUNCH` comment marks around the canonical and `og:url` tags, and turn `og:image` and the breadcrumb `item` links into full web addresses.
6. Move `launch/sitemap.xml` and `launch/robots.txt` to the website root and submit the sitemap in Google Search Console.
7. Do not go live with placeholder text showing. Fill in each slot or set `showSlots: false`.

## Search and trust (SEO and E-E-A-T)

- Every page has one H1, headings in order, its own title (up to 60 characters) and description (up to 160), image alt text, internal links and structured data.
- Service pages, Our Fleet and the articles list their sources. If you change a fact, change the source too.
- Articles are signed by Phoenix Charter and link to About Us. Naming a real person with experience in the field as author or reviewer would be stronger. Do not invent one.
- Placeholder slots carry `data-nosnippet`, so Google does not quote them. Remove it together with `data-slot` once a slot holds real details.
- Add a Privacy Policy page before launch, because the contact and newsletter forms collect personal details. The company or its lawyer should supply the text.
- What builds trust fastest is still missing and must come from the client: phone, address, USDOT number, insurance, real reviews, real photos and team names.
- FAQPage structured data is kept because it does no harm, but Google no longer shows FAQ rich results.

## Files

Bootstrap 5.3.x, HTML5, CSS3, vanilla JavaScript. No jQuery and no build step.

    index.html                 homepage, one commented block per section
    about.html                 About Us page, same header, footer and components
    fleet.html                 Our Fleet page: 360-degree coach, coach finder, eight coach types, size table,
                               cabin plans, amenities, safety, coach by trip, FAQs
    contact.html               Contact Us page: message form, contact details, map, reviews, FAQs
    locations.html             Locations page: city map, seven city cards, route picker, location FAQs
    military-defense-transportation.html
    data-center-staff-transportation.html
    school-college-transportation.html
    mining-construction-workforce-transportation.html
    group-tours-private-transportation.html
    corporate-travel-transportation.html
                               Service pages. All six share one layout: hero, overview, trip types, planning,
                               benefits, other services, FAQs, quote panel. There is no Services landing page:
                               the Services menu label only opens the dropdown.
    blog.html                  Blog page: featured article, topic filter, search, article cards, services
    blog-data-center-worker-shuttles.html
    blog-data-center-staff-transport-guide.html
    blog-field-trip-bus-safety-checklist.html
    blog-richmond-to-raleigh-group-day-trip.html
    blog-charter-bus-vs-cars-team-travel-cost.html
    blog-military-base-group-travel-guide.html
                               Articles. All six share one layout: hero, key points, contents list, article,
                               share buttons, sources, more articles, FAQs, quote panel.
    launch/                    sitemap.xml and robots.txt templates for the final domain
    assets/css/pages.css       styles for inner pages (loads last, not needed on the homepage)
    assets/css/style.css       design tokens and section styles (all classes start with phx-)
    assets/css/experience.css  film hero, motion system and upgraded sections (loads after style.css)
    assets/js/main.js          settings, forms, reveals, video lightbox
    assets/js/experience.js    animated scenes, sliders, 360-degree viewer (loads after main.js)
    assets/js/blog.js          blog filter, search, contents list and share buttons (blog pages only)
    assets/js/fleet.js         coach finder and cabin plans (Our Fleet only)
    assets/video/              hero loop (large and small) and the short film behind the play button
    assets/img/turn/           36 frames for the 360-degree coach viewer
    assets/vendor/             Bootstrap CSS and JS bundle
    assets/fonts/              Exo 2 variable font (SIL Open Font License)
    assets/img/                WebP images, original artwork made for this project

## Going live

Open `assets/js/main.js` and fill in the PHX settings at the top.

| Setting | Effect once filled in |
|---|---|
| `quoteUrl` | Every Request a Quote button redirects to this booking URL |
| `videoUrl` | Video behind the hero play button. Ships with a short silent film; replace with real footage any time |
| `contactEndpoint` | The Contact Us form posts here |
| `mapUrl` | Google Maps embed URL. Replaces the drawn route map on the Contact page |
| `newsletterEndpoint` | The newsletter form posts here |
| `siteUrl` | Live website address. Turns on the Copy Link, Facebook and LinkedIn buttons on articles |
| `showSlots` | `false` hides every credential, partner and review slot that is still a placeholder |
| `reviewAutoplay` | Time between reviews in milliseconds, 0 turns it off |

Quote form entries are not passed to the booking URL, because the parameters it accepts are not known yet.

## Content to confirm

Search `index.html` for `TO CONFIRM`, `TBC` and `LOGO`.

- Logo: replace the text wordmark in the header and footer. The slot is 40px high.
- Email and phone in the top bar and on the Contact page, the office address, and the four social links.
- Testimonials: four review slots, each marked `REVIEW n`. Remove `data-slot` from a card once it holds a real review. Add stars only for verified ratings; the markup is in the comment.
- Credentials: operating authority, insurance and memberships. Remove `data-slot` from the block once filled in.
- About Us: vision, mission and value wording, plus four team members (name, job title, photo, profile links). `showSlots: false` hides the team section.
- Locations: seven cities supplied by the client. Road miles are rounded and measured from Richmond. City text, trip ideas and FAQ answers need client approval. The FAQ answers also appear in the JSON-LD in the head, so edit both.
- Service pages: copy, trip types and FAQ answers need client approval. On the military page, confirm the company's current Department of Defense carrier status. FAQ answers also appear in the JSON-LD in the head, so edit both.
- Data center staff transport: the service page, its guide and About Us say the company already provides this service to data centers in the U.S. That comes from the client. Keep proof on file, and add a named example only with that customer's permission. Search for `CLIENT CLAIM`.
- FAQs: Home, About Us, Contact Us, Locations and Our Fleet each have their own questions.
- Blog: article text needs client approval. Facts were checked in December 2026 and each article lists its sources. Review the dated ones every year: the commuter benefit limit, the IRS mileage rate, museum hours and base access rules. FAQ answers and dates also appear in the JSON-LD in the head.
- Service images are original illustrations. Swap any `assets/img/sv-*.webp` for approved photography at the same size.
- Partner logos: five slots, for genuine partners with permission.
- FAQs on payment, cancellation, amenities and small groups. The same answers appear in the FAQPage JSON-LD in the head, so edit both.

## Our Fleet

- The page shows eight types of charter coach used in the U.S. Sizes are typical published figures, not the company's own vehicle list. The client should confirm which types they run, then replace the typical figures with their own.
- To remove a type, delete its `<!-- COACH TYPE -->` block, its row in the size table, its entry in the `phx-coach-data` JSON (the coach finder adjusts by itself), its line in the ItemList JSON-LD, and its card on the homepage. If it is named in Coach by Trip or the FAQs, edit those too.
- Model names in the size table are examples only. Remove the last column if the client prefers.
- No prices are shown anywhere on the page.
- Coach images are original illustrations. Swap `assets/img/type-*.webp` for real photos with the same width and height.

## Motion and performance

- The hero shows a still image first. The film loads after the page, uses a smaller file on phones, and is skipped for visitors with data saver or reduced motion on.
- Every scene runs from one frame loop and stops while it is off screen.
- The 360-degree frames load only when the visitor gets near the fleet section.
- With `prefers-reduced-motion`, all animation is off and all content stays visible.

## WordPress notes

- Each `<!-- ===== SECTION ===== -->` block maps to one template part.
- Enqueue in this order: bootstrap.min.css, style.css, experience.css, then bootstrap.bundle.min.js, main.js, experience.js in the footer.
- Prefix image paths with `get_template_directory_uri()`. Fonts load relative to style.css.
- The inline `js` class script in the head must stay there. Reveal animations only hide content when it runs.
- Services, coaches, locations, articles and FAQs repeat one card each, so they suit custom post types or ACF repeaters.
- Load `pages.css` on every page except the homepage, `blog.js` on blog pages and `fleet.js` on Our Fleet.

## Adding a blog article

1. Copy an existing `blog-*.html` file and rename it.
2. Replace the title, description, JSON-LD, hero, article body, sources and FAQs. Keep the section order.
3. Give each `h2` in the article an `id` and list it in the contents list.
4. On `blog.html`, copy one card, set `data-post` to a topic key and add search words to `data-find`.

In WordPress, `blog.html` maps to the posts page and one article maps to the single post template. Topics map to categories.
