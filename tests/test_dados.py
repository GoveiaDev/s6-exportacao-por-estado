"""Confere painel/dados.json: tamanho das séries, último mês e somas contra o total oficial.

Roda depois de baixar_dados.py e exportar.py:  python -m unittest discover -s tests -v
"""
import csv, json, unittest
from collections import defaultdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


class TestDados(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.D = json.loads((RAIZ / 'painel/dados.json').read_text(encoding='utf-8'))
        u = cls.D['ultimo']
        cls.NM = (u['ano'] - cls.D['ano0']) * 12 + u['mes']

    def test_series_no_tamanho_certo(self):
        for g in ('total', 'setor', 'produto', 'pais'):
            for k, s in self.D[g].items():
                self.assertEqual(len(s), self.NM, f'{g} {k}')
                self.assertTrue(all(v >= 0 for v in s), f'{g} {k}')

    def test_brasil_e_27_estados(self):
        self.assertEqual(len(self.D['locais']), 28)
        self.assertEqual(set(self.D['total']), {l['sigla'] for l in self.D['locais']})
        self.assertGreater(self.D['total']['BR'][-1], 0)

    def test_total_igual_ao_oficial(self):
        arq = RAIZ / 'dados/total.csv'
        if not arq.exists():
            self.skipTest('sem dados/total.csv (rode baixar_dados.py)')
        oficial = defaultdict(float)
        for x in csv.DictReader(arq.open(encoding='utf-8')):
            oficial[(int(x['ano']) - 2015) * 12 + int(x['mes']) - 1] += float(x['fob_usd']) / 1e6
        self.assertEqual(len(oficial), self.NM)
        for i, v in oficial.items():
            self.assertAlmostEqual(self.D['total']['BR'][i], v, delta=0.06, msg=f'mês {i}')

    def test_setores_somam_o_total(self):
        for sigla, t in self.D['total'].items():
            soma = sum(sum(s) for k, s in self.D['setor'].items() if k.endswith('|' + sigla))
            self.assertAlmostEqual(soma, sum(t), delta=max(1, sum(t) * 0.001), msg=sigla)

    def test_estados_nao_passam_do_brasil(self):
        ufs = [s for k, s in self.D['total'].items() if k != 'BR']
        for i in range(self.NM):
            self.assertLessEqual(sum(s[i] for s in ufs), self.D['total']['BR'][i] * 1.0001)


if __name__ == '__main__':
    unittest.main()
