"""Baixa do Comex Stat (MDIC) a exportação mensal de cada estado, por produto (SH4) e por país de destino.

Uso: python baixar_dados.py dados/
Gera dados/produto.csv (UF × SH4 × mês), dados/pais.csv (UF × país × mês) e dados/total.csv (total do Brasil por mês,
consultado à parte, para conferir a soma). Valores em US$ FOB, desde janeiro de 2015.
"""
import csv, json, sys, time, urllib.request
from pathlib import Path

API = "https://api-comexstat.mdic.gov.br/general"
ANO0 = 2015


def ultimo_mes():
    d = json.load(urllib.request.urlopen(API + "/dates/updated", timeout=60))["data"]
    return int(d["year"]), int(d["monthNumber"])


def consulta(detalhes, de, ate):
    corpo = {"flow": "export", "monthDetail": True, "period": {"from": de, "to": ate}, "filters": [],
             "details": detalhes, "metrics": ["metricFOB"]}
    req = urllib.request.Request(API + "?language=pt", data=json.dumps(corpo).encode(), headers={"Content-Type": "application/json"})
    for tentativa in range(6):
        try:
            return json.load(urllib.request.urlopen(req, timeout=240))["data"]["list"]
        except Exception as e:
            print("  erro", detalhes, de, e, flush=True)
            time.sleep(12 * (tentativa + 1))
    raise RuntimeError(f"falhou: {detalhes} {de}")


def main(pasta):
    pasta = Path(pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    af, mf = ultimo_mes()
    print(f"Comex Stat com dados até {af}-{mf:02d}", flush=True)
    partes = [(f"{a}-{m:02d}", f"{a}-{min(m + 2, mf if a == af else 12):02d}")
              for a in range(ANO0, af + 1) for m in (1, 4, 7, 10) if a < af or m <= mf]
    for nome, det, campos in [("total", [], []), ("pais", ["state", "country"], ["state", "country"]),
                              ("produto", ["state", "heading"], ["state", "headingCode", "heading"])]:
        with (pasta / f"{nome}.csv").open("w", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow(["ano", "mes", *campos, "fob_usd"])
            for de, ate in partes:
                r = consulta(det, de, ate)
                w.writerows([x["year"], x["monthNumber"], *[x[c] for c in campos], x["metricFOB"]] for x in r)
                print(nome, de, len(r), flush=True)
                time.sleep(1)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "dados")
