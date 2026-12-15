import { createSeed } from "./seed";

const KEY = "hireflow.mockdb.v2";

export function readDb() {
  const saved = localStorage.getItem(KEY);
  if (saved) return JSON.parse(saved);
  const fresh = createSeed();
  writeDb(fresh);
  return fresh;
}

export const writeDb = (db) => localStorage.setItem(KEY, JSON.stringify(db));
export const resetDb = () => localStorage.removeItem(KEY);
