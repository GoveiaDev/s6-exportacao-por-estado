"""Converte a malha oficial dos estados (IBGE, API de malhas v3) para o formato da cena 3D.

Uso: python mapa_ufs.py <ufs.geojson>
Fonte: https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo%2Bjson&qualidade=intermediaria&intrarregiao=UF
Saída: app/src/data/brasil-ufs.json — por estado: sigla, centro e contornos já projetados (x, z) e simplificados.
A projeção é a mesma usada em metrics.ts: x = (lon + 52) * ESCALA, z = -(lat + 14) * ESCALA.
"""
import json, sys, math
from pathlib import Path

ESCALA = 0.45
SIGLA = {11: 'RO', 12: 'AC', 13: 'AM', 14: 'RR', 15: 'PA', 16: 'AP', 17: 'TO', 21: 'MA', 22: 'PI', 23: 'CE', 24: 'RN', 25: 'PB',
         26: 'PE', 27: 'AL', 28: 'SE', 29: 'BA', 31: 'MG', 32: 'ES', 33: 'RJ', 35: 'SP', 41: 'PR', 42: 'SC', 43: 'RS', 50: 'MS',
         51: 'MT', 52: 'GO', 53: 'DF'}


def projeta(lon, lat):
    return ((lon + 52) * ESCALA, -(lat + 14) * ESCALA)


def rdp(pts, eps):
    """Simplificação de Ramer–Douglas–Peucker."""
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    n = math.hypot(dx, dy) or 1e-9
    dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        d = abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / n
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        return rdp(pts[:idx + 1], eps)[:-1] + rdp(pts[idx:], eps)
    return [pts[0], pts[-1]]


def area_centro(anel):
    a = cx = cy = 0.0
    for (x1, y1), (x2, y2) in zip(anel, anel[1:] + anel[:1]):
        f = x1 * y2 - x2 * y1
        a += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f
    a /= 2
    return abs(a), (cx / (6 * a), cy / (6 * a)) if a else anel[0]


def main(origem):
    geo = json.loads(Path(origem).read_text(encoding='utf-8'))
    estados = []
    for f in geo['features']:
        cod = int(f['properties']['codarea'])
        g = f['geometry']
        polis = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        aneis = []
        for poli in polis:
            externo = [projeta(lon, lat) for lon, lat in poli[0]]
            # anel fechado: divide no ponto mais distante do início e simplifica as duas metades
            k = max(range(len(externo)), key=lambda i: math.hypot(externo[i][0] - externo[0][0], externo[i][1] - externo[0][1]))
            s = rdp(externo[:k + 1], 0.025)[:-1] + rdp(externo[k:], 0.025)
            if len(s) >= 4:
                aneis.append([[round(x, 3), round(z, 3)] for x, z in s[:-1] if True])
        aneis = [a for a in aneis if area_centro([tuple(p) for p in a])[0] > 0.002]  # ilhas minúsculas fora
        maior = max(aneis, key=lambda a: area_centro([tuple(p) for p in a])[0])
        _, (cx, cz) = area_centro([tuple(p) for p in maior])
        estados.append({'sigla': SIGLA[cod], 'centro': [round(cx, 3), round(cz, 3)], 'aneis': aneis})
    estados.sort(key=lambda e: e['sigla'])
    saida = Path('app/src/data/brasil-ufs.json')
    saida.write_text(json.dumps(estados, separators=(',', ':')), encoding='utf-8')
    print(f'{len(estados)} estados · {sum(len(a) for e in estados for a in e["aneis"])} vértices · {round(saida.stat().st_size / 1024)} KB')


if __name__ == '__main__':
    main(sys.argv[1])
