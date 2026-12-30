# HTML portfolio

A one page portfolio: HTML, Tailwind CSS (CDN), Lucide icons and plain JavaScript. All content comes from one file per user.

## Open

Double-click `index.html`. No server or install is needed (an internet connection is, for Tailwind, fonts and icons).

## Add a user

1. Copy `users/demo.js` to `users/yourname.js` (letters, numbers, `-`, `_`).
2. Put your images in `images/yourname/` and point the file at them (full `https://` URLs also work).
3. Open `index.html?user=yourname`: add `?user=yourname` to the end of the address in the browser.

To change which user loads by default, edit `DEFAULT_USER` in `js/app.js`.

## Host on GitHub Pages

1. Create a new repository on GitHub.
2. Upload the **contents** of this folder, so `index.html` is at the top level.
3. In the repository: Settings, Pages, Source "Deploy from a branch", branch `main`, folder `/ (root)`.

## Editing your content

The design follows the Django app (same styles and interactions).

| Key | Controls |
|-----|----------|
| `seo` | Browser tab title and description |
| `theme` | `primary` and `secondary` gradient colours (`#rrggbb`), `mode`: `dark` (default), `light` or `system` |
| `name` | Your name in the navbar, hero and footer |
| `labels` | Small interface words |
| `hero` | Status badge, greeting, typed `roles`, tagline, photo, two buttons |
| `socials` | Social buttons (`icon` is a [Lucide](https://lucide.dev/icons) name) |
| `about` | Photo, heading and text |
| `projects` | `items`: title, description, image, tags, live, github |
| `contact` | Heading, email, phone, location, form labels |
| `footer` | Footer text |

To hide a section, delete its key or add `"show": false`. Leave out a project's `live` or `github` to hide that link.
## SEO

The title, description, share tags and structured data for the default person are written in `index.html`.
If you change the name or roles, update them there too. After publishing, fill in the three commented lines
(`canonical`, `og:url`, `og:image`) with your real address, then add the site in Google Search Console.

## Good to know

- Every file in `users/` is public once hosted. Only put in what visitors may see.
- The Tailwind browser CDN is meant for development. For a busy production site, build the CSS with the Tailwind CLI.
