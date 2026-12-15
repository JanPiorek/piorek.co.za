import { defineConfig } from "vite";
import { writeFileSync } from "node:fs";

// While developing, opening http://localhost:5173/?poster draws the creature and saves the picture
// to public/poster.png. That picture is what the page shows until the live creature has loaded.
// Turn it into the WebP the page uses with:
//   magick public/poster.png -resize 720x -quality 82 public/kaleidos.webp && rm public/poster.png
function savePoster() {
  return {
    name: "save-poster",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__poster", (req, res) => {
        const chunks = [];
        req.on("data", (chunk) => chunks.push(chunk));
        req.on("end", () => {
          writeFileSync("public/poster.png", Buffer.concat(chunks));
          res.end("saved");
        });
      });
    },
  };
}

export default defineConfig({
  // The creature's 3D code is one big chunk on purpose: it loads lazily, after the page.
  build: { chunkSizeWarningLimit: 700 },
  plugins: [savePoster()],
});
