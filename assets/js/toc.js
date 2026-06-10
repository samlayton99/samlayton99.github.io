/* toc.js — table of contents built from rendered headings, with
   IntersectionObserver scroll-spy. Rebuilt every time a doc renders. */

(function () {
  "use strict";

  var esc = window.Site.esc;
  var observer = null;

  /* buildTOC(proseEl, tocMountEl) — call after Site.renderMarkdown */
  window.Site.buildTOC = function (proseEl, tocMountEl) {
    if (observer) { observer.disconnect(); observer = null; }

    var headings = Array.prototype.slice.call(proseEl.querySelectorAll("h1, h2, h3, h4"));
    if (!headings.length) { tocMountEl.innerHTML = ""; return; }

    tocMountEl.innerHTML =
      '<div class="toc-label">Contents</div>' +
      headings.map(function (h) {
        var lvl = Number(h.tagName[1]);
        return '<a href="#" data-target="' + esc(h.id) + '" class="lvl-' + lvl + '">' + esc(window.Site.headingText(h)) + "</a>";
      }).join("");

    tocMountEl.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var el = document.getElementById(a.dataset.target);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    var links = {};
    tocMountEl.querySelectorAll("a").forEach(function (a) { links[a.dataset.target] = a; });

    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          tocMountEl.querySelectorAll("a").forEach(function (a) { a.classList.remove("active"); });
          var link = links[entry.target.id];
          if (link) {
            link.classList.add("active");
            /* keep the active link visible in a long TOC */
            var r = link.getBoundingClientRect();
            var rail = tocMountEl.getBoundingClientRect();
            if (r.top < rail.top || r.bottom > rail.bottom) {
              link.scrollIntoView({ block: "nearest" });
            }
          }
        }
      });
    }, { rootMargin: "0px 0px -75% 0px", threshold: 0 });

    headings.forEach(function (h) { observer.observe(h); });
  };
})();
