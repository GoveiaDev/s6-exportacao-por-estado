"""Gera capa.png (1080x1350) a partir de painel/dados.json. Uso: python capa.py"""
import json, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from pathlib import Path

D = json.loads(Path('painel/dados.json').read_text(encoding='utf-8'))
u = D['ultimo']; m1 = (u['ano'] - D['ano0']) * 12 + u['mes']; m0 = m1 - u['mes']
MN = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
P = {p['cod']: p for p in D['produtos']}; COR = {s['id']: s['cor'] for s in D['setores']}
itens = []
for l in D['locais'][1:]:
    s = l['sigla']; v, c = max((sum(x[m0:m1]), k.split('|')[0]) for k, x in D['produto'].items() if k.endswith('|' + s))
    itens.append((l['nome'], P[c]['curto'], v / sum(D['total'][s][m0:m1]), COR[P[c]['setor']]))
itens.sort(key=lambda x: x[2])
terco = sum(x[2] >= 1 / 3 for x in itens)
print(terco, 'de', len(itens), *[(a, b, f'{c:.3f}') for a, b, c, _ in itens[::-1][:16]], sep='\n')

for f in ['C:/Windows/Fonts/segoeui.ttf', 'C:/Windows/Fonts/segoeuib.ttf']:
    try: fm.fontManager.addfont(f)
    except Exception: pass
plt.rcParams['font.family'] = ['Segoe UI', 'DejaVu Sans']
NAV, AMA, BG = '#1b2a47', '#f2c80f', '#f3f2f1'
fig = plt.figure(figsize=(10.8, 13.5), dpi=100, facecolor=BG)
top = fig.add_axes([0, .765, 1, .235]); top.axis('off'); top.set_xlim(0, 1); top.set_ylim(0, 1)
top.add_patch(plt.Rectangle((0, 0), 1, 1, color=NAV))
top.text(.06, .84, f'EXPORTAÇÃO POR ESTADO · COMEX STAT · JAN–{MN[u["mes"] - 1].upper()} {u["ano"]}', color='#c9d3e6', fontsize=13, weight='bold')
top.text(.06, .47, f'{terco} de {len(itens)}', color=AMA, fontsize=80, weight='bold')
top.text(.06, .26, 'estados têm um produto só que é', color='white', fontsize=22)
top.text(.06, .10, 'pelo menos um terço de tudo o que exportam', color='white', fontsize=22)
fig.text(.06, .742, 'Peso do produto nº 1 na exportação de cada estado (valor em US$)', fontsize=14, color='#605e5c')
ax = fig.add_axes([.25, .055, .69, .675]); ax.set_facecolor('white')
y = range(len(itens))
ax.barh(list(y), [x[2] * 100 for x in itens], color=[x[3] for x in itens], height=.68)
ax.axvline(100 / 3, color='#8a8886', lw=1.2, ls=(0, (4, 3)), zorder=.5)
ax.set_yticks(list(y)); ax.set_yticklabels([x[0] for x in itens], fontsize=12.5, color='#252423')
for i, x in enumerate(itens):
    ax.text(x[2] * 100 + 1, i, f'{x[2] * 100:.0f}%  {x[1]}', va='center', fontsize=11.5, color='#252423', bbox=dict(fc='white', ec='none', pad=1))
ax.set_xlim(0, 112); ax.set_ylim(-.6, len(itens) - .4); ax.set_xticks([]); ax.tick_params(length=0)
for s in ax.spines.values(): s.set_visible(False)
fig.text(.06, .02, 'Fonte: MDIC, Comex Stat (posição SH4). Linha tracejada: um terço. Ramon Goveia · projeto S6', fontsize=11.5, color='#8a8886')
fig.savefig('capa.png', facecolor=BG)
