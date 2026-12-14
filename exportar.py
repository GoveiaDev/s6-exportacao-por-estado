"""Gera painel/dados.json e app/public/dados.json a partir de dados/{total,pais,produto}.csv (saída de baixar_dados.py).

Uso: python exportar.py
Só regrava o arquivo se os dados mudaram; nesse caso registra a data da atualização.
Valores em US$ milhões FOB, mês a mês desde jan/2015. Brasil ('BR') é o total do país, inclusive o que o MDIC
não atribui a um estado; os 27 estados somam um pouco menos.
"""
import datetime, json
from pathlib import Path
import numpy as np
import pandas as pd
from nomes import CURTO, JUNTAR, PAIS

RAIZ = Path(__file__).resolve().parent
SAIDAS = ['painel/dados.json', 'app/public/dados.json']
UFS = {'Acre': 'AC', 'Alagoas': 'AL', 'Amapá': 'AP', 'Amazonas': 'AM', 'Bahia': 'BA', 'Ceará': 'CE', 'Distrito Federal': 'DF',
       'Espírito Santo': 'ES', 'Goiás': 'GO', 'Maranhão': 'MA', 'Mato Grosso': 'MT', 'Mato Grosso do Sul': 'MS', 'Minas Gerais': 'MG',
       'Pará': 'PA', 'Paraíba': 'PB', 'Paraná': 'PR', 'Pernambuco': 'PE', 'Piauí': 'PI', 'Rio de Janeiro': 'RJ',
       'Rio Grande do Norte': 'RN', 'Rio Grande do Sul': 'RS', 'Rondônia': 'RO', 'Roraima': 'RR', 'Santa Catarina': 'SC',
       'São Paulo': 'SP', 'Sergipe': 'SE', 'Tocantins': 'TO'}
SETORES = [('petroleo', 'Petróleo e combustíveis', '#118dff'), ('mineral', 'Minérios e metais', '#e66c37'),
           ('agro', 'Grãos, açúcar, café e outros', '#197278'), ('carne', 'Carnes e animais', '#744ec2'),
           ('madeira', 'Celulose e madeira', '#d9b300'), ('industria', 'Outros industrializados', '#e044a7')]
TOP_PRODUTO, TOP_PAIS, TOP_FILTRO = 10, 8, 30


def setor(sh4):
    c = int(sh4[:2])
    if c == 27 or sh4 == '9998': return 'petroleo'
    if c in (25, 26, 71) or 72 <= c <= 83: return 'mineral'
    if c in (1, 2, 3, 4, 5, 16, 41): return 'carne'
    if 6 <= c <= 24 or c == 52: return 'agro'
    if 44 <= c <= 49: return 'madeira'
    return 'industria'


def ler(pasta):
    def csv(n):
        d = pd.read_csv(pasta / f'{n}.csv', dtype={'headingCode': str})
        d['fob'] = d.fob_usd.astype(float) / 1e6
        d['i'] = (d.ano - 2015) * 12 + d.mes - 1
        if 'state' in d:
            d['uf'] = d.state.map(UFS)
        return d
    return csv('total'), csv('pais'), csv('produto')


