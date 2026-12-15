// The page is plain HTML with a picture of Kaleidos. The 3D code (three.js and GenoCode, about
// 175 KB to download) loads only when the creature comes near the screen, then the live creature
// takes the picture's place.

const canvas = document.querySelector("canvas[data-creature]");
const stage = canvas.parentElement;
const buttons = document.querySelector(".variants");
const posterMode = import.meta.env.DEV && new URLSearchParams(location.search).has("poster");

const observer = new IntersectionObserver(
  async ([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    try {
      const [{ startCreature }, { default: source }] = await Promise.all([
        import("./creature.js"),
        import("./Kaleidos.genie?raw"),
      ]);
      const view = startCreature(canvas, buttons, source, () => stage.classList.add("live"));
      if (posterMode) savePoster(view);
    } catch (error) {
      // No WebGL, or the script didn't load: the picture stays, which is fine.
      console.warn("The live creature didn't start:", error);
    }
  },
  { rootMargin: "200px" },
);
observer.observe(canvas);

// Development only: see vite.config.js.
async function savePoster(view) {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const picture = await view.picture(2);
  await fetch("/__poster", { method: "POST", body: picture });
  console.log("Saved public/poster.png");
}
