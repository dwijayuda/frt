/** Authored fictional scenario. Do not modify these rows in place after release. */
export const CAST_VERSION = 'riverside-adults-v1';
export const CAST_ART_VERSION = 'riverside-adults-art-v1-preview';
export const CAST_ART_BATCH_01 = 'riverside-adults-art-v2-preview';
export const CAST_ART_BATCH_02 = 'riverside-adults-art-v3-preview';
export const CAST_ART_BATCH_03 = 'riverside-adults-art-v4-preview';
export const CAST_ART_BATCH_04 = 'riverside-adults-art-v5-preview';
export const CAST_ART_BATCH_05 = 'riverside-adults-art-v6-preview';
export const CAST_ART_BATCH_06 = 'riverside-adults-art-v7-preview';
export const CAST_ART_BATCH_07 = 'riverside-adults-art-v8-preview';
export const CAST_ART_BATCH_08 = 'riverside-adults-art-v9-preview';
export const CAST_ART_BATCH_09 = 'riverside-adults-art-v10-preview';
export const CAST_ART_BATCH_10 = 'riverside-adults-art-v11-preview';
export const CAST_ART_BATCH_11 = 'riverside-adults-art-v12-preview';
export const CAST_ART_BATCH_12 = 'riverside-adults-art-v13-preview';
export const CAST_ART_REVISED = 'riverside-adults-art-v14-preview';
/** Append versions only; never edit a previously issued mapping. */
export const CAST_ART_VERSIONS = [
  CAST_ART_VERSION, CAST_ART_BATCH_01, CAST_ART_BATCH_02, CAST_ART_BATCH_03, CAST_ART_BATCH_04,
  CAST_ART_BATCH_05, CAST_ART_BATCH_06, CAST_ART_BATCH_07, CAST_ART_BATCH_08, CAST_ART_BATCH_09,
  CAST_ART_BATCH_10, CAST_ART_BATCH_11, CAST_ART_BATCH_12, CAST_ART_REVISED,
] as const;
export type CastArtVersion = typeof CAST_ART_VERSIONS[number];
export function isCastArtVersion(value:unknown): value is CastArtVersion {
  return CAST_ART_VERSIONS.some(v=>v===value);
}
const additions: Readonly<Record<CastArtVersion,readonly string[]>> = Object.freeze({
  [CAST_ART_VERSION]: [],
  [CAST_ART_BATCH_01]: ['mira','nara'],
  [CAST_ART_BATCH_02]: ['rani','arden'],
  [CAST_ART_BATCH_03]: ['gio','vera'],
  [CAST_ART_BATCH_04]: ['milo','luz'],
  [CAST_ART_BATCH_05]: ['teo','uma'],
  [CAST_ART_BATCH_06]: ['oli','quinn'],
  [CAST_ART_BATCH_07]: ['yara','nico'],
  [CAST_ART_BATCH_08]: ['paloma','rafi'],
  [CAST_ART_BATCH_09]: ['sana','wren'],
  [CAST_ART_BATCH_10]: ['remy','kira'],
  [CAST_ART_BATCH_11]: ['bram','elin'],
  [CAST_ART_BATCH_12]: ['taro','zuri'],
  [CAST_ART_REVISED]: [],
});

export const castArtKinds = ['portrait', 'walk', 'activities'] as const;
type ArtKind = typeof castArtKinds[number];
type ArtRevision = Readonly<{version: CastArtVersion; suffix: string; designs: Readonly<Partial<Record<ArtKind, readonly string[]>>>}>;
const artRevisions: readonly ArtRevision[] = [{
  version: CAST_ART_REVISED,
  suffix: '-r2',
  designs: {
    walk: [
      'nadia', 'kai', 'jun', 'lian', 'mira', 'nara', 'rani', 'arden', 'gio', 'vera', 'milo',
      'luz', 'teo', 'uma', 'oli', 'quinn', 'yara', 'nico', 'paloma', 'rafi',
    ],
    activities: [
      'mira', 'nara', 'rani', 'arden', 'gio', 'vera', 'milo', 'luz', 'teo', 'uma', 'oli', 'quinn',
      'yara', 'nico', 'paloma', 'rafi', 'sana', 'wren', 'remy', 'kira', 'bram', 'elin', 'taro', 'zuri',
    ],
  },
}];