def montar(tot, pais, prod):
    nm = int(tot.i.max()) + 1
    prod['cod'] = prod.headingCode.str.zfill(4).replace(JUNTAR)
    prod['setor'] = prod.cod.map(setor)
    pais['pais'] = pais.country.replace(PAIS)

    def com_brasil(d):
        return pd.concat([d.assign(loc='BR'), d[d.uf.notna()].assign(loc=d.uf)])

    def grade(d, chaves):
        g = d.pivot_table(index=chaves, columns='i', values='fob', aggfunc='sum', fill_value=0).reindex(columns=range(nm), fill_value=0)
        return g

    def enxuto(linha):
        return [int(x) if x == int(x) else x for x in (round(float(v), 2 if v < 100 else 1) for v in linha)]

    P, C = com_brasil(prod), com_brasil(pais)
    gp, gs, gc = grade(P, ['loc', 'cod']), grade(P, ['loc', 'setor']), grade(C, ['loc', 'pais'])
    gt = grade(P, ['loc'])
    anos = [list(range(a, min(a + 12, nm))) for a in range(0, nm, 12)] + [list(range(nm - 12, nm)), list(range(nm - 24, nm - 12))]

    def maiores(g, n):
        """Chaves que ficaram entre as n maiores do local em algum ano (ou nos últimos 12 meses)."""
        fica = set()
        for cols in anos:
            s = g[cols].sum(axis=1)
            s = s[s > 0]
            fica |= set(s.groupby(level=0, group_keys=False).nlargest(n).index)
        return fica

    chaves_p = maiores(gp, TOP_PRODUTO)
    u12 = gp.loc['BR'][list(range(nm - 12, nm))].sum(axis=1).nlargest(TOP_FILTRO).index.tolist()
    chaves_p |= {k for k in gp.index if k[1] in u12}
    chaves_c = maiores(gc, TOP_PAIS)
    cods = sorted({k[1] for k in chaves_p})
    nome = prod.drop_duplicates('cod', keep='last').set_index('cod').heading
    falta = [c for c in cods if c not in CURTO]
    if falta:
        print('sem nome curto (usa o oficial):', *[f'{c} {nome[c][:70]}' for c in falta], sep='\n  ')
    setores = [{'id': i, 'nome': n, 'cor': c} for i, n, c in SETORES]
    produtos = [{'cod': c, 'curto': CURTO.get(c, nome[c].split(',')[0][:34]), 'nome': nome[c], 'setor': setor(c), **({'filtro': True} if c in u12 else {})} for c in cods]
    locais = [{'sigla': 'BR', 'nome': 'Brasil'}] + [{'sigla': s, 'nome': n} for n, s in UFS.items()]
    D = {'fonte': 'MDIC · Comex Stat', 'ano0': 2015, 'ultimo': {'ano': 2015 + (nm - 1) // 12, 'mes': (nm - 1) % 12 + 1},
         'setores': setores, 'produtos': produtos, 'locais': locais, 'filtro': u12,
         'total': {k: enxuto(gt.loc[k]) for k in gt.index},
         'setor': {f'{s}|{l}': enxuto(gs.loc[(l, s)]) for l, s in gs.index},
         'produto': {f'{c}|{l}': enxuto(gp.loc[(l, c)]) for l, c in sorted(chaves_p) if gp.loc[(l, c)].sum() > 0},
         'pais': {f'{c}|{l}': enxuto(gc.loc[(l, c)]) for l, c in sorted(chaves_c)}}
    # conferência: a soma das linhas bate com o total do país consultado à parte
    oficial = tot.groupby('i').fob.sum()
    for nome_, g in (('produto', gt.loc['BR']), ('pais', gc.loc['BR'].sum())):
        dif = float(np.abs(g - oficial).max())
        assert dif < 0.01, f'soma por {nome_} difere do total oficial em US$ {dif:.3f} mi'
    print('soma por produto e por país = total oficial, nos', nm, 'meses')
    return D


def exportar():
    novo = json.loads(json.dumps(montar(*ler(RAIZ / 'dados')), ensure_ascii=False))
    caminhos = [RAIZ / s for s in SAIDAS]
    u = f"{novo['ultimo']['mes']:02d}/{novo['ultimo']['ano']}"
    if all(c.exists() for c in caminhos):
        antigo = json.loads(caminhos[0].read_text(encoding='utf-8'))
        if {k: v for k, v in antigo.items() if k != 'gerado'} == novo:
            print('dados.json sem mudança · até', u)
            return False
    novo['gerado'] = datetime.date.today().isoformat()
    s = json.dumps(novo, ensure_ascii=False, separators=(',', ':'))
    for c in caminhos:
        c.parent.mkdir(parents=True, exist_ok=True)
        c.write_text(s, encoding='utf-8')
    print(f"dados.json gravado · até {u} · {len(novo['produto'])} séries de produto · {len(novo['pais'])} de país · {len(s.encode()) // 1024} KB")
    return True


if __name__ == '__main__':
    exportar()
