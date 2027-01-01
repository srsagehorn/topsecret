# OuterShell Chicago website

A plain HTML/CSS/JavaScript website. There's no build step and nothing to install. The live site is https://outershellchicago.com.

## What's in here

| File | What it is |
|---|---|
| `index.html` | Home: skyline video, territory map, product lines, Lunch & Learn banner |
| `carlisle-syntec.html` | Carlisle SynTec: 3D roof explorer, products, resources |
| `wausau-tile.html` | Wausau Tile: product categories |
| `drexel-metals.html` | Drexel Metals: product categories |
| `anchor-products.html` | Anchor Products: product categories and videos (played from Anchor's own YouTube channel) |
| `services.html` | Services for architects, owners and contractors, plus the pull test and sample request buttons |
| `team.html` | The Team: headshots, titles, phone, email, LinkedIn |
| `contact.html` | Contact form (opens an email to Chris) + Request a Lunch & Learn |
| `404.html` | Page shown for broken links |
| `css/styles.css` | All styling (colors, fonts, layout, phone layout) |
| `js/main.js` | Phone menu, header, call button, fade-ins, contact form |
| `js/map.js` | Territory map and its product line switch (the county lists are at the top of this file) |
| `js/roof.js` | Carlisle roof explorer (the types and descriptions are in `carlisle-syntec.html`, under `roofTypes`) |
| `js/roof-data.js` | Carlisle products used by the roof explorer |
| `js/services.js` | Services page tabs and drawing labels |
| `assets/` | Logos, icons, headshots, photos and videos |
| `sitemap.xml`, `robots.txt` | For search engines |
| `.assetsignore` | Files Cloudflare keeps off the public site (this README, for one) |

## How it's published

Cloudflare hosts the site (the `topsecret1` project under **Workers & Pages**) and is connected to this repository.

1. Commit the changes and push them to the `master` branch.
2. Cloudflare publishes them to outershellchicago.com in a minute or two. There's no preview step.
3. To check an update or go back to an earlier one, open **Workers & Pages → topsecret1 → Deployments**.

- Keep every file under 25 MB, Cloudflare's limit. The largest now is the 1080p skyline video, about 19 MB.
- `www.outershellchicago.com` forwards to `outershellchicago.com` through a redirect rule in Cloudflare.
- The domain is registered at GoDaddy, and its DNS is in Cloudflare. The MX, TXT, `autodiscover`, `email`, `sip` and `lyncdiscover` records run the team's Microsoft email: leave them alone, with the proxy off.

## Launch checklist

- [ ] **Let search engines in.** Each `.html` file has a `<meta name="robots" content="noindex, nofollow">` line near the top, which keeps it out of Google. Delete that line from every page except `404.html`, then add the site to Google Search Console and submit `sitemap.xml`.
- [ ] **Test the email addresses.** `chris.demro@`, `mitch.koralewski@` and `sarah.murray@outershellchicago.com` are on the Team page. Every request button and the contact form go to Chris.
- [ ] **Manufacturer images.** The Carlisle, Wausau Tile and Drexel Metals product photos, and the Carlisle logo, load directly from those companies' websites. Confirm with them that OuterShell can use them (reps usually can). The Anchor Products logo and photos are saved in `assets/img` and came from Carlisle's site and Anchor's press photos on rooferscoffeeshop.com; get Anchor's OK to use them too. If the others ever rename those files, the images will break, so saving copies into `assets/img` is more reliable.

## How the email buttons work

The Lunch & Learn buttons (home and Contact pages) and the pull test and sample buttons (Services page) are `mailto:` links. Each opens the visitor's own email app with a message to Chris already drafted, and nothing is sent until the visitor presses Send. To change the wording, edit the link in the page (the text is URL-encoded, e.g. `%20` is a space).

The contact form works the same way: it puts what the visitor typed into an email to Chris. To have the site deliver messages by itself instead, use a form service such as [Formspree](https://formspree.io) and replace the form block in `js/main.js`.

## Credits

- Skyline video: Pexels (free to use, no attribution required).
- Fonts: Oswald and Source Sans 3 from Google Fonts.
- Map data: US Census county boundaries via the `us-atlas` package, drawn with D3.

Distributor pins on the home page map (names, addresses, phone numbers, pin nudges) are in the `DISTRIBUTORS` list at the top of `js/map.js`; their logos are in `assets/img/distributors/`.

Product page title videos: Carlisle and Drexel stream from the manufacturers' Vidyard accounts (ids in each page's `.ph-video` tag; `data-clips` lists the seconds to play, `data-speed` slows it down, `data-slow` and `data-slow-speed` slow certain stretches more). Wausau plays five free Pexels clips one after another (`data-reel` lists them; `-540` files on computers, `-320` on phones): plaza 35272211, rooftop-patio 10238077, paved-square 5467033, rooftop-terrace 14928102, brick-plaza 40635960 (pexels.com/video/ plus the number). `still-*.jpg` is each video's first frame, shown while the video loads; the Carlisle and Drexel ones are frames from the manufacturers' videos.
