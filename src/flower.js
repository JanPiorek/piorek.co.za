// The live flower, as on the GenoCode sample's article page: the camera frames everything the
// flower does over its first seconds and stays put, scrolling over it scrolls the page, it only
// moves while it's on the screen, and it stands still for people who've asked for less motion.

import { check, build, buildBackground } from "@genocode/core";
import { CreatureView } from "@genocode/render";
import source from "./Flower.genie?raw";

const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function startFlower(canvas, buttons, onReady) {
  const program = check(source);
  const view = new CreatureView(canvas);
  view.lockCamera(true);
  canvas.style.touchAction = "auto";

  let genes = new Map(); // the variant on show: no values means the flower as written
  let onScreen = true;
  let nextFrame = 0;
  let framed = false;
  let ready = false;

  function frameMoves() {
    const shapes = [];
    for (let time = 0; time < 8; time += 0.25) {
      const built = build(program, { genes, inputs: { time } });
      if (built.ok) shapes.push(...built.shapes);
    }
    view.setCreature(shapes, false);
    framed = true;
  }

  function draw() {
    if (!framed) frameMoves();
    const time = lessMotion ? 0 : performance.now() / 1000;
    const options = { genes, inputs: { time } };
    const built = build(program, options);
    if (built.ok) {
      view.setCreature(built.shapes, true);
      view.setBackground(buildBackground(program, options).fill);
      if (!ready) {
        ready = true;
        requestAnimationFrame(onReady);
      }
    }
    cancelAnimationFrame(nextFrame);
    if (program.live && onScreen && !lessMotion) nextFrame = requestAnimationFrame(draw);
  }

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) draw();
    else cancelAnimationFrame(nextFrame);
  }).observe(canvas);

  const choices = [{ name: "Flower", values: new Map() }, ...program.variants];
  for (const variant of choices) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = variant.name;
    button.setAttribute("aria-pressed", String(variant.name === "Flower"));
    button.addEventListener("click", () => {
      genes = new Map(variant.values);
      framed = false; // a variant may be another size, so frame it again
      for (const other of buttons.children) other.setAttribute("aria-pressed", String(other === button));
      draw();
    });
    buttons.append(button);
  }

  draw();
  return view;
}
