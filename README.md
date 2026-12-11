# OuterShell Chicago website

A plain HTML/CSS/JavaScript website. There's no build step and nothing to install: GitHub Pages can publish this folder exactly as it is.

## What's in here

| File | What it is |
|---|---|
| `index.html` | Home: skyline video, territory map, product lines, Lunch & Learn banner |
| `carlisle-syntec.html` | Carlisle SynTec: 3D roof explorer, products, services, resources |
| `wausau-tile.html` | Wausau Tile: product categories |
| `drexel-metals.html` | Drexel Metals: product categories |
| `team.html` | The Team: headshots, titles, phone, email, LinkedIn |
| `contact.html` | Contact form (not connected yet) + Request a Lunch & Learn |
| `404.html` | Page shown for broken links |
| `css/styles.css` | All styling (colors, fonts, layout, phone layout) |
| `js/main.js` | Phone menu, header, call button, fade-ins, contact form |
| `js/map.js` | Territory map (the county list is at the top of this file) |
| `js/roof.js` | Carlisle roof explorer (product names and descriptions) |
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

- [ ] **Let search engines in.** Each `.html` file has a `<meta name="robots" content="noindex, nofollow">` line near the top so Google doesn't list the site while it's a surprise. Delete that line from all six files at launch.
- [ ] **Real phone numbers.** `312-000-0000` is a placeholder in `team.html`, `contact.html`, and the phone menu / call button on every page. Search for `312-000-0000` **and** `+13120000000` (used in the tap-to-call links).
- [ ] **Confirm the email addresses.** `info@`, `cdemro@`, `mkoralewski@` and `smurray@outershell-chicago.com` are used in `team.html` and `contact.html`.
- [ ] **Connect the contact form.** Right now it shows "Thanks, we'll be in touch" and **sends nothing**. To make it deliver email, sign up for a form service such as [Formspree](https://formspree.io), then follow the comment above the form in `contact.html`.
- [ ] **Manufacturer images.** The Carlisle, Wausau Tile and Drexel Metals product photos, and the Carlisle logo, load directly from those companies' websites. Confirm with them that OuterShell can use them (reps usually can). If they ever rename those files, the images will break, so saving copies into `assets/img` is more reliable.

## How the Lunch & Learn button works

The button on the Contact page is a `mailto:` link. It opens the visitor's own email app with a request to `info@outershell-chicago.com` already drafted. Nothing is sent until the visitor presses Send. To change the drafted text, edit that link in `contact.html` (the text is URL-encoded, e.g. `%20` is a space).

## Credits

- Skyline video: Pexels (free to use, no attribution required).
- Fonts: Oswald and Source Sans 3 from Google Fonts.
- Map data: US Census county boundaries via the `us-atlas` package, drawn with D3.
