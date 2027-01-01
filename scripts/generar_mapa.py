"""Genera trazados SVG a partir del Marco Geoestadístico público del INEGI."""
import concurrent.futures
import json
import math
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://gaia.inegi.org.mx/wscatgeo/v2/geo/mgee/'


def distance_squared(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))) if dx or dy else 0
    return (p[0] - a[0] - t * dx) ** 2 + (p[1] - a[1] - t * dy) ** 2


def simplify(ring, tolerance=0.009):
    if len(ring) < 5:
        return ring
    points = [(p[0] * 0.92, -p[1]) for p in ring]
    keep = {0, len(points) - 1}
    stack = [(0, len(points) - 1)]
    while stack:
        start, end = stack.pop()
        if end <= start + 1:
            continue
        i = max(range(start + 1, end), key=lambda k: distance_squared(points[k], points[start], points[end]))
        if distance_squared(points[i], points[start], points[end]) > tolerance ** 2:
            keep.add(i)
            stack.extend([(start, i), (i, end)])
    result = [points[i] for i in sorted(keep)]
    return result if len(result) >= 4 else []


def fetch(code):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(URL + code, timeout=180) as response:
                data = json.load(response)
            feature = data['features'][0]
            geometry = feature['geometry']
            polygons = geometry['coordinates'] if geometry['type'] == 'MultiPolygon' else [geometry['coordinates']]
            rings = [simplify(ring) for polygon in polygons for ring in polygon]
            name = feature['properties']['nomgeo']
            return {'id': code, 'name': 'Jalisco' if code == '14' else name, 'rings': [r for r in rings if r]}
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def main():
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        states = list(pool.map(fetch, [f'{i:02}' for i in range(1, 33)]))
    points = [p for state in states for ring in state['rings'] for p in ring]
    xmin, xmax = min(p[0] for p in points), max(p[0] for p in points)
    ymin, ymax = min(p[1] for p in points), max(p[1] for p in points)
    scale = min(880 / (xmax - xmin), 610 / (ymax - ymin))
    ox, oy = (900 - (xmax - xmin) * scale) / 2, (630 - (ymax - ymin) * scale) / 2
    for state in states:
        paths = []
        for ring in state.pop('rings'):
            coords = [f'{(x - xmin) * scale + ox:.1f},{(y - ymin) * scale + oy:.1f}' for x, y in ring]
            paths.append('M' + 'L'.join(coords) + 'Z')
        state['path'] = ''.join(paths)
    destination = ROOT / 'app' / 'mexico-estados.json'
    destination.write_text(json.dumps(states, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{len(states)} entidades guardadas en {destination}')


if __name__ == '__main__':
    main()
