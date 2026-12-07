import { setupContactForm } from "./contact-form";
import { createField, sceneAt } from "./field";
import { clamp } from "./scenes";

const all = <T extends HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const one = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

const sections = all("[data-scene]");
const steps = all(".work li");
const work = one(".work");
const toggle = one<HTMLButtonElement>("#motion");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const field = createField(one<HTMLCanvasElement>("#trails"), one<HTMLCanvasElement>("#masses"));
let moving = !calm.matches;
let stillScene = -1;

const refresh = () => {
  const scene = sceneAt(sections);
  field.setScene(scene);
  document.documentElement.classList.toggle("at-contact", scene > 3.5);
  const box = work.getBoundingClientRect();
  const progress = clamp(-box.top / Math.max(1, box.height - innerHeight));
  field.setProgress(moving ? progress : 1);
  const active = Math.min(steps.length - 1, Math.floor(progress * steps.length));
  steps.forEach((step, i) => step.classList.toggle("on", !moving || i <= active));
  if (!moving && Math.round(scene) !== stillScene) {
    stillScene = Math.round(scene);
    field.still();
  }
};

const setMoving = (value: boolean) => {
  moving = value;
  document.documentElement.classList.toggle("moving", moving);
  one("#motion-verb").textContent = moving ? "Pause" : "Play";
  stillScene = -1;
  if (moving) field.start();
  else field.stop();
  refresh();
};

document.documentElement.classList.add("js");
toggle.hidden = false;
field.resize();
setMoving(moving);

addEventListener("scroll", refresh, { passive: true });
addEventListener("resize", () => { field.resize(); stillScene = -1; refresh(); });
addEventListener("pointermove", (e) => field.setPointer([e.clientX, e.clientY]), { passive: true });
addEventListener("pointerdown", (e) => field.burst(e.clientX, e.clientY), { passive: true });
["pointerup", "pointercancel"].forEach((name) =>
  addEventListener(name, (e) => { if ((e as PointerEvent).pointerType === "touch") field.setPointer(null); }));
document.documentElement.addEventListener("pointerleave", () => field.setPointer(null));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) field.stop();
  else if (moving) field.start();
});
toggle.addEventListener("click", () => setMoving(!moving));
calm.addEventListener("change", () => setMoving(!calm.matches));

const services = all<HTMLDetailsElement>(".services details");
const preview = (i: number) => { if (moving) field.setWell(i); };
const restore = () => preview(Math.max(0, services.findIndex((s) => s.open)));
services.forEach((item, i) => {
  item.addEventListener("pointerenter", () => preview(i));
  item.addEventListener("pointerleave", restore);
  item.addEventListener("focusin", () => preview(i));
  item.addEventListener("focusout", restore);
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    field.setWell(i);
    stillScene = -1;
    refresh();
  });
});

const seen = new IntersectionObserver(
  (entries) => entries.filter((e) => e.isIntersecting).forEach((e) => { e.target.classList.add("in"); seen.unobserve(e.target); }),
  { threshold: 0.4 },
);
all(".bend").forEach((el) => seen.observe(el));

/** A sent message launches streaks from the form's button. */
const release = () => {
  if (!moving) return;
  const box = one("#contact-form button").getBoundingClientRect();
  field.launch(box.left + box.width / 2, box.top + box.height / 2);
};
setupContactForm(one<HTMLFormElement>("#contact-form"), release);
