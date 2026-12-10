import type {ScriptureText} from '../types/sanskrit';

export type CatalogEntry = Omit<ScriptureText, 'verses'> & {
  verses?: ScriptureText['verses'];
};

const textCache = new Map<string, ScriptureText>();

export async function fetchCorpusCatalog(): Promise<ScriptureText[]> {
  const res = await fetch('/data/corpus/catalog.json');
  if (!res.ok) {
    throw new Error(`Failed to load corpus catalog (HTTP ${res.status})`);
  }
  const entries = (await res.json()) as CatalogEntry[];
  return entries.map((entry) => ({
    ...entry,
    verses: textCache.get(entry.id)?.verses ?? [],
  }));
}

export async function fetchScriptureText(textId: string): Promise<ScriptureText> {
  const cached = textCache.get(textId);
  if (cached) {
    return cached;
  }
  const res = await fetch(`/data/corpus/${encodeURIComponent(textId)}.json`);
  if (!res.ok) {
    throw new Error(`Failed to load scripture "${textId}" (HTTP ${res.status})`);
  }
  const data = (await res.json()) as ScriptureText;
  textCache.set(textId, data);
  return data;
}
