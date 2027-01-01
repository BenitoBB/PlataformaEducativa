import { readFile } from "node:fs/promises";
import path from "node:path";

type SchoolRow = [string, string | null, string | null, string | null];

export async function findLocalSchool(cct: string) {
  if (!/^[0-9]{2}[A-Z0-9]{8}$/.test(cct)) return null;
  try {
    const file = path.join(process.cwd(), "data", "escuelas", `${cct.slice(0, 2)}.json`);
    const schools: Record<string, SchoolRow> = JSON.parse(await readFile(file, "utf8"));
    const row = schools[cct];
    if (!row) return null;
    const [nombre, municipio, estado, tipo] = row;
    return { cct, nombre, municipio, estado, tipo };
  } catch {
    return null;
  }
}
