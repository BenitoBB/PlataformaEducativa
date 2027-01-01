"""Genera índices por entidad desde escuelas.csv para consultas locales de respaldo."""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'data' / 'escuelas'


def main():
    DEST.mkdir(parents=True, exist_ok=True)
    groups = {}
    with (ROOT / 'scripts' / 'escuelas.csv').open(encoding='utf-8-sig', newline='') as source:
        for row in csv.DictReader(source):
            cct = row['cct'].strip().upper()
            groups.setdefault(cct[:2], {})[cct] = [
                row['nombre'], row['municipio'] or None,
                row['estado'] or None, row['tipo'] or None,
            ]
    for prefix, schools in groups.items():
        with (DEST / f'{prefix}.json').open('w', encoding='utf-8') as output:
            json.dump(schools, output, ensure_ascii=False, separators=(',', ':'))
    print(f'{sum(map(len, groups.values()))} escuelas en {len(groups)} índices.')


if __name__ == '__main__':
    main()
