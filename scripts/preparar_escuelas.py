"""Prepara las columnas escolares del CSV de la SEP para importar a Supabase."""
import argparse
import csv
import io
import re
import unicodedata
from pathlib import Path


def normalizar(value):
    value = unicodedata.normalize('NFKD', value or '')
    return ''.join(c for c in value if not unicodedata.combining(c)).lower().strip()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('entrada', type=Path)
    parser.add_argument('salida', type=Path)
    args = parser.parse_args()
    raw = args.entrada.read_bytes()
    try:
        content = raw.decode('utf-8-sig')
    except UnicodeDecodeError:
        content = raw.decode('cp1252')
    try:
        dialect = csv.Sniffer().sniff(content[:16000], delimiters=',;\t|')
    except csv.Error:
        dialect = csv.excel
    reader = csv.DictReader(io.StringIO(content), dialect=dialect)
    aliases = {
        'cct': ['cv_cct', 'clave del centro de trabajo'],
        'nombre': ['c_nombre', 'nombre del centro de trabajo'],
        'municipio': ['inmueble_c_nom_mun', 'municipio'],
        'estado': ['inmueble_c_nom_ent', 'entidad federativa'],
        'localidad': ['inmueble_c_nom_loc', 'localidad'],
        'sostenimiento': ['sostenimiento_c_control', 'sostenimiento'],
    }
    headers = {normalizar(h): h for h in (reader.fieldnames or [])}
    columns = {key: next((headers[a] for a in options if a in headers), None)
               for key, options in aliases.items()}
    if not columns['cct'] or not columns['nombre']:
        raise SystemExit('No se reconocen las columnas CCT y nombre. Revisa los encabezados del CSV.')
    rows = {}
    duplicates = 0
    for row in reader:
        item = {key: (row.get(col) or '').strip() if col else '' for key, col in columns.items()}
        item['cct'] = item['cct'].upper()
        if not re.fullmatch(r'[A-Z0-9]{10}', item['cct']) or not item['nombre']:
            continue
        if item['cct'] in rows:
            duplicates += 1
            continue
        control = normalizar(item['sostenimiento'])
        item['tipo'] = 'privada' if control in ('privado', 'privada', 'particular') else ('publica' if control in ('publico', 'publica') else '')
        item['fuente'] = args.entrada.name
        rows[item['cct']] = item
    fields = ['cct', 'nombre', 'municipio', 'estado', 'localidad', 'sostenimiento', 'tipo', 'fuente']
    with args.salida.open('w', encoding='utf-8', newline='') as output:
        writer = csv.DictWriter(output, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows.values())
    print(f'{len(rows)} centros exportados. {duplicates} CCT repetidas omitidas para revisión.')


if __name__ == '__main__':
    main()
