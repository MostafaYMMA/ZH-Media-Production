window.ZH = window.ZH || {};

/* ==========================================================================
   SALES VIDEO — cover -> cinema dialog -> corner card.

   The player itself is the shared one (mediaPlayer.js runs first and fills it
   from media-config.js). This file only opens and closes it, dresses the cover
   with the poster / silent preview once those files exist, and decides when the
   corner card shows: once the video has been closed (paused on the frame it was
   left at; pressing the card carries on from there), or once the cover has
   scrolled away. Closing the card hides it for the visit, and it never sits
   over the form.
   ========================================================================== */
window.ZH.initSalesVideo = function () {
  const section = document.querySelector("[data-sales]");
  const dialog = document.querySelector("[data-cinema]");
  if (!section || !dialog || typeof dialog.showModal !== "function") return;

  const DONE_KEY = "zh-video-card";
  const card = document.querySelector("[data-video-card]");
  const video = dialog.querySelector("video");
  const cover = section.querySelector("[data-cinema-open]");
  const media = window.ZH.media || {};

  /* --- cover ------------------------------------------------------------- */
  const sales = media.salesVideo;
  if (sales && sales.ready && sales.poster) {
    const img = document.createElement("img");
    img.src = sales.poster;
    img.alt = "";
    cover.prepend(img);
  }

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saving = navigator.connection && navigator.connection.saveData;
  /* --- the card's picture: the poster, then the frame the video was left at - */
  const thumb = card && card.querySelector("[data-card-thumb]");
  let frame = null;
  if (thumb && sales && sales.ready && sales.poster) {
    const still = document.createElement("img");
    still.src = sales.poster;
    still.alt = "";
    thumb.prepend(still);
  }

  const paintFrame = function () {
    if (!thumb || !video) return;
    // Nothing decoded yet, or watched to the end: the poster is the better picture.
    if (video.readyState < 2 || video.ended || !video.currentTime) {
      if (frame) frame.hidden = true;
      return;
    }
    if (!frame) {
      frame = document.createElement("canvas");
      frame.width = 640;
      frame.height = 360;
      thumb.insertBefore(frame, thumb.querySelector(".sales__play"));
    }
    frame.getContext("2d").drawImage(video, 0, 0, frame.width, frame.height);
    frame.hidden = false;
  };

  let preview = null;
  if (media.salesPreview && media.salesPreview.ready && !calm && !saving) {
    preview = document.createElement("video");
    preview.setAttribute("data-ambient", "");
    preview.setAttribute("aria-hidden", "true");
    preview.muted = true;
    preview.loop = true;
    preview.playsInline = true;
    preview.preload = "none";
    preview.tabIndex = -1;
    preview.src = media.salesPreview.src;
    preview.addEventListener("error", function () {
      preview.remove();
    });
    cover.insertBefore(preview, cover.querySelector(".sales__play"));
  }

  const runPreview = function (on) {
    if (!preview) return;
    if (!on || dialog.open) {
      preview.pause();
      return;
    }
    const attempt = preview.play();
    if (attempt && attempt.catch) attempt.catch(function () {});
  };

  /* --- corner card -------------------------------------------------------- */
  let done = false;
  try {
    done = sessionStorage.getItem(DONE_KEY) === "1";
  } catch (e) {}

  let coverPassed = false;
  let wasClosed = false;
  let contactVisible = false;

  const updateCard = function () {
    if (card) card.hidden = done || !(coverPassed || wasClosed) || contactVisible;
  };

  const finishCard = function () {
    done = true;
    try {
      sessionStorage.setItem(DONE_KEY, "1");
    } catch (e) {}
    updateCard();
  };

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      const entry = entries[entries.length - 1];
      coverPassed = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
      runPreview(entry.isIntersecting);
      updateCard();
    }).observe(cover);

    const contact = document.getElementById("contact");
    if (contact) {
      new IntersectionObserver(function (entries) {
        contactVisible = entries[entries.length - 1].isIntersecting;
        updateCard();
      }).observe(contact);
    }
  }

  if (card) {
    card.querySelector("[data-card-close]").addEventListener("click", finishCard);
  }

  /* --- open / close ------------------------------------------------------- */
  document.querySelectorAll("[data-cinema-open]").forEach(function (button) {
    button.addEventListener("click", function () {
      runPreview(false);
      document.documentElement.classList.add("has-dialog");
      dialog.showModal();
      if (video && video.getAttribute("src")) {
        const attempt = video.play();
        if (attempt && attempt.catch) attempt.catch(function () {});
      }
    });
  });

  dialog.querySelector("[data-cinema-close]").addEventListener("click", function () {
    dialog.close();
  });

  // Only a click on the backdrop has the dialog itself as its target.
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  // Runs for the X, the backdrop and Escape alike.
  dialog.addEventListener("close", function () {
    document.documentElement.classList.remove("has-dialog");
    if (video) video.pause();
    paintFrame();
    wasClosed = true;
    updateCard();
    runPreview(coverPassed === false);
  });
};
