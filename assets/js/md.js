/* md.js — markdown rendering pipeline: marked + marked-katex-extension
   (math is tokenized BEFORE emphasis parsing, so $x_i$ and \{ survive)
   + highlight.js for code fences + post-render heading ids for the TOC. */

(function () {
  "use strict";

  /* nonStandard: true — the standard inline rule requires whitespace or
     punctuation after the closing $, which breaks "$\sigma$-algebra".
     Trade-off: literal dollars in prose must be written \$ (see CLAUDE.md). */
  marked.use(markedKatex({
    throwOnError: false,
    nonStandard: true
  }));

  marked.use({
    gfm: true,
    breaks: false
  });

  function highlightAll(container) {
    var blocks = container.querySelectorAll("pre code");
    blocks.forEach(function (block) {
      var lang = (block.className.match(/language-(\S+)/) || [])[1];
      if (lang && hljs.getLanguage(lang)) {
        block.innerHTML = hljs.highlight(block.textContent, { language: lang }).value;
      } else {
        block.innerHTML = hljs.highlightAuto(block.textContent).value;
      }
      block.classList.add("hljs");
    });
  }

  function slugifyHeading(text) {
    return text.toLowerCase().trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 80) || "section";
  }

  /* KaTeX renders math twice (visible HTML + hidden MathML), so a plain
     textContent duplicates every formula. Strip the MathML copy first. */
  function headingText(h) {
    var clone = h.cloneNode(true);
    clone.querySelectorAll(".katex-mathml").forEach(function (el) { el.remove(); });
    return clone.textContent.trim();
  }
  window.Site.headingText = headingText;

  function assignHeadingIds(container) {
    var seen = {};
    container.querySelectorAll("h1, h2, h3, h4").forEach(function (h) {
      var base = slugifyHeading(headingText(h));
      var id = base, n = 2;
      while (seen[id]) { id = base + "-" + n++; }
      seen[id] = true;
      h.id = id;
    });
  }

  /* Renders markdown into containerEl; returns the container. */
  window.Site.renderMarkdown = function (mdText, containerEl) {
    containerEl.classList.add("prose");
    containerEl.innerHTML = marked.parse(mdText);
    highlightAll(containerEl);
    assignHeadingIds(containerEl);
    return containerEl;
  };
})();
