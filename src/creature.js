// The live creature, as on the GenoCode sample's article page: the camera frames everything the
// creature does over its first seconds, scrolling over it scrolls the page, it only moves while
// it's on the screen, and it stands still for people who've asked for less motion. It's drawn on
// the viewer's plain default background, not the creature's own.
//
// Clicking a variant morphs the creature into it: its genes glide from where they are to the
// variant's over MORPH_SECONDS, while it keeps dancing, and the camera glides from the old frame to
// the new one. A click during a morph starts a new one from wherever the creature has got to.
//
// A creature that only moves to music would stand still here, so it turns slowly instead, one
// full turn every TURN_SECONDS, to show itself from every side.

import { check, build, morph } from "@genocode/core";
import { CreatureView, creatureBounds } from "@genocode/render";

const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const MORPH_SECONDS = 1.2;
const TURN_SECONDS = 40;

export function startCreature(canvas, buttons, source, onReady) {
  const program = check(source);
  const view = new CreatureView(canvas);
  view.lockCamera(true);
  canvas.style.touchAction = "auto";

  const name = source.match(/^creature\s+(\S+)/m)?.[1] ?? "Creature";
  const choices = [{ name: name.replaceAll("_", " "), values: new Map() }, ...program.variants];

  let genes = new Map(); // the genes on show: no values means the creature as written
  let frame = boundsOf(choices[0]); // the camera's frame: a centre and a radius
  let morphing; // { from, to, fromFrame, toFrame, start } while a morph is under way
  let aimed = false; // whether the camera is pointed at `frame`
  let onScreen = true;
  let nextFrame = 0;
  let ready = false;
  let changed = true; // whether the shapes need building again
  const turning = !program.live && !lessMotion;

  // Where everything a variant does over its first eight seconds fits, worked out once each.
  function boundsOf(variant) {
    if (!variant.bounds) {
      const shapes = [];
      for (let time = 0; time < 8; time += 0.25) {
        const built = build(program, { genes: variant.values, inputs: { time } });
        if (built.ok) shapes.push(...built.shapes);
      }
      variant.bounds = creatureBounds(shapes);
    }
    return variant.bounds;
  }

  // The viewer frames whatever it's given. Giving it one speck at the frame's edge, looking at the
  // frame's centre, points the camera at that frame; the real creature then replaces the speck.
  function aimCamera({ centre: [x, y, z], radius }) {
    const s = 1e-4;
    const speck = {
      shape: "ball",
      matrix: [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, x + radius, y, z, 1],
      colour: { type: "colour", h: 0, s: 0, v: 0, a: 0 },
      shine: 0,
      sharpness: 0,
      texture: null,
      wear: 0,
      mirrored: false,
    };
    view.setCreature([speck], false, [x, y, z]);
  }

  function draw() {
    const now = performance.now() / 1000;
    if (morphing) {
      const t = Math.min(1, (now - morphing.start) / MORPH_SECONDS);
      const eased = t * t * (3 - 2 * t); // slow, fast, slow
      genes = morph(morphing.from, morphing.to, eased).values;
      frame = between(morphing.fromFrame, morphing.toFrame, eased);
      aimed = false;
      changed = true;
      if (t === 1) morphing = undefined;
    }
    if (!aimed) {
      aimCamera(frame);
      aimed = true;
      changed = true; // the speck has taken the creature's place
    }
    if (turning) {
      const half = (Math.PI * now) / TURN_SECONDS;
      view.setPose([0, Math.sin(half), 0, Math.cos(half)]);
    }
    if (!changed && !program.live) {
      requestNext();
      return;
    }
    changed = false;
    const built = build(program, { genes, inputs: { time: lessMotion ? 0 : now } });
    if (built.ok) {
      view.setCreature(built.shapes, true);
      if (!ready) {
        ready = true;
        requestAnimationFrame(onReady);
        whenIdle(() => choices.forEach((variant) => whenIdle(() => boundsOf(variant))));
      }
    }
    requestNext();
  }

  function requestNext() {
    cancelAnimationFrame(nextFrame);
    const moving = (program.live && !lessMotion) || morphing || turning;
    if (moving && onScreen) nextFrame = requestAnimationFrame(draw);
  }

  function show(variant) {
    const to = { genes: program.genes, values: variant.values };
    if (lessMotion) {
      morphing = undefined;
      genes = new Map(variant.values);
      frame = boundsOf(variant);
      aimed = false;
      changed = true;
    } else {
      const from = { genes: program.genes, values: new Map(genes) };
      const start = performance.now() / 1000;
      morphing = { from, to, fromFrame: frame, toFrame: boundsOf(variant), start };
    }
    draw();
  }

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) draw();
    else cancelAnimationFrame(nextFrame);
  }).observe(canvas);

  for (const variant of choices) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = variant.name;
    button.setAttribute("aria-pressed", String(variant === choices[0]));
    button.addEventListener("click", () => {
      for (const other of buttons.children) other.setAttribute("aria-pressed", String(other === button));
      show(variant);
    });
    buttons.append(button);
  }

  draw();
  return view;
}

function between(a, b, t) {
  return {
    centre: a.centre.map((v, i) => v + (b.centre[i] - v) * t),
    radius: a.radius + (b.radius - a.radius) * t,
  };
}

function whenIdle(task) {
  if ("requestIdleCallback" in window) requestIdleCallback(task, { timeout: 2000 });
  else setTimeout(task, 50);
}
