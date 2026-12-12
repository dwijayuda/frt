import {policies, traits, venues} from '../../town.ts';
import type {Policy} from '../../town.ts';
import {escape} from '../../shared/markup.ts';
import {places, districtLabels} from '../../town-geography.ts';
import {mapStyleLabels} from '../../town-presentation.ts';
import type {MapStyle} from '../../town-presentation.ts';
import {townHeader} from '../../town-screens.ts';
import {labLink} from '../../app-shell.ts';

const venueIcons = ['▤', '▥', '✿', '◒', '⊙', '◈', '⌂'];
export const policyLabel: Record<Policy, string> = {mixed:'Mixed policies', similarity:'Similarity', preference:'Preference matching',
  upward:'Upward status', reciprocal:'Reciprocal effort', exchange:'Status exchange', opportunity:'Opportunity constrained'};
const options = (values: readonly string[], title: (id: string) => string = id => id) =>
  values.map(value => '<option value="' + value + '">' + escape(title(value)) + '</option>').join('');
export function townLayout(mapStyle: MapStyle) {
  return `<main id="workspace" class="town" data-town-map-style="${mapStyle}" tabindex="-1">
    ${townHeader()}
    <h1 class="town-page-title" tabindex="-1">Living Town</h1>
    <div class="town-toolbar">
      <div class="town-clock"><span aria-hidden="true">◷</span><strong data-town-clock></strong><span class="town-clock-status" data-town-running role="status">Live simulation</span><span class="town-branch-label" data-town-branch-label hidden></span></div>
      <div class="town-controls" role="group" aria-label="Simulation playback"><button type="button" data-town="pause"></button>
      <label><span class="town-speed-label">Speed</span> <select data-town-speed><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select></label>
      <button type="button" data-town="step">Next moment</button>
      <button type="button" data-town="restart">Restart</button></div>
      <p class="town-history-notice" data-town-history-notice hidden>Recorded history is read-only. Return to the present to continue, or explicitly branch from the recorded date.</p>
    </div>
    <details class="town-time-disclosure" data-town-time-disclosure hidden open><summary data-town-time-summary>Calendar &amp; recorded history</summary>
    <div class="town-time-tools">
    <form class="town-controls town-calendar-controls" data-town-calendar-run hidden>
      <label>Target date <input type="date" name="date" required data-town-target-date></label>
      <button type="submit" data-town-calendar-advance>Advance to date</button>
      <details class="town-event-stop"><summary>Advance options</summary><label>Target daypart <select name="phase" data-town-target-phase><option value="0">Morning</option><option value="1">Afternoon</option><option value="2">Evening</option><option value="3">Night</option></select></label><label>Stop early at <select name="event"><option value="">Date only</option><option value="birthday">Public birthday</option><option value="meeting">Public first meeting</option><option value="formation">Public relationship begins</option><option value="separation">Public relationship ends</option></select></label></details>
      <button type="button" data-town="cancel-calendar" hidden>Cancel advance</button>
      <small role="status" data-town-calendar-status></small>
    </form>
    <details class="town-history-drawer" data-town-history-drawer hidden><summary>Explore recorded history</summary>
    <form class="town-controls town-calendar-controls" data-town-history-controls>
      <label>Recorded date <input type="date" name="date" required data-town-history-date></label>
      <label>Daypart <select name="phase"><option value="0">Morning</option><option value="1">Afternoon</option><option value="2">Evening</option><option value="3">Night</option></select></label>
      <button type="submit">Inspect date</button>
      <button type="button" data-town="return-present" hidden>Return to present</button>
      <button type="button" data-town="fork-history" hidden>Branch from this date</button>
      <button type="button" data-town="swap-history" hidden></button>
      <small role="status" data-town-history-status></small>
    </form></details>
    </div></details>
    <div class="town-layout" data-town-screen="town">
      <section class="town-map-panel" aria-labelledby="town-map-title">
        <div class="town-map-style"><h2 id="town-map-title" data-town-map-name>Venue diagram</h2>
          <span data-town-map-summary-slot></span>
          <div class="town-map-options"><span data-town-population></span><span data-town-cast-label class="town-cast-label"></span>
            <label data-town-district-picker><span class="town-map-style-label">District</span>
              <select aria-label="District map style" data-town-map-style-picker>${(['riverside','campus'] as const).map(id => `<option value="${id}">${mapStyleLabels[id]}</option>`).join('')}</select>
            </label>
            <button type="button" data-town="return-district" hidden>Return to district</button>
            <button type="button" data-town="zoom" aria-pressed="false" hidden>Zoom map</button>
          </div>
        </div>
        <div class="town-map-viewport"><div class="town-map">
          <img class="town-local-plate" alt="" hidden>
          ${venues.map((name, i) => `<section class="town-room town-room-${i}" aria-label="${name}"><h3><span aria-hidden="true">${venueIcons[i]}</span> <span data-town-venue-label>${name}</span><span data-town-venue-short aria-hidden="true"></span><span class="town-room-count" hidden></span></h3><img class="town-venue-art" alt="" hidden></section>`).join('')}
          <div class="town-cast" role="group" aria-label="Town residents"></div>
          <span class="town-district-entry" data-town-district-entry hidden></span>
          <img class="town-bridge-foreground" alt="" aria-hidden="true" hidden>
        </div></div>
        <div class="town-map-key"><span><i></i> Tap a resident to see what they’re doing.</span><label>Find a resident <select data-town-resident aria-label="Find a resident"></select></label><button type="button" data-town="locate" hidden>Locate on map</button></div>
        <div class="town-map-notes"><p class="town-connected-summary" data-town-connected-summary hidden></p><small id="town-map-zoom-hint" data-town-map-zoom-hint hidden>Zoom in to tap residents on the map.</small><small data-town-locate-status hidden role="status"></small></div>
      </section>
      <aside class="town-sidebar" aria-label="Town observation">
        <div class="town-panel-anchor" data-town-inspector-slot="town"></div>
        <section class="town-inspector" hidden><div class="town-inspect-heading"><img class="town-inspector-portrait" alt="" hidden><div class="town-inspector-identity"><h2 data-town-name>Resident</h2><p class="town-inspector-role" data-town-inspector-role hidden></p></div><button type="button" data-town="close" aria-label="Close resident inspector">×</button></div>
          <div data-town-inspect></div>
          <p data-town-follow-context class="town-follow-context" role="status" hidden></p>
          <div class="town-inspect-controls">
            <button type="button" data-town="follow" aria-pressed="false">Follow resident</button>
            <button type="button" data-town="perspective" aria-pressed="false">View as resident</button>
          </div>
        </section>
        <section class="town-art-timeline" aria-labelledby="town-art-timeline-title" aria-describedby="town-art-timeline-scope" hidden><div class="town-timeline-heading"><h3 id="town-art-timeline-title">Event Timeline</h3><small class="town-timeline-scope" id="town-art-timeline-scope" data-town-timeline-scope>Town-wide public events</small><a href="#town/events" data-route>View public event log</a></div><ol data-town-art-timeline tabindex="0" aria-label="Recent public moments"></ol></section>
        <section class="town-feed"><h2 data-town-feed-heading>Around town</h2><ol data-town-feed></ol></section>
        <div class="town-panel-anchor" data-town-feed-slot="town"></div>
        <section class="town-guide" aria-labelledby="town-guide-title">
          <h2 id="town-guide-title" data-town-lesson></h2>
          <p data-town-hint></p><button type="button" data-town="guide"></button>
        </section>
        <section class="town-discovery" data-town-discovery hidden></section>
      </aside>
    </div>
    <section class="town-screen" data-town-screen="residents" aria-label="Residents" hidden>
      <h2 id="town-residents-title" tabindex="-1" data-town-screen-title>Residents</h2>
      <div class="town-resident-spread">
        <ul class="town-directory" data-town-directory aria-label="Residents"></ul>
        <div class="town-screen-stack">
          <div data-town-inspector-slot="residents"></div>
          <nav class="town-perspective-nav" aria-label="Resident perspective" hidden>
            <button type="button" data-town="overview" aria-pressed="true">Overview</button>
            <button type="button" data-town="journal" aria-pressed="false">Journal</button>
          </nav>
          <div data-town-feed-slot="residents"></div>
          <section class="town-journal" aria-label="Journal" hidden>
            <h3 id="town-journal-title" tabindex="-1">Journal</h3><div class="town-record-context" data-town-journal-context hidden><strong data-town-journal-owner></strong><span data-town-journal-cutoff></span><p>Recorded moments known to this resident, not a transcript of private thoughts. Scheduled appointments are plans, not completed activities.</p></div><label data-town-journal-filter-control hidden><span id="town-journal-filter-label">Known event type</span> <select aria-labelledby="town-journal-filter-label" data-town-journal-filter><option value="">All known events</option><option value="appointment">Appointments</option><option value="appointment-revision">Appointment changes</option><option value="interest">My expressed interest</option><option value="refusal">Responses to invitations</option><option value="friendship">Friendships</option><option value="growth">Development</option><option value="activity">Activities</option><option value="arrival">Arrivals</option><option value="birthday">Birthdays</option></select></label><div data-town-journal></div>
          </section>
          <p data-town-no-resident hidden>Choose a resident to see their current activity.</p>
        </div>
      </div>
    </section>
    <section class="town-screen" data-town-screen="relationships" aria-label="Relationships" hidden>
      <h2 tabindex="-1" data-town-screen-title>Relationships</h2>
      <div class="town-pair-picker"><label>Resident <select data-town-relation-resident></select></label>
        <label>Connection <select data-town-counterpart></select></label><label data-town-relationship-scope-control hidden><span id="town-relationship-scope-label">History perspective</span> <select aria-labelledby="town-relationship-scope-label" data-town-relationship-scope><option value="observer">Public record</option><option value="resident">Resident’s known history</option></select></label></div>
      <div class="town-relationship-paper" data-town-relationship></div>
    </section>
    <section class="town-screen" data-town-screen="events" aria-label="Events" hidden>
      <h2 tabindex="-1" data-town-screen-title>Events</h2>
      <label data-town-event-filter-control hidden><span id="town-event-filter-label">Event type</span> <select aria-labelledby="town-event-filter-label" data-town-event-filter><option value="">All public events</option><option value="birthday">Birthdays</option><option value="meeting">First meetings</option><option value="friendship">Friendships</option><option value="formation">Relationships begin</option><option value="separation">Relationships end</option><option value="arrival">Public arrivals</option><option value="activity">Public activities</option><option value="conflict">Conflicts</option><option value="repair">Repairs</option></select></label><label data-town-place-filter-control hidden><span id="town-place-filter-label">Public place</span> <select aria-labelledby="town-place-filter-label" data-town-place-filter><option value="">All places</option>${places.filter(p=>p.exposure==='public').map(p=>`<option value="${escape(p.id)}">${escape(districtLabels[p.district]+' · '+p.label)}</option>`).join('')}</select></label>
      <div class="town-journal" data-town-event-log></div>
    </section>
    <section class="town-lab town-screen" data-town-screen="research" aria-label="Research Desk" hidden>
      <h2 tabindex="-1" data-town-screen-title>Research Desk</h2>
      <div class="town-lab-body">
      <section class="town-what-if" aria-label="What-if replay">
        <h3>What-if replay</h3>
        <div data-town-fork></div>
        <div class="town-records">
          <button type="button" data-town="fork">Fork current town</button>
          <button type="button" data-town="swap" hidden>Switch branch</button>
          <button type="button" data-town="compare" hidden>Compare next 24 slots</button>
          <button type="button" data-town="cancel-comparison" hidden>Cancel comparison</button>
        </div>
        <div class="town-comparison-result" data-town-pair aria-live="polite"></div>
        <p role="status" data-town-status></p>
        <div class="town-records town-transfer">
          <button type="button" data-town="export">Export replay</button>
          <label>Import town replay <input type="file" accept=".json,application/json" data-town-import></label><button type="button" data-town="cancel-import" hidden>Cancel replay import</button>
        </div>
      </section>
      <section class="town-research-settings" aria-label="Study the active town">
      <h3>Study the active town</h3>
      <label>Research resident <select data-town-research-resident></select></label>
      <div data-town-inspector-slot="research" hidden></div>
      <div><button type="button" data-town="diagram">Open venue diagram</button></div>
      <p class="town-art-notice" data-town-art-notice hidden></p>
      <details class="town-scene-tools" hidden><summary>Painted scene calibration</summary><p>Load a local landscape and its layout JSON. Art previews do not enter the replay.</p><label>Landscape image <input type="file" data-town-plate accept="image/png,image/webp,image/jpeg"></label><label>Scene layout JSON <input type="file" data-town-layout accept=".json,application/json"></label><div><button type="button" data-town="load-plate">Preview painted scene</button> <button type="button" data-town="clear-plate">Clear painted scene</button></div><p role="status" data-town-plate-status></p></details>
      <p>All inhabitants and parameters are synthetic. Researcher view reveals hidden simulation state.</p>
      <p>Active model: <strong data-town-model></strong></p><button type="button" data-town="calendar-start">Start Calendar &amp; Life History preview</button><p>Start a new town with a civil calendar, resident journals and recorded history. Export the active replay before starting over.</p><button type="button" data-town="connected-start">Start Connected Districts preview</button><p>Start a new town with autonomous travel between Riverside and Hill Campus.</p><button type="button" data-town="curated-start">Start Coherent Residents preview</button><p>32 authored adults; installed artwork is versioned and any missing illustration is explicitly labeled. Starts a new town; export first if needed. Legacy experiments remain unchanged.</p><button type="button" data-town="legacy-start">Start legacy v3 experiment</button><button type="button" data-town="emotional-start">Start new Emotional Lives (v4) town</button><p>Starts a new town with the current seed, discarding the active branches. Export first if needed. Affect is experimental and does not alter romantic decisions.</p><button type="button" data-town="social-life-start">Start new Social Lives (v5) town</button><label><input type="checkbox" data-town-life-choices> Enable optional quiet-time choices in new v5 town</label><p>v5 tracks private memories and modeled contact gaps; the optional choice changes discretionary activity, never consent.</p>
      <label><input type="checkbox" data-town-research> Show synthetic private state</label>
      <details data-town-appointment-editor hidden><summary>Change a scheduled activity</summary>
        <form data-town-schedule>
          <p data-town-schedule-note></p>
          <label>Scheduled activity <select name="activity" data-town-schedule-choice></select></label>
          <label>New date <input type="date" name="date" data-town-schedule-date></label>
          <label>New daypart <select name="phase"><option value="0">Morning</option><option value="1">Afternoon</option><option value="2">Evening</option><option value="3">Night</option></select></label>
          <button name="change" value="reschedule">Reschedule</button>
          <button name="change" value="cancel">Cancel future occurrences</button>
          <p role="status" data-town-schedule-status></p>
        </form>
      </details>
      <details><summary>Contextual measures</summary><div data-town-metrics></div></details>
      <form data-town-influence>
        <h3>Influence the selected resident</h3>
        <label>Development area <select name="trait">${options(traits)}</select></label>
        <button name="action" value="encourage">Encourage development</button>
        <button name="action" value="set">Raise actual trait by one unit</button>
        <label>Social opportunity <select name="venue"><option value="">Usual options</option>${[2,3,4,5].map(i => '<option value="' + i + '">' + venues[i] + '</option>').join('')}</select></label>
        <button name="action" value="opportunity">Offer opportunity</button>
        <p>Encouragement changes an agent’s options. A direct trait intervention changes actual qualities while leaving existing observations untouched.</p>
      </form>
      <form data-town-experiment>
        <h3>Compare mechanisms across seeds</h3>
        <label>Rival policy <select name="policy">${options(policies, id => policyLabel[id as Policy])}</select></label>
        <label>Rival access <select name="access"><option value="open">Open venues</option><option value="grouped">Group-constrained</option></select></label>
        <label><input type="checkbox" name="adaptation" checked> Rival preferences adapt</label>
        <button>Run eight paired seeds</button>
      </form>
      <div data-town-results></div>
      </section>
      <nav class="town-research-library" aria-label="FRT worlds and models">
        <a href="#atlas/life-journeys" data-route>Life Journeys</a>
        <a href="#atlas" data-route>Relationship Atlas</a>
        <a href="#social" data-route>Guided tutorial</a><a href="#library" data-route>Library After Hours</a>
        <a href="#living" data-route>Living World</a><a href="#journey/signal" data-route>Model Journey</a>
        <a href="#sandbox" data-route>Sandbox</a><a href="#parallel" data-route>Parallel Worlds</a>
        <a href="#lab" data-route>Research Lab</a><a href="#theory" data-route>Theory</a>
        ${labLink ? `<a href="${labLink}">Evidence laboratory</a>` : ''}
      </nav>
      </div>
    </section>
  </main>`;
}
