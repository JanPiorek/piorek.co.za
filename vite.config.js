import { defineConfig } from "vite";
import { writeFileSync } from "node:fs";

// While developing, opening http://localhost:5173/?poster draws the flower and saves the picture
// to public/flower.png. That picture is what the page shows until the live flower has loaded.
// Turn it into the WebP the page uses with:
//   magick public/flower.png -resize 720x -quality 82 public/flower.webp && rm public/flower.png
function savePoster() {
  return {
    name: "save-poster",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__poster", (req, res) => {
        const chunks = [];
        req.on("data", (chunk) => chunks.push(chunk));
        req.on("end", () => {
          writeFileSync("public/flower.png", Buffer.concat(chunks));
          res.end("saved");
        });
      });
    },
  };
}

export default defineConfig({
  // The flower's 3D code is one big chunk on purpose: it loads lazily, after the page.
  build: { chunkSizeWarningLimit: 700 },
  plugins: [savePoster()],
});
