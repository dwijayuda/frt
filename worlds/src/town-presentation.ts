/** Presentation-only map presets. Venue indices retain their original model meanings. */
export const displayedActivity = (person: Readonly<{ activity: string }>, ownsPerspective = false) =>
  !ownsPerspective && person.activity === 'Attending an appointment' ? 'Spending personal time' : person.activity;

export const mapStyles = ['diagram', 'riverside', 'campus'] as const;
export type MapStyle = typeof mapStyles[number];
export const mapStyleLabels: Record<MapStyle, string> = {
  diagram: 'Diagram (original)', riverside: 'Riverside (art preview)', campus: 'Hill Campus (art preview)',
};
export function isMapStyle(value: string): value is MapStyle {
  return (mapStyles as readonly string[]).includes(value);
}
type ArtVenue = { readonly label: string; readonly asset: string | null; readonly shortLabel?: string };
type ArtMap = { readonly title: string; readonly venues: readonly ArtVenue[] };
export const artMaps: Record<Exclude<MapStyle,'diagram'>, ArtMap> = {
  riverside: {title:'Riverside District', venues:[
    {label:'Campus · University',shortLabel:'Campus',asset:'campus-hall'},
    {label:'Coworking · Workplace',shortLabel:'Studio',asset:'workplace'},
    {label:'Community Hall',shortLabel:'Hall',asset:'community-hall'},
    {label:'Garden Terrace · Recreation',shortLabel:'Terrace',asset:'garden-terrace'},
    {label:'Café · Public Square',shortLabel:'Café',asset:'cafe'},
    {label:'Online App',asset:null},
    {label:'Home (private context)',asset:null},
  ]},
  campus: {title:'Hill Campus', venues:[
    {label:'Lecture Hall · University',shortLabel:'Lecture Hall',asset:'library'},
    {label:'Studio · Workplace',shortLabel:'Studio',asset:'studio'},
    {label:'Club Hall · Community',shortLabel:'Club Hall',asset:'community-hall'},
    {label:'Amphitheater · Recreation',shortLabel:'Amphitheater',asset:'amphitheater'},
    {label:'Bookshop · Public Square',shortLabel:'Bookshop',asset:'bookshop'},
    {label:'Online App',asset:null},
    {label:'Home (private context)',asset:null},
  ]},
};
const portraitKeys = ['rina','nadia','kaito','lian','tessa','damar','vera','gio'] as const;
/** Stable placeholder appearance, not a model name, identity claim, or personality. */
export function portraitKey(id: number) {
  return portraitKeys[id % portraitKeys.length];
}
/** Pure geometry for an ordered group; no engine input other than group size. */
export function venuePositions(count: number, width: number, height: number, header: number) {
  const columns = Math.max(1, Math.min(count, Math.floor((width - 6) / (width < 130 ? 26 : 36))));
  const rows = Math.max(1, Math.ceil(count / columns));
  const step = Math.max(0, Math.min(37, (height - header) / rows));
  return Array.from({length:count}, (_,i)=>({
    x:(i % columns + .5) * width / columns,
    y:header + (Math.floor(i / columns) + .5) * step,
    size:Math.max(16, Math.min(29, step - 2)),
  }));
}
