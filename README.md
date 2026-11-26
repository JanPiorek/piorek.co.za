# piorek.co.za

The home page at https://piorek.co.za: a short note about GenoCode with a live GenoCode flower.

The page is plain HTML (`index.html`, `src/main.css`) with a picture of the flower
(`public/flower.webp`). The 3D code (`src/flower.js`, about 170 KB compressed) loads only when the
flower comes near the screen, then the live flower fades in over the picture.

## Develop

```
npm install
npm run dev
```

## Change the flower

Edit `src/Flower.genie`, then make a new picture: open http://localhost:5173/?poster while
`npm run dev` is running, which saves `public/flower.png`, and then

```
magick public/flower.png -resize 720x -quality 82 public/flower.webp && rm public/flower.png
```

## Publish

Every push to `main` builds the site and publishes it with GitHub Pages
(`.github/workflows/pages.yml`). `public/CNAME` holds the domain.
