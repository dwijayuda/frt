import { inquirySettings } from '../../src/town-inquiry.ts';
import type { InquiryResult, PublicMeeting } from '../../src/town-inquiry.ts';
import { calendarClock } from '../../src/town-lighting.ts';
import type { TownSession } from '../town-presenter/contract.ts';

function meetingList(label: string, rows: readonly PublicMeeting[]) {
  const section = document.createElement('section');
  const heading = document.createElement('h3');
  heading.textContent = label;
  section.append(heading);
  if (rows.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'No public first meetings in this window.';
    section.append(empty);
    return section;
  }
  const list = document.createElement('ol');
  for (const { tick, text } of rows) {
    const item = document.createElement('li');
    const date = document.createElement('span');
    date.textContent = calendarClock(tick);
    item.append(date, text);
    list.append(item);
  }
  section.append(list);
  return section;
}

const equalMeetings = ({ current, alternate }: InquiryResult) => current.length === alternate.length &&
  current.every(({ tick, text }, index) => tick === alternate[index].tick && text === alternate[index].text);

export function createMeetingInquiry(dialog: HTMLDialogElement, session: TownSession, restore: () => void) {
  const title = dialog.querySelector('h2')!;
  const description = dialog.querySelector('#meeting-description')!;
  const form = dialog.querySelector('form')!;
  const setting = dialog.querySelector('select')!;
  const submit = form.querySelector('button')!;
  const status = dialog.querySelector('.meeting-status')!;
  const results = dialog.querySelector('.meeting-results')!;
  setting.add(new Option('Choose a setting', ''));
  for (const choice of inquirySettings) setting.add(new Option(choice.label, choice.offer));

  function close(returnFocus = true) {
    if (!dialog.open) return;
    session.closeInquiry();
    results.replaceChildren();
    status.textContent = '';
    dialog.close();
    if (returnFocus) restore();
  }

  dialog.querySelector('.meeting-return')!.addEventListener('click', () => close());
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const choice = inquirySettings.find(choice => choice.offer === setting.value);
    if (!choice || submit.disabled) return;
    submit.disabled = setting.disabled = true;
    results.replaceChildren();
    status.textContent = 'Comparing public first meetings…';
    session.compareInquiry(choice.offer, reply => {
      submit.disabled = setting.disabled = false;
      if ('failed' in reply) {
        status.textContent = 'The comparison could not finish. Your town is paused.';
        return;
      }
      const result = reply.result;
      if (result.window === 'ended') {
        status.textContent = 'This replay has ended. There are no future slots to compare.';
        return;
      }
      const period = calendarClock(result.from) + ' through ' + calendarClock(result.until) + '.';
      status.textContent = [
        period,
        result.window === 'truncated' ? 'This window ends at the replay limit.' : '',
        equalMeetings(result) ? 'Both paths show the same public first meetings.' : '',
      ].filter(Boolean).join(' ');
      results.replaceChildren(meetingList('Current path', result.current),
        meetingList(choice.venue === null ? 'Same setting' : choice.label + ' offered', result.alternate));
    });
  });

  return {
    close,
    open() {
      const resident = session.openInquiry();
      if (!resident) return;
      title.textContent = 'Who might ' + resident.name + ' meet?';
      description.textContent = 'Paused at ' + calendarClock(resident.tick) +
        '. Compare public first meetings over the next six days. Residents choose their own activities.';
      submit.disabled = setting.disabled = false;
      setting.value = '';
      dialog.showModal();
    },
  };
}
