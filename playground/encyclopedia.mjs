import {localSource, markdownSource, readingUrl, repoRoot} from "./library-url.mjs";

const pageSize = 24;
const byId = id => document.getElementById(id);
const search = byId("entry-search");
const category = byId("entry-domain");
const status = byId("entry-status");
const list = byId("entry-list");
const previous = byId("entry-prev");
const next = byId("entry-next");

const coverageLabels = {
  conceptuallyRepresentable: "Conceptual model",
  explicitlyFormalized: "Formal definition",
  mathematicallyVerified: "Mathematical verification",
  computationallyImplemented: "Computational implementation",
  executablyTested: "Executable tests",
  interactivelyDemonstrated: "Interactive demonstration",
  empiricallyOperationalized: "Empirical measurement definition",
  empiricallyValidated: "Empirical validation",
};

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function normalized(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

function documents(phenomena, benchmarks) {
  const entries = phenomena.records.map(record => ({
    id: record.id,
    name: record.name,
    intro: record.definition,
    domains: record.domains ?? [record.domain],
    metadata: (record.domains ?? [record.domain]).map(id => phenomena.domains[id]).join(", "),
    aliases: record.aliases ?? [],
    status: record.status,
    scope: record.coverageScope,
    coverage: record.coverage,
    reference: record.repositoryLead,
  }));
  for (const record of benchmarks.benchmarks) {
    entries.push({
      id: record.id,
      name: record.name,
      metadata: "Question",
      aliases: [],
      domains: ["questions"],
      status: record.status,
      scope: record.scope,
      coverage: {empiricallyValidated: record.empiricalValidation},
      reference: record.reference,
    });
  }
  for (const entry of entries) {
    entry.searchText = normalized([entry.id, entry.name, entry.intro, entry.metadata, ...entry.aliases].join(" "));
  }
  return entries;
}

function sourceLink(path) {
  const target = new URL(path, repoRoot);
  if (!localSource(target)) return null;
  const link = element("a", "Open repository source");
  link.href = markdownSource(target) ? readingUrl(target) : target;
  return link;
}

function result(entry) {
  const item = element("li");
  const identifier = element("p", `${entry.id} · ${entry.metadata}`);
  identifier.className = "entry-id";
  item.append(identifier, element("h2", entry.name));
  if (entry.intro) item.append(element("p", entry.intro));
  const detail = element("details");
  detail.append(element("summary", "Evidence and scope"));
  if (entry.status) detail.append(element("p", entry.status));
  if (entry.scope) detail.append(element("p", entry.scope));
  const coverage = element("dl");
  for (const [key, label] of Object.entries(coverageLabels)) {
    if (!Object.hasOwn(entry.coverage, key)) continue;
    const supported = entry.coverage[key];
    const disposition = supported === true ? "Recorded" : supported === false ? "No" : "Unassessed";
    coverage.append(element("dt", label), element("dd", disposition));
  }
  if (coverage.childElementCount) detail.append(coverage);
  const link = entry.reference && sourceLink(entry.reference);
  if (link) detail.append(link);
  item.append(detail);
  return item;
}

async function load(path) {
  const response = await fetch(new URL(path, repoRoot));
  if (!response.ok) throw new Error("Research registry unavailable");
  return response.json();
}

try {
  const [phenomena, benchmarks] = await Promise.all([
    load("research/PHENOMENA-REGISTRY.json"),
    load("research/relationship-benchmarks.json"),
  ]);
  const entries = documents(phenomena, benchmarks);
  for (const [id, name] of Object.entries(phenomena.domains)) {
    byId("entry-domains").append(new Option(name, id));
  }
  search.disabled = false;
  category.disabled = false;
  let matches = entries;
  let page = 0;

  function render() {
    const start = page * pageSize;
    const visible = matches.slice(start, start + pageSize);
    list.replaceChildren(...visible.map(result));
    status.textContent = matches.length
      ? `Showing ${start + 1}–${start + visible.length} of ${matches.length} entries`
      : "No entries match. Try a different term or category.";
    previous.disabled = page === 0;
    next.disabled = start + pageSize >= matches.length;
    previous.closest("nav").hidden = matches.length <= pageSize;
  }

  function filter() {
    const terms = normalized(search.value).split(/\s+/u).filter(Boolean);
    matches = entries.filter(entry =>
      (!category.value || entry.domains.includes(category.value))
      && terms.every(term => entry.searchText.includes(term)));
    page = 0;
    render();
  }

  search.addEventListener("input", filter);
  category.addEventListener("change", filter);
  for (const [button, step] of [[previous, -1], [next, 1]]) {
    button.addEventListener("click", () => {
      page += step;
      render();
      const firstHeading = list.querySelector("h2");
      firstHeading.tabIndex = -1;
      firstHeading.focus();
    });
  }
  filter();
} catch {
  status.replaceChildren("Could not load the research registries. Open the ", element("a", "question register"), ".");
  status.querySelector("a").href = "../docs/RELATIONSHIP-BENCHMARKS.md";
}
