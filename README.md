# Cinìa Pietrocola

A portfolio for Italian-Brazilian fashion stylist Cinìa Pietrocola. The homepage presents ten project chapters with three photographs each. The off-white opening pairs a two-line wordmark with five transparent figures drawn from the full project galleries. The full galleries contain 64 photographs and three short films. It runs as a static Vite site on GitHub Pages.

## First look

For the local delivery ZIP, extract it before opening any files. The private approval sheet opens directly in a browser at `editorial/contact-sheet.html`. It shows every gallery photograph and film by project. The filters show the 30 chapter photographs (**Chapter photographs**), the five source photographs for the hero (**Opening cutouts**), and the additions to the original gallery edit (**Additions only**). Open `editorial/hero-cutouts.jpg` for the five finished silhouettes in playback order. The same folder contains the style brief, three art directions, source ledgers, self-review and launch details.

## Run locally

1. Install Node.js 24 and open a terminal in the project folder containing `package.json`.
2. Install the pinned packages.

   ```sh
   npm ci
   ```

3. Start the local site and visit the **Local** URL printed by Vite. The portfolio is served under `/cinia-portfolio/`.

   ```sh
   npm run dev
   ```

4. To check the production version, stop the development server and run the following commands.

   ```sh
   npm run build
   npm run preview
   ```

## Create the GitHub repository and deploy

1. This portfolio uses [darlainedeme/cinia-portfolio](https://github.com/darlainedeme/cinia-portfolio). For a new installation, create an empty GitHub repository named `cinia-portfolio`.
2. For an initial push from an unversioned copy, open a terminal in the project folder and run these commands.

   ```sh
   git init -b main
   git add .
   git commit -m "Add Cinìa Pietrocola's portfolio"
   git remote add origin https://github.com/darlainedeme/cinia-portfolio.git
   git push -u origin main
   ```

   The ZIP includes a local `editorial/` approval folder. The supplied `.gitignore` keeps the review notes and exclusion ledgers out of a normal repository push. The Pages artifact contains only the built website.

3. Open **Settings → Pages** in the repository. Under **Build and deployment**, set **Source** to **GitHub Actions**. [GitHub’s publishing-source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
4. Under **Actions**, open **Publish portfolio to GitHub Pages**. If the first push ran before Pages was enabled, choose **Run workflow** on `main`. Each later push to `main` builds with `npm ci` and `npm run build` and deploys `dist/`. The completed deployment links to the published site. [GitHub’s Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
5. The published address is [darlainedeme.github.io/cinia-portfolio](https://darlainedeme.github.io/cinia-portfolio/). Local development, production builds and preview all default to `/cinia-portfolio/` in `vite.config.js`. Every project has its own static HTML entry point so direct links and refreshes work. [Vite’s GitHub Pages guide](https://vite.dev/guide/static-deploy#github-pages)

## Add a custom domain

1. Verify the domain through the GitHub account that owns the site. In this repository’s **Settings → Pages**, add the domain under **Custom domain**.
2. At the DNS provider, a subdomain such as `www` needs a CNAME pointing to `darlainedeme.github.io`. For an apex domain, use the current GitHub Pages DNS records in the linked guide. [GitHub’s custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
3. For a domain serving the site at its root, open **Settings → Secrets and variables → Actions → Variables**. Create the repository variable `SITE_BASE_PATH` with the value `/`. The setting is read in `vite.config.js` and passed through by `.github/workflows/deploy.yml`. A site deliberately served under a subdirectory can use a value such as `/portfolio/`.
4. Run the Pages workflow again. Once the DNS and certificate checks complete, enable **Enforce HTTPS** in Pages settings. Open a project from the index, refresh its URL and open the enquiry form on the new domain.

## Edit the portfolio

| Content | File |
| --- | --- |
| Name, email, Instagram, services, project order and descriptions | `src/data/site.js` |
| Full team and styling credits | `src/data/credits.json` |
| Image order, alt text, original dimensions and responsive variants | `src/data/images.json` |
| Cinìa’s About portrait and its alt text | `public/images/about/` and `src/data/site.js` |
| WebP and AVIF photographs | `public/images/` |
| Three muted film excerpts and posters | `public/film/` and `src/data/films.js` |
| Chapter selections, spread layouts and links from the five cutouts to their gallery photographs | `src/data/edit.js` |
| Transparent 480- and 960-pixel hero WebPs and the five-frame intro strip | `public/cover/cutouts/` and `public/cover/figure-sequence.webp` |
| Small inline photographic previews | `src/data/feed-hints.json` |
| Home, standalone Index and project page layouts | `scripts/home.mjs` and `scripts/render-pages.mjs` |
| Navigation, footer and shared markup | `scripts/layout.mjs` |
| Enquiry form, attachment previews and thank-you state | `scripts/enquiry.mjs` and `src/enquiry.js` |
| Typography, layout and responsive rules | `src/site.css` and `src/home.css` |

To change an opening look, use its gallery slug and frame number in `openingFrames`. Export the matching transparent WebPs on 480 × 600 and 960 × 1200 canvases, with the silhouette on the same baseline as the other frames. For the intro strip, place the 480 × 600 frames side by side in playback order, starting with the second look and ending with the first.

The generator writes the HTML at startup and on each build. After changing page templates or project data, restart the development server or run `npm run build`. Edit the templates for lasting copy and layout changes.

## Enquiries and motion

The form keeps entered details and references in the current page. Images and the first page of a PDF are previewed locally. Submission opens a thank-you state. **Open email draft** passes the entered text to the visitor’s email app. The visitor attaches their files there and chooses whether to send.

The homepage follows the projects in descending Instagram post date. Each chapter uses three photographs from one project, its publication or client and year, and a link labelled with the full gallery’s still-image count. Each selected photograph opens its own gallery frame. The separate **Index** in the navigation lives at `/work/` under the site base and supports hover and keyboard previews.

The opening flipbook plays once per tab session and can be skipped. The name and cities sit to the left of the figures on desktop and above them on phones. Five transparent cutouts share a baseline on the page. Each holds for 5.4 seconds, with a 640-millisecond dissolve and a keyboard-accessible pause button in the lower-right corner. Each figure opens its full original photograph in the gallery. The figures were isolated locally with rembg and IS-Net General Use. The project chapters use 3.5% side margins up to a 1,900-pixel content width. Photographs load on approach. Each title rises into place, followed by the images’ upward wipes. Lenis and GSAP ScrollTrigger drive gentle movement inside the desktop frames. Phones use native scrolling and stack the photographs beneath a sticky project heading. Clicking a photograph opens its matching gallery frame. The three films play on their individual project pages and include manual pause controls. With reduced motion enabled, the cover holds still, the photographs appear directly and visitors can play each film on demand.
