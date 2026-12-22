// The Work section: Before / After pairs, by views, highest "after" first.
// Both reels in a pair belong to the same creator, and every pair is complete:
// a reel with no match stays out of this list. Stills live in
// assets/images/reels/ at 9:16 with the view count kept in frame bottom-left;
// `views` / `beforeViews` repeat it under the card. Stills only, no playback.
window.ZH = window.ZH || {};

/* Thumbnail paths are written relative to the site root. The English build at
   /ar/ sets window.ZH.base = "../" in its <head>, so one data file serves both
   documents — see the note in index.html. This file has no IIFE, so the prefix
   is read inline rather than parked in a global. */
window.ZH.projects = [
  { after: "pair-01-after", views: "2.8M", before: "pair-01-before", beforeViews: "1,872" },
  { after: "pair-02-after", views: "2.5M", before: "pair-02-before", beforeViews: "3,298" },
  { after: "reel-01", views: "2.4M", before: "pair-03-before", beforeViews: "3,945" },
  { after: "reel-05", views: "2.2M", before: "pair-04-before", beforeViews: "2,665" },
  { after: "pair-05-after", views: "2.1M", before: "pair-05-before", beforeViews: "7,100" },
  { after: "pair-06-after", views: "2.1M", before: "pair-06-before", beforeViews: "5,684" },
  { after: "pair-07-after", views: "1.4M", before: "pair-07-before", beforeViews: "4,343" },
  { after: "reel-03", views: "1.3M", before: "pair-08-before", beforeViews: "4,279" },
  { after: "reel-15", views: "1M", before: "pair-09-before", beforeViews: "4,638" },
  { after: "reel-04", views: "987K", before: "pair-10-before", beforeViews: "4,343" },
  { after: "pair-11-after", views: "789K", before: "pair-11-before", beforeViews: "2,142" },
  { after: "pair-12-after", views: "508K", before: "pair-12-before", beforeViews: "5,380" },
  { after: "pair-13-after", views: "503K", before: "pair-13-before", beforeViews: "8,270" },
  { after: "reel-11", views: "364K", before: "pair-14-before", beforeViews: "5,404" },
  { after: "pair-15-after", views: "324K", before: "pair-15-before", beforeViews: "11.7K" },
  { after: "pair-16-after", views: "225K", before: "pair-16-before", beforeViews: "7,715" },
  { after: "pair-17-after", views: "184K", before: "pair-17-before", beforeViews: "799" },
].map(function (pair) {
  var dir = (window.ZH.base || "") + "assets/images/reels/";
  return {
    id: pair.after,
    thumbnail: dir + pair.after + ".webp",
    views: pair.views,
    before: pair.before ? dir + pair.before + ".webp" : null,
    beforeViews: pair.beforeViews,
    // Alt text is generated, so it comes from the string table rather than the
    // markup (assets/js/i18n.js, keyed off <html lang>).
    alt: window.ZH.t
      ? window.ZH.t("work.reelAltViews", pair.views)
      : "A reel we scripted, shot, and edited for a fitness coach — " + pair.views + " views",
    beforeAlt:
      window.ZH.t && pair.beforeViews
        ? window.ZH.t("work.beforeAlt", pair.beforeViews)
        : "",
  };
});
