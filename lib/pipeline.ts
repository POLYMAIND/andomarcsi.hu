// Értékes érdeklődők pipeline-ja az adminban (mentorprogram).
export const STAGES = [
  { key: 'uj', label: 'Új', short: 'Új', hint: 'Még nem kerestem' },
  { key: 'kapcsolat', label: 'Felvettem a kapcsolatot', short: 'Kapcsolat', hint: 'Hívtam / írtam' },
  { key: 'ajanlat', label: 'Ajánlat, egyeztetés', short: 'Ajánlat', hint: 'Ajánlat kint, döntésre vár' },
  { key: 'nyert', label: 'Megnyert', short: 'Megnyert', hint: 'Igent mondott' },
  { key: 'elveszett', label: 'Elveszett', short: 'Elveszett', hint: 'Nem lett belőle semmi' },
] as const;
export type Stage = (typeof STAGES)[number]['key'];
export const isStage = (s: unknown): s is Stage => STAGES.some((x) => x.key === s);
export const OPEN_STAGES: Stage[] = ['uj', 'kapcsolat', 'ajanlat'];

// Ezeken a táblákon működik a pipeline (a szerverakciók csak ezeket engedik).
// A vállalati érdeklődők saját, részletesebb sales folyamatot kaptak (lib/sales.ts, /admin/ceges).
export const PIPELINE_TABLES = { mentor: 'mentor_applications' } as const;
export type PipelineKind = keyof typeof PIPELINE_TABLES;
export const isPipelineKind = (k: unknown): k is PipelineKind => typeof k === 'string' && k in PIPELINE_TABLES;

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string; // cég vagy rövid címke
  tag: string; // pl. program
  detail: string; // a jelentkezés szövege
  created_at: string;
  stage: Stage;
  stage_at: string | null;
  note: string;
  value_huf: number | null;
  next_step_at: string | null;
};
