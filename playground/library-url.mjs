export const repoRoot = new URL("../", import.meta.url);

export function localSource(url) {
  return url.origin === repoRoot.origin && url.pathname.startsWith(repoRoot.pathname);
}

export function markdownSource(url) {
  const relative = url.pathname.slice(repoRoot.pathname.length);
  return localSource(url) && /^(docs|research|paper)\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.md$/iu.test(relative);
}

export function readingUrl(source) {
  const url = new URL("read.html", import.meta.url);
  url.searchParams.set("path", source.pathname.slice(repoRoot.pathname.length));
  url.hash = source.hash;
  return url;
}
