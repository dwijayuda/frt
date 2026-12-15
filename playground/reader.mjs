import {localSource, markdownSource, readingUrl, repoRoot} from "./library-url.mjs";

const status = document.getElementById("reader-status");
const article = document.getElementById("reader-content");
const rawSource = document.getElementById("reader-source");

function addHeadingIds(fragment) {
  const used = new Set();
  for (const heading of fragment.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
    const slug = heading.textContent.toLowerCase().trim().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, "")
      .replace(/\s+/gu, "-");
    let id = slug || "section";
    for (let duplicate = 1; used.has(id); duplicate++) id = `${slug || "section"}-${duplicate}`;
    used.add(id);
    heading.id = id;
  }
}

function positionAtHeading() {
  let id;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const heading = document.getElementById(id);
  if (article.contains(heading)) {
    heading.tabIndex = -1;
    heading.focus();
    heading.scrollIntoView({behavior: "instant"});
  }
}

try {
  const path = new URLSearchParams(location.search).get("path") ?? "docs/BOOK.md";
  const source = new URL(path, repoRoot);
  if (!markdownSource(source) || source.search || source.hash) throw new Error("Invalid document path");
  rawSource.href = source;
  rawSource.hidden = false;
  const response = await fetch(source, {redirect: "error"});
  if (!response.ok) throw new Error("Document unavailable");
  const markdown = window.markdownit({html: false});
  const template = document.createElement("template");
  template.innerHTML = markdown.render(await response.text());
  addHeadingIds(template.content);
  for (const link of template.content.querySelectorAll("a[href]")) {
    const target = new URL(link.getAttribute("href"), source);
    if (target.protocol !== "http:" && target.protocol !== "https:" && target.protocol !== "mailto:") {
      link.removeAttribute("href");
    } else {
      link.href = markdownSource(target) ? readingUrl(target) : target;
    }
  }
  for (const image of template.content.querySelectorAll("img[src]")) {
    const target = new URL(image.getAttribute("src"), source);
    if (localSource(target)) image.src = target;
    else image.replaceWith(document.createTextNode(image.alt));
  }
  article.replaceChildren(template.content);
  const title = article.querySelector("h1");
  if (title) document.title = `${title.textContent} · FRT Reading Library`;
  status.hidden = true;
  positionAtHeading();
} catch {
  status.textContent = "Could not load this document. Open the Book or return to the Encyclopedia.";
}
