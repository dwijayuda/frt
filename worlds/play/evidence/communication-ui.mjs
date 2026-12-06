import {
  consistentCommunicationWorlds, sameCommunicationEvidence, traceCommunication,
} from "./communication.mjs";

const $ = id => document.getElementById(id);
const topics = [
  "Nia asks about the telescope. Rafi says the mount is ready.",
  "Nia asks which tools are needed. Rafi says the workshop has a spare wrench.",
  "Nia asks when the courtyard is free. Rafi says the schedule is on the noticeboard.",
];
const detail = "Rafi volunteers that they are comfortable helping with the equipment.";
let turns = [];
let cursor = 0;
let withdrawn = null;

function option(text, value) {
  const item = document.createElement("option");
  item.textContent = text;
  item.value = value;
  return item;
}

function row(text) {
  const item = document.createElement("li");
  item.textContent = text;
  return item;
}

function update() {
  const past = turns.slice(0, cursor);
  const a = traceCommunication(past, 0);
  const b = traceCommunication(past, 1);
  const view = $("comm-view").value;
  $("comm-hidden").hidden = view === "observer";
  $("comm-rival-card").hidden = view !== "researcher";
  $("comm-private-title").textContent = view === "researcher" ?
    "Changes in private inclination" : "Rafi's private state in the active model";
  const labels = ["Attracted", "Friendly", "Available", "Comfortable"];
  for (const [id, path] of [["comm-private-a", a], ["comm-private-b", b]]) {
    $(id).replaceChildren(...labels.map((name, i) => row(name + ": " + (path.state[i] ? "yes" : "no"))));
  }
  const history = a.events.map((event, i) => {
    const turn = past[i];
    if (!event) return row("Turn " + (i + 1) + " · No reply observed.");
    const medium = event.channel === "text" ? "Text" : "In person";
    const time = event.delayed ? "Delayed reply" : "Prompt reply";
    const link = event.parent === null ? "" : " Follow-up to turn " + (event.parent + 1) + ".";
    return row("Turn " + (i + 1) + " · " + medium + " · " + time + "." + link + " " +
      topics[turn.topic] + (event.disclosed ? " " + detail : ""));
  });
  $("comm-history").replaceChildren(...history);
  const candidates = consistentCommunicationWorlds(past, a.events);
  const agree = a.events.every((event, i) => sameCommunicationEvidence(event, b.events[i]));
  const comparison = agree ? "Both rival histories agree." : "The rival histories differ.";
  $("comm-result").textContent = past.length
    ? comparison + " " + candidates + " initial-state and rule combinations fit this trace."
    : "Choose a topic and try a turn.";
  if (withdrawn) $("comm-result").textContent += " " + withdrawn + " ended participation.";
  $("comm-cursor").max = turns.length;
  $("comm-cursor").value = cursor;
  $("comm-cursor-text").textContent = "Turn " + cursor + " of " + turns.length;
  $("comm-advance").disabled = Boolean(withdrawn);
  $("comm-withdraw-nia").disabled = Boolean(withdrawn);
  $("comm-withdraw-rafi").disabled = Boolean(withdrawn);
  const parent = Number($("comm-parent").value);
  const possibleParents = past.flatMap((_, i) => a.events[i] ? [option("Turn " + (i + 1), i)] : []);
  $("comm-parent").replaceChildren(option("New topic", -1), ...possibleParents);
  if ([...$("comm-parent").options].some(o => Number(o.value) === parent)) $("comm-parent").value = parent;
}

$("comm-advance").addEventListener("click", () => {
  if (withdrawn) return;
  const prior = Number($("comm-parent").value);
  turns = turns.slice(0, cursor);
  turns.push({topic: Number($("comm-topic").value), parent: prior >= 0 ? prior : null,
    channel: $("comm-channel").value, sent: $("comm-send").checked, reply: $("comm-reply").checked,
    share: $("comm-share").checked, inScope: $("comm-scope").checked});
  cursor = turns.length;
  update();
});
$("comm-cursor").addEventListener("input", () => { cursor = Number($("comm-cursor").value); update(); });
$("comm-view").addEventListener("change", update);
for (const [id, name] of [["comm-withdraw-nia", "Nia"], ["comm-withdraw-rafi", "Rafi"]]) {
  $(id).addEventListener("click", () => { withdrawn = name; update(); });
}
$("comm-reset").addEventListener("click", () => { turns = []; cursor = 0; withdrawn = null; update(); });
update();
