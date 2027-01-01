# OuterShell Chicago website

A plain HTML/CSS/JavaScript website. There's no build step and nothing to install: GitHub Pages can publish this folder exactly as it is.

## What's in here

| File | What it is |
|---|---|
| `index.html` | Home: skyline video, territory map, product lines, Lunch & Learn banner |
| `carlisle-syntec.html` | Carlisle SynTec: 3D roof explorer, products, resources |
| `wausau-tile.html` | Wausau Tile: product categories |
| `drexel-metals.html` | Drexel Metals: product categories |
| `anchor-products.html` | Anchor Products: product categories and videos (played from Anchor's own YouTube channel) |
| `services.html` | Services for architects, contractors and owners |
| `team.html` | The Team: headshots, titles, phone, email, LinkedIn |
| `contact.html` | Contact form (opens an email to Chris) + Request a Lunch & Learn |
| `404.html` | Page shown for broken links |
| `css/styles.css` | All styling (colors, fonts, layout, phone layout) |
| `js/main.js` | Phone menu, header, call button, fade-ins, contact form |
| `js/map.js` | Territory map and its product line switch (the county lists are at the top of this file) |
| `js/roof.js` | Carlisle roof explorer (the types and descriptions are in `carlisle-syntec.html`, under `roofTypes`) |
| `assets/` | Logo, icons, headshots, Wausau logo, skyline video |

## Publish on GitHub Pages

1. **Create a repository** on github.com (the **+** button at top right, then **New repository**).
   - Give it a neutral name if you want to keep the surprise, e.g. `website`.
   - Free GitHub Pages needs the repository to be **Public**. Anyone who finds it can see the files, but nobody gets notified.
2. **Upload the files.** On the new repository's page, click **uploading an existing file**. Drag in everything *inside* this folder (the `.html` files plus the `css`, `js` and `assets` folders), not the folder itself. Click **Commit changes**.
   - The largest file (the 1080p video) is about 19 MB, under GitHub's 25 MB upload limit.
3. **Turn on Pages.** Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute or two, the site is live at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`. The link also appears on the Pages settings screen.

To use a custom domain later (like `outershell-chicago.com`), enter it under **Settings → Pages → Custom domain** and follow GitHub's DNS instructions.

## Before the big reveal (launch checklist)

- [ ] **Let search engines in.** Each `.html` file has a `<meta name="robots" content="noindex, nofollow">` line near the top so Google doesn't list the site while it's a surprise. Delete that line from every page except `404.html` at launch.
- [ ] **Web address for search engines.** If the site moves to its own domain, replace `https://srsagehorn.github.io/topsecret/` everywhere in the `.html` files, `sitemap.xml` and `robots.txt`. Then add the site to Google Search Console and submit `sitemap.xml`.
- [ ] **Real phone numbers.** `312-000-0000` is a placeholder in `team.html`, `contact.html`, and the phone menu / call button on every page. Search for `312-000-0000` **and** `+13120000000` (used in the tap-to-call links).
- [ ] **Confirm the email addresses.** `chris.demro@`, `mitch.koralewski@` and `sarah.murray@outershellchicago.com` are used in `team.html`. The request buttons on the home, Services and Contact pages all go to Chris.
- [ ] **Contact form.** It opens an email to Chris in the visitor's own email app, already filled in; they press send. To have the site deliver messages by itself instead, sign up for a form service such as [Formspree](https://formspree.io) and see the comment above the form in `contact.html`.
- [ ] **Manufacturer images.** The Carlisle, Wausau Tile and Drexel Metals product photos, and the Carlisle logo, load directly from those companies' websites. Confirm with them that OuterShell can use them (reps usually can). The Anchor Products logo and photos are saved in `assets/img` and came from Carlisle's site and Anchor's press photos on rooferscoffeeshop.com; get Anchor's OK to use them too. If the others ever rename those files, the images will break, so saving copies into `assets/img` is more reliable.

## How the Lunch & Learn button works

The button on the Contact page is a `mailto:` link. It opens the visitor's own email app with a request to `chris.demro@outershellchicago.com` already drafted. Nothing is sent until the visitor presses Send. To change the drafted text, edit that link in `contact.html` (the text is URL-encoded, e.g. `%20` is a space).

## Credits

- Skyline video: Pexels (free to use, no attribution required).
- Fonts: Oswald and Source Sans 3 from Google Fonts.
- Map data: US Census county boundaries via the `us-atlas` package, drawn with D3.

Distributor pins on the home page map (names, addresses, phone numbers, pin nudges) are in the `DISTRIBUTORS` list at the top of `js/map.js`; their logos are in `assets/img/distributors/`.

Product page title videos: Carlisle and Drexel stream from the manufacturers' Vidyard accounts (ids in each page's `.ph-video` tag; `data-clips` lists the seconds to play, `data-speed` slows it down, `data-slow` and `data-slow-speed` slow certain stretches more). Wausau plays five free Pexels clips one after another (`data-reel` lists them; `-540` files on computers, `-320` on phones): plaza 35272211, rooftop-patio 10238077, paved-square 5467033, rooftop-terrace 14928102, brick-plaza 40635960 (pexels.com/video/ plus the number). `still-*.jpg` is each video's first frame, shown while the video loads; the Carlisle and Drexel ones are frames from the manufacturers' videos.
