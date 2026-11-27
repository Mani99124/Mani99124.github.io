# Creative Hacks website

A one-page static site: `index.html`, `styles.css`, `script.js` and the `assets/` folder. It needs no build step and no server code.

## Preview on your computer
Double-clicking `index.html` works, but some browsers block the video when a page is opened from a file. To run it through a local server, open PowerShell in this folder and run:

```
python -m http.server 8765
```

Then open http://localhost:8765

## Put it online (free options)
- **Netlify Drop**: go to app.netlify.com/drop and drag this whole `website` folder onto the page.
- **GitHub Pages**: push the folder to a repository, then go to Settings → Pages → Deploy from branch.
- **Hostinger / cPanel hosting**: upload the contents of this folder into `public_html`.

## After it's live
- In `index.html`, change `og:image` to the full URL (e.g. `https://yourdomain.com/assets/og-image.png`) so link previews on WhatsApp, Instagram and Facebook show the image.
- To change a phone number, search `index.html` for `6309297589` / `7382150795`. The number appears in both the `tel:` links and the visible text.

## Files
| File | What it is |
|---|---|
| `assets/creative-hacks-ad.mp4` | 720p web copy of the motion ad, about 2.6 MB |
| `assets/ad-poster.jpg` | Still frame shown before the video loads |
| `assets/og-image.png` | 1200×630 image for social link previews |
| `assets/favicon.svg` | Browser-tab icon (the CH mark) |
