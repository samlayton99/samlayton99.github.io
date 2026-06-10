/* tree.js — collapsible folder tree for the learning page, driven by
   content/learning/tree.json. Doc selection goes through location.hash
   so deep links like learning.html#Math/Topology/Intro_to_Topology.md work. */

(function () {
  "use strict";

  var esc = window.Site.esc;

  /* tree.json paths are site-root-relative ("content/learning/...");
     the hash carries the part after content/learning/ for readability. */
  function pathToHash(path) {
    return path.replace(/^content\/learning\//, "");
  }

  function hashToPath(hash) {
    return "content/learning/" + hash;
  }

  function nodeHTML(node) {
    if (node.type === "folder") {
      var children = (node.children || []).map(nodeHTML).join("");
      return (
        "<details open><summary>" + esc(node.name) + "</summary>" +
        '<div class="tree-children">' + children + "</div></details>"
      );
    }
    return (
      '<a class="doc-link" href="#' + esc(pathToHash(node.path)) + '" data-path="' + esc(node.path) + '" data-name="' + esc(node.name) + '"' +
      (node.updated ? ' data-updated="' + esc(node.updated) + '"' : "") +
      (node.words ? ' data-words="' + esc(node.words) + '"' : "") +
      ">" + esc(node.name) + "</a>"
    );
  }

  /* renderTree(treeJson, mountEl, onSelectDoc)
     onSelectDoc({path, name, updated, words}) is called for hash changes;
     returns a select(path) function for programmatic use. */
  window.Site.renderTree = function (treeJson, mountEl, onSelectDoc) {
    mountEl.innerHTML = (treeJson.root || []).map(nodeHTML).join("");

    function activate(path) {
      var found = null;
      mountEl.querySelectorAll("a.doc-link").forEach(function (a) {
        var on = a.dataset.path === path;
        a.classList.toggle("active", on);
        if (on) {
          found = a;
          /* open all ancestor folders */
          var el = a.parentElement;
          while (el && el !== mountEl) {
            if (el.tagName === "DETAILS") el.open = true;
            el = el.parentElement;
          }
        }
      });
      if (found) {
        onSelectDoc({
          path: found.dataset.path,
          name: found.dataset.name,
          updated: found.dataset.updated || null,
          words: found.dataset.words ? Number(found.dataset.words) : null
        });
      }
      return !!found;
    }

    function onHash() {
      var h = decodeURIComponent(location.hash.slice(1));
      if (h) activate(hashToPath(h));
    }

    window.addEventListener("hashchange", onHash);
    onHash();

    return {
      select: function (path) { location.hash = pathToHash(path); },
      hasSelection: function () { return !!location.hash.slice(1); }
    };
  };
})();
