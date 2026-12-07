import { createMarginField } from "./margin-field";

const one = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

const toggle = one<HTMLButtonElement>("#motion");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const field = createMarginField(one<HTMLCanvasElement>("#margins"), one("#main h1"));
let moving = !calm.matches;

const apply = () => {
  toggle.hidden = !field.visible;
  one("#motion-verb").textContent = moving ? "Pause" : "Play";
  if (moving && field.visible && !document.hidden) field.start();
  else field.stop();
};
const setMoving = (value: boolean) => { moving = value; apply(); };

field.resize();
apply();

addEventListener("resize", () => { field.resize(); apply(); });
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") field.setPointer({ x: e.clientX, y: e.clientY }); }, { passive: true });
document.documentElement.addEventListener("pointerleave", () => field.setPointer(null));
document.addEventListener("visibilitychange", apply);
toggle.addEventListener("click", () => setMoving(!moving));
calm.addEventListener("change", () => setMoving(!calm.matches));
