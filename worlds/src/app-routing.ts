export const townSections = {
  town: ['Town', 'home'],
  residents: ['Residents', 'people'],
  relationships: ['Relationships', 'network'],
  events: ['Events', 'history'],
  research: ['Research Desk', 'book'],
} as const;

export type TownSection = keyof typeof townSections;

export function townSectionFromHash(value?: string): TownSection {
  return value && Object.hasOwn(townSections, value) ? value as TownSection : 'town';
}

export const researchMenu = [
  ['journey', 'Journey', 'people'], ['living', 'Living World', 'people'],
  ['sandbox', 'Sandbox', 'network'], ['parallel', 'Parallel Worlds', 'compare'],
  ['lab', 'Research Lab', 'flask'], ['theory', 'Theory', 'book'],
] as const;

export type ResearchPage = typeof researchMenu[number][0] | 'story' | 'social' | 'library' | 'atlas';
export type ResearchRoute = {page: ResearchPage; detail?: string};
type Route = {page: 'town'; section: TownSection} | ResearchRoute;

export function resolveRoute(hash: string): Route {
  const [part, detail] = hash.replace(/^#/, '').split('/');
  const page = part === 'story' || part === 'social' || part === 'library' || part === 'atlas' ? part :
    researchMenu.find(([id]) => id === part)?.[0];
  return page ? {page, detail} : {page: 'town', section: townSectionFromHash(part === 'town' ? detail : undefined)};
}
