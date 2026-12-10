import { getStoreData, setStoreData, type CmsStoreData } from './cmsStore';
import { supabase } from './supabase';

// Parents before children.
const TABLES = [
  'subjects',
  'grades',
  'categories',
  'topics',
  'sections',
  'workedExamples',
  'exercises',
  'challengeQuestions',
  'mediaAssets',
] as const;

type Row = { id: string } & Record<string, unknown>;
const PAGE = 1000;

async function loadTable(table: string): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .order('id')
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`Unable to load content: ${error.message}`);
    for (const row of data as Row[]) {
      // Optional fields are absent in the app, not null.
      rows.push(
        Object.fromEntries(
          Object.entries(row).filter(([, v]) => v !== null)
        ) as Row
      );
    }
    if (data.length < PAGE) return rows;
  }
}

async function load(): Promise<CmsStoreData> {
  const lists = await Promise.all(TABLES.map(loadTable));
  return {
    migrationVersion: 3,
    ...Object.fromEntries(TABLES.map((t, i) => [t, lists[i]])),
  } as unknown as CmsStoreData;
}

export async function read<T>(operation: () => T): Promise<T> {
  const data = await load();
  // No await between these two lines, so calls cannot mix their data.
  setStoreData(data);
  return operation();
}

let queue: Promise<unknown> = Promise.resolve();

// Writes run one at a time and are saved in a single database transaction.
export function write<T>(operation: () => T): Promise<T> {
  const run = async () => {
    const before = await load();
    setStoreData(before);
    const result = operation();
    const after = getStoreData();

    const upserts: Record<string, Row[]> = {};
    const deletes: Record<string, string[]> = {};
    for (const table of TABLES) {
      const oldRows = before[table] as unknown as Row[];
      const newRows = after[table] as unknown as Row[];
      const old = new Map(oldRows.map((r) => [r.id, JSON.stringify(r)]));
      const kept = new Set(newRows.map((r) => r.id));
      upserts[table] = newRows.filter((r) => old.get(r.id) !== JSON.stringify(r));
      deletes[table] = oldRows.filter((r) => !kept.has(r.id)).map((r) => r.id);
    }

    const { error } = await supabase.rpc('apply_changes', { upserts, deletes });
    if (error) throw new Error(`Unable to save: ${error.message}`);
    return result;
  };
  const next = queue.then(run, run);
  queue = next;
  return next;
}
