window.ZH = window.ZH || {};

/* ==========================================================================
   ROW GLIDE — shows, without a word of text, that a sideways row scrolls.

   Any [data-row-glide] scroller gets:
     - a slow glide, one column at a time, while it is on screen; back to the
       start after the last column
     - a fade on whichever side still has cards
     - a thin position line and two arrows under it (built here, so a no-JS
       visitor simply keeps the native scrollbar)

   The glide belongs to the visitor: a real mouse move over the row or a finger
   on it pauses it, and swiping, sideways wheel, keyboard focus or an arrow ends
   it for good. Reduced motion: no glide, arrows jump instead of sliding.
   ========================================================================== */
window.ZH.initRowGlide = function () {
  const GLIDE_MS = 1100;
  const HOLD_MS = 1700;
  const FIRST_MS = 700;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  const tr = function (key) {
    return window.ZH.t ? window.ZH.t(key) : key;
  };

  const ARROW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  document.querySelectorAll("[data-row-glide]").forEach(function (row) {
    const track = row.firstElementChild;
    if (!track || track.children.length < 3) return;

    // In RTL scrollLeft runs from 0 down to -max. Everything below works in
    // "distance from the start" and only touches the sign here.
    const sign = getComputedStyle(row).direction === "rtl" ? -1 : 1;
    const max = function () {
      return Math.max(0, row.scrollWidth - row.clientWidth);
    };
    const position = function () {
      return Math.min(max(), Math.max(0, row.scrollLeft * sign));
    };
    // Two rows: child 0 and child 2 are neighbours along the row.
    const column = function () {
      return Math.abs(track.children[2].offsetLeft - track.children[0].offsetLeft);
    };

    /* --- line and arrows ------------------------------------------------- */
    const controls = document.createElement("div");
    controls.className = "row-glide";
    controls.innerHTML =
      '<span class="row-glide__line" aria-hidden="true"><span class="row-glide__thumb"></span></span>' +
      '<button class="row-glide__arrow row-glide__arrow--prev" type="button">' + ARROW + "</button>" +
      '<button class="row-glide__arrow" type="button">' + ARROW + "</button>";
    const thumb = controls.querySelector(".row-glide__thumb");
    const arrows = controls.querySelectorAll("button");
    arrows[0].setAttribute("aria-label", tr("row.prev"));
    arrows[1].setAttribute("aria-label", tr("row.next"));
    row.after(controls);
    row.classList.add("has-row-glide");

    const paint = function () {
      const end = max();
      const at = position();
      const size = row.clientWidth / row.scrollWidth;
      controls.hidden = end < 2;
      thumb.style.inlineSize = size * 100 + "%";
      thumb.style.insetInlineStart = (end ? (at / end) * (1 - size) : 0) * 100 + "%";
      row.classList.toggle("has-before", at > 2);
      row.classList.toggle("has-after", at < end - 2);
      arrows[0].setAttribute("aria-disabled", String(at <= 2));
      arrows[1].setAttribute("aria-disabled", String(at >= end - 2));
    };

    /* --- motion ----------------------------------------------------------- */
    let frame = 0;
    let timer = 0;
    let onScreen = false;
    let held = false;
    let finished = calm.matches;

    const halt = function () {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      frame = 0;
      row.style.scrollSnapType = "";
    };

    const glideTo = function (target, done) {
      halt();
      const from = position();
      const to = Math.min(max(), Math.max(0, target));
      if (calm.matches) {
        row.scrollLeft = to * sign;
        return;
      }
      // Snapping would fight every in-between frame.
      row.style.scrollSnapType = "none";
      // The trip back to the start is long; give it a little more time.
      const span = Math.abs(to - from) > row.clientWidth ? GLIDE_MS * 1.5 : GLIDE_MS;
      let began = 0;
      const tick = function (now) {
        began = began || now;
        const p = Math.min(1, (now - began) / span);
        const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        row.scrollLeft = (from + (to - from) * eased) * sign;
        if (p < 1) {
          frame = requestAnimationFrame(tick);
          return;
        }
        row.style.scrollSnapType = "";
        if (done) done();
      };
      frame = requestAnimationFrame(tick);
    };

    const queue = function (wait) {
      clearTimeout(timer);
      if (finished || held || !onScreen) return;
      timer = setTimeout(function () {
        const atEnd = position() >= max() - 2;
        glideTo(atEnd ? 0 : position() + column(), function () {
          queue(HOLD_MS);
        });
      }, wait);
    };

    const hold = function () {
      if (finished || held) return;
      held = true;
      halt();
    };
    const release = function () {
      if (!held) return;
      held = false;
      queue(HOLD_MS);
    };
    const finish = function () {
      if (finished) return;
      finished = true;
      halt();
    };

    /* --- the visitor takes over -------------------------------------------- */
    // Scrolling the page slides the row under a still mouse and fires mouse
    // events too, so only a pointer that moved on the SCREEN counts.
    let lastX = null;
    let lastY = null;
    row.addEventListener("mousemove", function (event) {
      if (lastX !== null && (event.screenX !== lastX || event.screenY !== lastY)) hold();
      lastX = event.screenX;
      lastY = event.screenY;
    });
    row.addEventListener("mouseleave", function () {
      lastX = lastY = null;
      release();
    });

    // A finger may only be scrolling the page past the row: hold while it is
    // down, and end the glide only if it moves sideways.
    let touch = null;
    row.addEventListener("touchstart", function (event) {
      touch = event.touches[0];
      hold();
    }, { passive: true });
    row.addEventListener("touchmove", function (event) {
      const now = event.touches[0];
      const dx = Math.abs(now.clientX - touch.clientX);
      if (dx > 8 && dx > Math.abs(now.clientY - touch.clientY)) finish();
    }, { passive: true });
    ["touchend", "touchcancel"].forEach(function (name) {
      row.addEventListener(name, release, { passive: true });
    });

    row.addEventListener("wheel", function (event) {
      if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) finish();
    }, { passive: true });
    row.addEventListener("mousedown", finish);
    row.addEventListener("keydown", finish);
    row.addEventListener("focusin", finish);
    controls.addEventListener("focusin", finish);

    arrows.forEach(function (arrow, index) {
      arrow.addEventListener("click", function () {
        finish();
        const step = Math.max(1, Math.floor(row.clientWidth / column())) * column();
        glideTo(position() + (index ? step : -step));
      });
    });

    /* --- run only while seen ------------------------------------------------ */
    row.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    paint();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[entries.length - 1].isIntersecting;
        if (onScreen) queue(FIRST_MS);
        else if (!finished) halt();
      }, { threshold: 0.35 }).observe(row);
    }
  });
};
