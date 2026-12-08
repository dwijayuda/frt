export const labLink = location.protocol === 'file:' ? '' : import.meta.env.BASE_URL + 'evidence/';

export function appFooter(evidenceLink = ''): string {
  return '<footer class="site-footer"><span>Fictional agents. Conditional mathematical models.</span>' +
    (evidenceLink ? '<a href="' + evidenceLink + '">Evidence laboratory</a>' : '') + '</footer>';
}
