import {consumeOffers, evidenceFlags, evidenceMass, visibleLinks} from "./release-models.mjs";

const $ = id => document.getElementById(id);
const turns = [
  "Ren says the workshop starts at nine.",
  "Anika asks whether the courtyard is open.",
  "Ren corrects the start time to ten.",
  "Jo answers Anika’s question about the courtyard.",
];
const annotated = [
  {parent: 0, child: 2, kind: "Correction"},
  {parent: 1, child: 3, kind: "Reply"},
];
function showGraph() {
  const visible = $("release-hide").checked ? [0, 2, 3] : [0, 1, 2, 3];
  const incoming = new Map(visibleLinks(visible, annotated).map(edge => [edge.child, edge]));
  $("release-graph").replaceChildren(...visible.map(index => {
    const row = document.createElement("li");
    const link = incoming.get(index);
    row.textContent = "Turn " + (index + 1) + " · " + turns[index] +
      (link ? " " + link.kind + " linked to turn " + (link.parent + 1) + "." : "");
    return row;
  }));
  $("release-link-count").textContent = incoming.size + (incoming.size === 1 ?
    " visible link" : " visible links");
}

function showEvidence() {
  const mode = $("release-origin").value;
  const copies = [[0, true], [mode === "distinct" ? 1 : 0, mode !== "conflict"]];
  const flags = evidenceFlags([0, 1], copies);
  if (flags.some(([yes, no]) => yes && no)) {
    $("release-mass").textContent = "Abstain · copies from one source disagree.";
    return;
  }
  const [yes, no] = evidenceMass(flags);
  $("release-mass").textContent = "Model-implied task probability " + yes + "/" + (yes + no);
}

const parties = ["Ren", "Anika", "Jo", "Kit"];
const offers = [[0, 1, 0], [0, 2, 0], [1, 3, 0]];
function showSchedule() {
  const order = $("release-order").value === "earliest" ? [0, 1, 2] : [1, 2, 0];
  const active = [!$("release-exit").checked, true, true, true];
  const grants = (agent, left, right) =>
    !($("release-scope").checked && agent === 2 && left === 0 && right === 2);
  const {accepted} = consumeOffers(order.map(id => offers[id]), [1, 1, 1, 1], active, grants);
  $("release-plan").textContent = accepted.length ?
    accepted.map(pair => pair.map(i => parties[i]).join(" and ")).join(" · ") :
    "No offer satisfies both grants and the available slots.";
}

for (const id of ["release-hide", "release-origin", "release-order", "release-exit", "release-scope"]) {
  $(id).addEventListener("change", () => { showGraph(); showEvidence(); showSchedule(); });
}
showGraph();
showEvidence();
showSchedule();
