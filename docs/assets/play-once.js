/*
 * Plays a drawing once, when it first comes into view, by setting data-play on any element marked
 * data-play-once. A button marked data-replay inside it plays it again. Without this script the page's
 * CSS shows the drawing's last frame. Under prefers-reduced-motion nothing moves by itself: the button
 * is shown from the start and the drawing plays only when the reader presses it.
 * No library; it sends nothing.
 */
(() => {
  "use strict";

  const drawings = [...document.querySelectorAll("[data-play-once]")];
  if (drawings.length === 0) return;

  const play = drawing => {
    drawing.removeAttribute("data-play");
    void drawing.offsetWidth;                 // restart the CSS animations
    drawing.setAttribute("data-play", "");
  };

  // Reduced motion, or no observer: nothing plays by itself. The button lets the reader ask for it.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    for (const drawing of drawings) {
      const button = drawing.querySelector("[data-replay]");
      if (!button) continue;
      button.textContent = "Play the journey";
      button.hidden = false;
      button.addEventListener("click", () => {
        drawing.setAttribute("data-asked", "");
        play(drawing);
        button.textContent = "Play again";
      });
    }
    return;
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      play(entry.target);
      const again = entry.target.querySelector("[data-replay]");
      if (again) again.hidden = false;
    }
  }, { threshold: 0.3 });

  for (const drawing of drawings) {
    drawing.setAttribute("data-armed", "");   // hide the steps until the drawing plays
    observer.observe(drawing);
    const again = drawing.querySelector("[data-replay]");
    if (again) again.addEventListener("click", () => play(drawing));
  }
})();