/** Keep the stable design key independent of the files shipped in an artwork revision. */
export function castArtFilename(design: string, kind: ArtKind, version: CastArtVersion = CAST_ART_VERSION): string {
  const limit = CAST_ART_VERSIONS.indexOf(version);
  const revision = [...artRevisions].reverse().find(entry =>
    CAST_ART_VERSIONS.indexOf(entry.version) <= limit && entry.designs[kind]?.includes(design));
  return design + '-' + kind + (revision?.suffix ?? '') + '.png';
}

export function castArtFiles(version: CastArtVersion): string[] {
  return castArtKeys(version).flatMap(key => castArtKinds.map(kind => castArtFilename(key, kind, version)));
}
export const CURATED_MODEL = 'frt-town-curated-v1';
export const CONNECTED_MODEL = 'frt-town-connected-v1';
export const CALENDAR_MODEL = 'frt-town-calendar-v1';
export function isAuthoredModel(model:string){return model===CURATED_MODEL||model===CONNECTED_MODEL||model===CALENDAR_MODEL;}
export type ResidentProfile = Readonly<{
  id:number; key:string; name:string; age:number; pronouns:string; occupation:string; education:string;
  routine:0|1; morningDays:string; goal:string; appearance:string|null;
}>;
const rows = [
  [
    "Rina",
    27,
    "she/her",
    "Community planner",
    "Urban planning degree",
    "work",
    "1111100",
    "Finish a neighborhood garden project",
    "rina"
  ],
  [
    "Tessa",
    26,
    "she/her",
    "Research assistant",
    "Social science degree",
    "work",
    "1111100",
    "Develop her research skills",
    "tessa"
  ],
  [
    "Nadia",
    22,
    "she/her",
    "University student",
    "Design undergraduate",
    "study",
    "1111100",
    "Complete her design portfolio",
    "nadia"
  ],
  [
    "Kai",
    29,
    "he/him",
    "Designer",
    "Visual communication diploma",
    "work",
    "1111100",
    "Build an independent design practice",
    "kai"
  ],
  [
    "Jun",
    31,
    "he/him",
    "Software developer",
    "Computing degree",
    "work",
    "1111100",
    "Learn accessible interface design",
    "jun"
  ],
  [
    "Lian",
    34,
    "she/her",
    "Shop owner",
    "Business diploma",
    "work",
    "0111110",
    "Maintain a sustainable small business",
    "lian"
  ],
  [
    "Damar",
    32,
    "he/him",
    "Illustrator",
    "Illustration training",
    "work",
    "1110100",
    "Finish a collection of illustrations",
    "damar"
  ],
  [
    "Sora",
    25,
    "she/her",
    "Photographer",
    "Photography diploma",
    "work",
    "0011111",
    "Document everyday community life",
    "sora"
  ],
  [
    "Mira",
    24,
    "she/her",
    "Library assistant",
    "Library studies diploma",
    "work",
    "1111100",
    "Organize a reading club",
    null
  ],
  [
    "Nara",
    23,
    "she/her",
    "University student",
    "Environmental science undergraduate",
    "study",
    "1111100",
    "Study urban biodiversity",
    null
  ],
  [
    "Rani",
    38,
    "she/her",
    "Teacher",
    "Education degree",
    "work",
    "1111100",
    "Develop inclusive learning materials",
    null
  ],
  [
    "Arden",
    28,
    "he/him",
    "Architectural technician",
    "Technical diploma",
    "work",
    "1111100",
    "Improve practical drafting skills",
    null
  ],
  [
    "Gio",
    21,
    "he/him",
    "University student",
    "Engineering undergraduate",
    "study",
    "1111100",
    "Finish a team prototype",
    null
  ],
  [
    "Vera",
    42,
    "she/her",
    "Part-time student",
    "Returning adult learner, accounting certificate",
    "study",
    "1010100",
    "Complete an accounting qualification",
    null
  ],
  [
    "Milo",
    33,
    "he/him",
    "Baker",
    "Vocational baking training",
    "work",
    "1111110",
    "Develop a seasonal menu",
    null
  ],
  [
    "Luz",
    30,
    "she/her",
    "Landscape technician",
    "Horticulture diploma",
    "work",
    "1111100",
    "Improve community planting plans",
    null
  ],
  [
    "Teo",
    24,
    "he/him",
    "Apprentice carpenter",
    "Vocational apprenticeship",
    "work",
    "1111100",
    "Master furniture joinery",
    null
  ],
  [
    "Uma",
    35,
    "she/her",
    "Ceramic artist",
    "Studio training",
    "work",
    "0111101",
    "Build a new ceramics collection",
    null
  ],
  [
    "Oli",
    20,
    "he/him",
    "University student",
    "Media undergraduate",
    "study",
    "1111100",
    "Develop a student publication",
    null
  ],
  [
    "Quinn",
    37,
    "they/them",
    "Editor",
    "Literature degree",
    "work",
    "1111100",
    "Edit a local history anthology",
    null
  ],
  [
    "Yara",
    28,
    "she/her",
    "Lab technician",
    "Laboratory science diploma",
    "work",
    "1111100",
    "Complete additional safety training",
    null
  ],
  [
    "Nico",
    46,
    "he/him",
    "Bookshop manager",
    "Retail management experience",
    "work",
    "0111110",
    "Create a community book exchange",
    null
  ],
  [
    "Paloma",
    52,
    "she/her",
    "Community educator",
    "Adult education qualification",
    "work",
    "1011100",
    "Develop a workshop series",
    null
  ],
  [
    "Rafi",
    26,
    "he/him",
    "IT support technician",
    "Networking certificate",
    "work",
    "1111100",
    "Earn a systems certification",
    null
  ],
  [
    "Sana",
    29,
    "she/her",
    "Graduate student",
    "Public health postgraduate",
    "study",
    "1111100",
    "Complete her thesis",
    null
  ],
  [
    "Wren",
    39,
    "they/them",
    "Garden coordinator",
    "Horticulture training",
    "work",
    "1110110",
    "Improve the shared garden",
    null
  ],
  [
    "Remy",
    22,
    "he/him",
    "University student",
    "Economics undergraduate",
    "study",
    "1111100",
    "Learn quantitative methods",
    null
  ],
  [
    "Kira",
    31,
    "she/her",
    "Translator",
    "Language studies degree",
    "work",
    "1110100",
    "Translate a short story collection",
    null
  ],
  [
    "Bram",
    54,
    "he/him",
    "Facilities technician",
    "Electrical trade qualification",
    "work",
    "1111100",
    "Maintain safe community facilities",
    null
  ],
  [
    "Elin",
    44,
    "she/her",
    "Part-time student",
    "Returning adult learner, digital design",
    "study",
    "0101000",
    "Learn digital publishing",
    null
  ],
  [
    "Taro",
    36,
    "he/him",
    "Café owner",
    "Hospitality training",
    "work",
    "0111110",
    "Improve the café's service",
    null
  ],
  [
    "Zuri",
    27,
    "she/her",
    "Archivist",
    "Information science degree",
    "work",
    "1111100",
    "Digitize neighborhood records",
    null
  ]
] as const;
export const residentCast: readonly ResidentProfile[] = Object.freeze(rows.map((r,id)=>Object.freeze({
  id,key:r[0].toLowerCase(),name:r[0],age:r[1],pronouns:r[2],occupation:r[3],education:r[4],
  routine:r[5]==='study'?0 as const:1 as const,morningDays:r[6],goal:r[7],appearance:r[8],
})));
export function profileFor(model:string,id:number): ResidentProfile|undefined {
  return isAuthoredModel(model)?residentCast[id]:undefined;
}
export function hasMorningCommitment(id:number,day:number):boolean {
  return residentCast[id]?.morningDays[day%7]==='1';
}
/** A cumulative, pinned presentation mapping; independent of all behavioral draws. */
export function castAppearance(id:number,version:CastArtVersion=CAST_ART_VERSION):string|null {
  const p=residentCast[id];
  if(!p)return null;
  const index=CAST_ART_VERSIONS.indexOf(version);
  if(index<0)throw Error('Unknown art version');
  return p.appearance??(CAST_ART_VERSIONS.slice(0,index+1).some(v=>additions[v].includes(p.key))?p.key:null);
}
export function castArtKeys(version:CastArtVersion):string[] {
  return residentCast.map(p=>castAppearance(p.id,version)).filter((key):key is string=>key!==null);
}
export function castRecordFields(model:string,config:{castArtVersion?:CastArtVersion}={}) {
  return isAuthoredModel(model)?{castVersion:CAST_VERSION,artVersion:config.castArtVersion??CAST_ART_VERSION}:{};
}
export function validateCastRecord(record:{model:string;castVersion?:unknown;artVersion?:unknown;config?:{castArtVersion?:unknown}}) {
  if(isAuthoredModel(record.model)&&(record.castVersion!==CAST_VERSION||!isCastArtVersion(record.artVersion)||
    record.artVersion!==(record.config?.castArtVersion??CAST_ART_VERSION)))
    throw Error('Unsupported or inconsistent curated resident/art version');
}
