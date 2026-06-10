/* site.js — shared shell: header/footer injection, site.json config,
   cache-busted content fetching, small helpers.
   All modules hang off a single window.Site namespace (no bundler). */

window.Site = (function () {
  "use strict";

  var config = null;

  /* site.json is the cache-bust anchor: always fetched fresh. Every other
     content fetch appends ?v=<config.version> so a publish (which bumps
     version) invalidates GitHub Pages' 10-minute cache in one hop. */
  function loadConfig() {
    return fetch("content/site.json?t=" + Date.now())
      .then(function (r) {
        if (!r.ok) throw new Error("site.json " + r.status);
        return r.json();
      })
      .then(function (json) {
        config = json;
        return json;
      });
  }

  function bust(path) {
    var v = config && config.version ? encodeURIComponent(config.version) : Date.now();
    return path + (path.indexOf("?") === -1 ? "?v=" : "&v=") + v;
  }

  function fetchJSON(path) {
    return fetch(bust(path)).then(function (r) {
      if (!r.ok) throw new Error(path + " " + r.status);
      return r.json();
    });
  }

  function fetchText(path) {
    return fetch(bust(path)).then(function (r) {
      if (!r.ok) throw new Error(path + " " + r.status);
      return r.text();
    });
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function fmtDate(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  var NAV = [
    { id: "about", label: "About", href: "index.html" },
    { id: "learning", label: "Learning", href: "learning.html" },
    { id: "projects", label: "Projects", href: "projects.html" },
    { id: "research", label: "Research", href: "research.html" },
    { id: "thinking", label: "Thinking", href: null /* substack, filled from config */ },
    { id: "hobbies", label: "Hobbies", href: "hobbies.html" }
  ];

  function injectShell(activeId) {
    var header = document.createElement("header");
    header.className = "site-header";
    var links = NAV.map(function (item) {
      if (item.id === "thinking") {
        var url = (config && config.substackUrl) || "#";
        return '<a class="external" href="' + esc(url) + '" target="_blank" rel="noopener">' + item.label + "</a>";
      }
      var cls = item.id === activeId ? ' class="active"' : "";
      return "<a" + cls + ' href="' + item.href + '">' + item.label + "</a>";
    }).join("");
    header.innerHTML =
      '<div class="inner">' +
      '<a class="wordmark" href="index.html">' + esc((config && config.name) || "Sam Layton") + "</a>" +
      '<nav class="site-nav">' + links + "</nav>" +
      "</div>";
    document.body.insertBefore(header, document.body.firstChild);

    var footer = document.createElement("footer");
    footer.className = "site-footer";
    var gh = (config && config.github) || "samlayton99";
    var email = (config && config.email) || "";
    footer.innerHTML =
      '<div class="inner">' +
      "<span>" + esc((config && config.name) || "") + "</span>" +
      "<span>" +
      '<a href="https://github.com/' + esc(gh) + '" target="_blank" rel="noopener">GitHub</a>' +
      (email ? ' &nbsp;&middot;&nbsp; <a href="mailto:' + esc(email) + '">Email</a>' : "") +
      ((config && config.substackUrl) ? ' &nbsp;&middot;&nbsp; <a href="' + esc(config.substackUrl) + '" target="_blank" rel="noopener">Substack</a>' : "") +
      "</span></div>";
    document.body.appendChild(footer);
  }

  /* boot(activeId) -> Promise<config>. Every page calls this first. */
  function boot(activeId) {
    return loadConfig().then(function (cfg) {
      injectShell(activeId);
      return cfg;
    });
  }

  return {
    boot: boot,
    fetchJSON: fetchJSON,
    fetchText: fetchText,
    esc: esc,
    fmtDate: fmtDate,
    get config() { return config; }
  };
})();
