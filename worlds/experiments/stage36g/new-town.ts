import { familyPlans } from '../../src/town-families.ts';
import type { TownReplacement } from './gallery.ts';

const models = [
  ['calendar', 'Calendar', 'Daily routines and dated public history.'],
  ['autonomy', 'Autonomous Life', 'Independent goals and limited knowledge.'],
  ['agreements', 'Commitments', 'Agreements, boundaries and civil decisions.'],
  ['families', 'Families', 'Households and caregiving.'],
  ['generations', 'Generations', 'Work, travel and family history across years.'],
] as const;

export function createTownChooser(root: HTMLElement, confirm: (replacement: TownReplacement) => void, keep: () => void) {
  const dialog = document.createElement('dialog');
  dialog.className = 'town-sheet town-chooser';
  dialog.setAttribute('aria-labelledby', 'new-town-title');
  dialog.innerHTML = `<div class="meeting-heading"><h2 id="new-town-title">New town</h2>
    <button type="button" class="keep-town" autofocus>Keep current town</button></div>
    <p class="current-town"></p>
    <form class="town-model-choice">
      <label for="town-model">Model</label><select id="town-model"></select>
      <p id="town-model-description"></p>
      <div class="town-family-plan" hidden>
        <label for="town-plan">Starting household plan</label><select id="town-plan">
          <option value="independent">Independent</option><option value="adoption">Consider adoption</option>
          <option value="birth">Consider parenthood by birth</option></select>
        <p>The plan is an initial preference. Placement and birth are subject to the existing rules.</p>
      </div>
      <button type="submit">Review replacement</button>
    </form>`;
  root.append(dialog);
  const model = dialog.querySelector<HTMLSelectElement>('#town-model')!;
  const plan = dialog.querySelector<HTMLSelectElement>('#town-plan')!;
  const details = dialog.querySelector<HTMLElement>('#town-model-description')!;
  const family = dialog.querySelector<HTMLElement>('.town-family-plan')!;
  for (const [value, label] of models) model.add(new Option(label, value));
  model.setAttribute('aria-describedby', details.id);
  function update() {
    family.hidden = model.value !== 'families';
    details.textContent = models.find(([value]) => value === model.value)?.[2] ?? '';
  }
  function dismiss() {
    dialog.close();
    keep();
  }
  model.addEventListener('change', update);
  dialog.querySelector('.keep-town')!.addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  dialog.querySelector('form')!.addEventListener('submit', event => {
    event.preventDefault();
    const choice = models.find(([value]) => value === model.value);
    if (!choice) return;
    const variant = choice[0];
    const familyPlan = familyPlans.find(value => value === plan.value) ?? 'independent';
    dialog.close();
    confirm(variant === 'families' ? { type: 'model', variant, familyPlan } : { type: 'model', variant });
  });
  return {
    close() { if (dialog.open) dialog.close(); },
    open(date: string, label: string, forked: boolean) {
      dialog.querySelector('.current-town')!.textContent = 'Current town · ' + label + ' · ' + date +
        (forked ? '. This session has two replay branches.' : '.');
      model.value = 'calendar';
      plan.value = 'independent';
      update();
      dialog.showModal();
    },
  };
}
