# piorek.co.za

The home page at https://piorek.co.za: a short note about GenoCode with Kaleidos, a live GenoCode kaleidoscope.

The page is plain HTML (`index.html`, `src/main.css`) with a picture of Kaleidos
(`public/kaleidos.webp`). The 3D code (`src/creature.js`, about 175 KB compressed) loads only when
the creature comes near the screen, then the live creature fades in over the picture. It's drawn
on the viewer's default background rather than Kaleidos's own.

## Develop

```
npm install
npm run dev
```

## Change the creature

`src/Kaleidos.genie` is a copy of Kaleidos from the GenoCode repo's `community` folder. After changing
it (or swapping in another creature in `src/main.js`), make a new picture: open
http://localhost:5173/?poster while `npm run dev` is running, which saves `public/poster.png`, and then

```
magick public/poster.png -resize 720x -quality 82 public/kaleidos.webp && rm public/poster.png
```

## Publish

Every push to `main` builds the site and publishes it with GitHub Pages
(`.github/workflows/pages.yml`). `public/CNAME` holds the domain.

## Link preview

`public/preview.jpg` (1200 × 630) is the card WhatsApp, LinkedIn and others show when the link is
shared, set by the `og:` tags in `index.html`. It's a big snapshot of Kaleidos (from `?poster`) with
the text added in ImageMagick. WhatsApp keeps a card for a while, so a changed card may take a day
or so to show for a link that's already been shared.
