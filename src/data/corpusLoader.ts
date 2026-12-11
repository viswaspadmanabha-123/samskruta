import type {ScriptureText} from '../types/sanskrit';
import {fetchJsonSafe} from './learningLoader';

export type CatalogEntry = Omit<ScriptureText, 'verses'> & {
  verses?: ScriptureText['verses'];
};

const textCache = new Map<string, ScriptureText>();

export async function fetchCorpusCatalog(): Promise<ScriptureText[]> {
  const entries = await fetchJsonSafe<CatalogEntry[]>(
    '/data/corpus/catalog.json',
    'corpus catalog',
  );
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
  const data = await fetchJsonSafe<ScriptureText>(
    `/data/corpus/${encodeURIComponent(textId)}.json`,
    `scripture "${textId}"`,
  );
  textCache.set(textId, data);
  return data;
}
