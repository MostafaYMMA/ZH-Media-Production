window.ZH = window.ZH || {};

/* ==========================================================================
   LANGUAGE GATE — asks once, on the first visit, then remembers.

   The answer is kept in localStorage ("zh-lang"). The English document reads it
   in its <head> and sends returning Arabic readers to /ar/ before anything
   paints. The navbar pill updates the same answer, otherwise someone who chose
   Arabic could never get back to English.
   ========================================================================== */
window.ZH.initLanguageGate = function () {
  const KEY = "zh-lang";
  const gate = document.querySelector("[data-lang-gate]");
  const here = (document.documentElement.lang || "en").slice(0, 2);

  // Storage throws when cookies are blocked. The site still has to work, so the
  // choice is then simply forgotten.
  const read = function () {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  };
  const save = function (lang) {
    try {
      localStorage.setItem(KEY, lang);
    } catch (e) {}
  };

  const pill = document.querySelector(".navbar__lang");
  if (pill) {
    pill.addEventListener("click", function () {
      save(pill.hreflang);
    });
  }

  if (!gate || typeof gate.showModal !== "function" || read()) return;

  gate.addEventListener("click", function (event) {
    const choice = event.target.closest("[data-lang]");
    if (!choice) return;
    save(choice.dataset.lang);
    event.preventDefault();
    if (choice.dataset.lang === here) gate.close();
    // Keep the section someone was linked to.
    else location.href = choice.getAttribute("href") + location.hash;
  });

  // Escape means "leave it as it is", which is an answer too.
  gate.addEventListener("close", function () {
    document.documentElement.classList.remove("has-dialog");
    if (!read()) save(here);
  });

  document.documentElement.classList.add("has-dialog");
  gate.showModal();
};
