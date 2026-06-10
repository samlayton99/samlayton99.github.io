/* cards.js — card grid with search + sort for projects/research pages.
   Items follow the manifest schema in CLAUDE.md; array order is the
   author's preferred order ("curated"). */

(function () {
  "use strict";

  var esc = window.Site.esc;
  var fmtDate = window.Site.fmtDate;

  function monogram(title) {
    var words = title.trim().split(/\s+/);
    var m = words.slice(0, 2).map(function (w) { return w[0]; }).join("");
    return m.toUpperCase();
  }

  function cardHTML(item, opts) {
    var thumb = item.image
      ? '<img src="' + esc(item.image) + '" alt="" loading="lazy">'
      : '<span class="mono-mark">' + esc(monogram(item.title)) + "</span>";

    var tags = (item.tags || []).map(function (t) {
      return '<span class="tag">' + esc(t) + "</span>";
    }).join("");

    var actions = "";
    if (item.doc && opts.detailHref) {
      actions += '<a class="btn primary" href="' + opts.detailHref + encodeURIComponent(item.slug) + '">Read</a>';
    }
    if (item.repo) {
      actions += '<a class="btn" href="' + esc(item.repo) + '" target="_blank" rel="noopener">GitHub</a>';
    }
    if (item.downloadUrl) {
      actions += '<a class="btn" href="' + esc(item.downloadUrl) + '">Download</a>';
    }

    var meta = [];
    if (item.date) meta.push(fmtDate(item.date));
    if (item.status) meta.push(esc(item.status));

    return (
      '<article class="card" data-slug="' + esc(item.slug) + '">' +
      '<div class="thumb">' + thumb + "</div>" +
      '<div class="body">' +
      '<h3 class="card-title">' + (item.featured ? '<span class="featured-dot" title="Featured"></span>' : "") + esc(item.title) + "</h3>" +
      (meta.length ? '<div class="card-meta">' + meta.join(" &middot; ") + "</div>" : "") +
      '<p class="card-desc">' + esc(item.description) + "</p>" +
      (tags ? '<div class="tags">' + tags + "</div>" : "") +
      '<div class="card-actions">' + actions + "</div>" +
      "</div></article>"
    );
  }

  /* renderCards(items, mountEl, opts)
     opts: { searchInput, sortButtons, detailHref }
     sort modes: "recent" (date desc, featured pinned), "curated" (array order) */
  window.Site.renderCards = function (items, mountEl, opts) {
    opts = opts || {};
    var mode = "recent";
    var query = "";

    function visible() {
      var list = items.slice();
      if (query) {
        var q = query.toLowerCase();
        list = list.filter(function (it) {
          var hay = (it.title + " " + it.description + " " + (it.tags || []).join(" ")).toLowerCase();
          return hay.indexOf(q) !== -1;
        });
      }
      if (mode === "recent") {
        list.sort(function (a, b) {
          if (!!b.featured - !!a.featured) return (!!b.featured) - (!!a.featured);
          return (b.date || "").localeCompare(a.date || "");
        });
      }
      return list;
    }

    function paint() {
      var list = visible();
      if (!list.length) {
        mountEl.innerHTML = '<div class="empty-note">Nothing here matches that. Try fewer letters.</div>';
        return;
      }
      mountEl.innerHTML = list.map(function (it) { return cardHTML(it, opts); }).join("");
    }

    if (opts.searchInput) {
      opts.searchInput.addEventListener("input", function () {
        query = opts.searchInput.value.trim();
        paint();
      });
    }

    if (opts.sortButtons) {
      opts.sortButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          mode = btn.dataset.sort;
          opts.sortButtons.forEach(function (b) { b.classList.toggle("on", b === btn); });
          paint();
        });
      });
    }

    paint();
  };
})();
