export const studyDestinations = [
  { id: 'social', title: 'Guided tutorial', icon: 'talk', hash: '#social' },
  { id: 'library', title: 'Library After Hours', icon: 'journal', hash: '#library' },
  { id: 'living', title: 'Living World', icon: 'leaf', hash: '#living' },
  { id: 'journey', title: 'Model Journey', icon: 'pin', hash: '#journey/signal' },
  { id: 'sandbox', title: 'Sandbox', icon: 'network', hash: '#sandbox' },
  { id: 'parallel', title: 'Parallel Worlds', icon: 'replay', hash: '#parallel' },
  { id: 'lab', title: 'Research Lab', icon: 'activity', hash: '#lab' },
  { id: 'theory', title: 'Theory', icon: 'journal', hash: '#theory' },
  { id: 'evidence', title: 'Evidence laboratory', icon: 'search', hash: '' },
  { id: 'atlas', title: 'Relationship Atlas', icon: 'search', hash: '#atlas' },
  { id: 'life-journeys', title: 'Life Journeys', icon: 'journal', hash: '#atlas/life-journeys' },
] as const;

export type Study = typeof studyDestinations[number]['id'];

type OfflineDocument = 'research' | 'evidence';
const offlineDocuments = new Map<OfflineDocument, string>();

function companion(name: OfflineDocument) {
  const open = offlineDocuments.get(name);
  if (open) return open;
  const content = document.querySelector<HTMLTemplateElement>('#offline-' + name)?.content.textContent?.trim();
  if (!content) return undefined;
  const bytes = Uint8Array.from(atob(content), char => char.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: 'text/html;charset=utf-8' }));
  offlineDocuments.set(name, url);
  return url;
}

export function openStudy(id: Study) {
  const item = studyDestinations.find(item => item.id === id)!;
  const documentName = id === 'evidence' ? 'evidence' : 'research';
  const offline = location.protocol === 'file:' ? companion(documentName) : undefined;
  const url = offline ?? new URL('./' + documentName + '/index.html', location.href).href;
  window.open(url + item.hash, '_blank', 'noopener');
}
