import geo from './brasil-ufs.json'
import type { Dados, Fatia, Filtros, Janela, Kpi, LinhaBarra, LinhaProduto, Mapa3D, Painel, Periodo, PontoSerie, Polo, Torre } from './types'

export const MN = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const TODOS = 'T'

const DE: Record<string, string> = { BR: 'do', AC: 'do', AM: 'do', AP: 'do', BA: 'da', CE: 'do', DF: 'do', ES: 'do', MA: 'do', PA: 'do', PB: 'da', PI: 'do', PR: 'do', RJ: 'do', RN: 'do', RS: 'do', TO: 'do' }

// Malha oficial dos estados (IBGE), já projetada em x/z por mapa_ufs.py: x = (lon + 52) * 0,45; z = −(lat + 14) * 0,45.
export const UFS_GEO = geo as Array<{ sigla: string; centro: [number, number]; aneis: Array<Array<[number, number]>> }>

const num = (v: number, d: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })
/** v em US$ milhões */
export const fmtUS = (v: number | null) => {
  if (v == null || !Number.isFinite(v)) return '—'
  if (v >= 1000) return `US$ ${num(v / 1000, v >= 100000 ? 0 : 1)} bi`
  return `US$ ${num(v, v >= 10 ? 0 : 1)} mi`
}
export const fmtParte = (v: number) => (v > 0 && v < 0.001 ? '<0,1%' : `${num(v * 100, v >= 0.1 ? 0 : 1)}%`)
/** Variação em %; altas enormes (base quase zero) viram "N vezes". */
export const fmtPct = (v: number | null) => {
  if (v == null || !Number.isFinite(v)) return '—'
  if (v >= 9.995) return '>10x'
  return `${v >= 0 ? '+' : '−'}${num(Math.abs(v * 100), Math.abs(v) >= 1 ? 0 : 1)}%`
}

export function criarModelo(D: Dados) {
  const A0 = D.ano0
  const nm = (D.ultimo.ano - A0) * 12 + D.ultimo.mes
  const prods = new Map(D.produtos.map((p) => [p.cod, p]))
  const corSetor = new Map(D.setores.map((s) => [s.id, s.cor]))
  const local = (sigla: string) => D.locais.find((l) => l.sigla === sigla) ?? D.locais[0]
  const ufs = D.locais.filter((l) => l.sigla !== 'BR')
  const anoDe = (i: number) => A0 + Math.floor(i / 12)
  const rotMes = (i: number) => `${MN[i % 12]}/${anoDe(i)}`
  const doLocal = (sigla: string) => `${DE[sigla] ?? 'de'} ${local(sigla).nome}`
  const serie = (cod: string, sigla: string) => (cod === TODOS ? D.total[sigla] : D.produto[`${cod}|${sigla}`]) ?? null

  const soma = (s: number[] | null | undefined, m0: number, m1: number) => {
    if (!s) return 0
    let t = 0
    for (let i = Math.max(0, m0); i <= m1 && i < s.length; i += 1) t += s[i]
    return t
  }
  const variacao = (s: number[] | null | undefined, m0: number, m1: number) => {
    if (!s || m0 < 12) return null
    const b = soma(s, m0 - 12, m1 - 12)
    return b > 0 ? soma(s, m0, m1) / b - 1 : null
  }

  function janela(per: Periodo): Janela {
    const u = nm - 1, ua = anoDe(u), um = u % 12
    if (per === 'u12') return { m0: u - 11, m1: u, rot: `12 meses até ${rotMes(u)}`, contra: 'os 12 meses anteriores', em: `Nos 12 meses até ${MES[um]} de ${ua}` }
    const y = per === 'corrente' ? ua : per
    const m0 = (y - A0) * 12, m1 = Math.min(m0 + 11, u), mm = m1 % 12
    if (mm === 11) return { m0, m1, rot: String(y), contra: String(y - 1), em: `Em ${y}` }
    const faixa = mm === 0 ? 'jan' : `jan–${MN[mm]}`
    return { m0, m1, rot: `${faixa} ${y}`, contra: `${faixa} ${y - 1}`, em: mm === 0 ? `Em janeiro de ${y}` : `De janeiro a ${MES[mm]} de ${y}` }
  }
  // Uma coluna por ano, sempre com a mesma janela do período escolhido (jan–nov com jan–nov…)
  const porAno = (J: Janela, f: (m0: number, m1: number) => number) => {
    const out: number[] = []
    for (let k = anoDe(J.m1) - A0; k >= 0; k -= 1) if (J.m0 - k * 12 >= 0) out.push(f(J.m0 - k * 12, J.m1 - k * 12))
    return out
  }
  const doGrupo = (grupo: Record<string, number[]>, sigla: string, J: Janela) => {
    const fim = `|${sigla}`
    return Object.entries(grupo).filter(([k]) => k.endsWith(fim))
      .map(([k, s]) => ({ id: k.slice(0, -fim.length), s, v: soma(s, J.m0, J.m1) }))
      .filter((x) => x.v >= 0.05).sort((a, b) => b.v - a.v)
  }
  const anos: number[] = []
  for (let y = D.ultimo.mes === 12 ? D.ultimo.ano : D.ultimo.ano - 1; y >= A0 + 1; y -= 1) anos.push(y)

  function painel(F: Filtros, desde: number): Painel {
    const J = janela(F.per)
    const L = local(F.loc)
    const todos = F.prod === TODOS
    const P = prods.get(F.prod)
    const s = serie(F.prod, L.sigla)
    const valor = soma(s, J.m0, J.m1)
    const v = variacao(s, J.m0, J.m1)
    const totalL = soma(D.total[L.sigla], J.m0, J.m1)
    const lista = doGrupo(D.produto, L.sigla, J)
    const paises = doGrupo(D.pais, L.sigla, J)
    const tom = (x: number | null): Kpi['tom'] => (x == null || Math.abs(x) < 0.0005 ? 'neutro' : x > 0 ? 'bom' : 'ruim')

    // ---- estados na mesma seleção de produto
    const porUf = ufs.map((l) => { const x = serie(F.prod, l.sigla); return { l, x, v: soma(x, J.m0, J.m1), d: variacao(x, J.m0, J.m1) } })
      .filter((x) => x.v >= 0.05).sort((a, b) => b.v - a.v)
    const totalUf = porUf.reduce((t, x) => t + x.v, 0)
    const principal = (sigla: string) => doGrupo(D.produto, sigla, J)[0]
    const corUf = (sigla: string) => { const p = todos ? prods.get(principal(sigla)?.id ?? '') : P; return corSetor.get(p?.setor ?? '') ?? '#8a8886' }

    // ---- KPIs
    const top = lista[0], topP = top ? prods.get(top.id) : undefined
    const top3 = lista.slice(0, 3).reduce((t, x) => t + x.v, 0)
    const pos = porUf.findIndex((x) => x.l.sigla === L.sigla) + 1
    let meio = 0, ac = 0
    while (meio < porUf.length && ac < totalUf / 2) { ac += porUf[meio].v; meio += 1 }
    const emAlta = porUf.filter((x) => (x.d ?? -1) > 0).length
    const comBase = porUf.filter((x) => x.d != null).length
    const u = J.m1
    const doMes = s ? s[u] : 0
    const dMes = s && u >= 12 && s[u - 12] > 0 ? s[u] / s[u - 12] - 1 : null
    const p1 = paises[0]
    const kpis: Kpi[] = [
      { id: 'valor', label: todos ? 'Exportação no período' : `${P?.curto} no período`, texto: fmtUS(valor), delta: fmtPct(v), nota: `contra ${J.contra}`, tom: tom(v), spark: porAno(J, (a, b) => soma(s, a, b)) },
      { id: 'mes', label: `Último mês · ${rotMes(u)}`, texto: fmtUS(doMes), delta: fmtPct(dMes), nota: `contra ${u >= 12 ? rotMes(u - 12) : '—'}`, tom: tom(dMes), spark: porAno(J, (_a, b) => (s ? s[b] : 0)) },
      todos
        ? { id: 'produto', label: 'Produto nº 1', texto: topP?.curto ?? '—', longo: true, delta: top ? fmtParte(top.v / totalL) : '—', nota: 'do valor exportado', tom: 'neutro', spark: top ? porAno(J, (a, b) => soma(top.s, a, b) / (soma(D.total[L.sigla], a, b) || 1)) : [] }
        : { id: 'produto', label: 'Peso do produto', texto: fmtParte(valor / (totalL || 1)), delta: fmtUS(totalL), nota: `exportação total ${doLocal(L.sigla)}`, tom: 'neutro', spark: porAno(J, (a, b) => soma(s, a, b) / (soma(D.total[L.sigla], a, b) || 1)) },
      { id: 'top3', label: 'Dependência de 3 produtos', texto: fmtParte(top3 / (totalL || 1)), nota: lista.slice(0, 3).map((x) => prods.get(x.id)?.curto).join(', '), tom: 'neutro', spark: porAno(J, (a, b) => { const t = doGrupo(D.produto, L.sigla, { ...J, m0: a, m1: b }).slice(0, 3).reduce((q, x) => q + x.v, 0); return t / (soma(D.total[L.sigla], a, b) || 1) }) },
      { id: 'destino', label: todos ? 'Destino nº 1' : 'Destino nº 1 (todos os produtos)', texto: p1?.id ?? '—', longo: true, delta: p1 ? fmtParte(p1.v / (totalL || 1)) : '—', nota: 'do valor exportado', tom: 'neutro', spark: p1 ? porAno(J, (a, b) => soma(p1.s, a, b) / (soma(D.total[L.sigla], a, b) || 1)) : [] },
      L.sigla === 'BR'
        ? { id: 'estados', label: 'Estados em alta', texto: `${emAlta} de ${comBase}`, nota: `${meio} ${meio === 1 ? 'estado soma' : 'estados somam'} metade do valor`, tom: 'neutro', spark: porAno(J, (a, b) => ufs.filter((l) => (variacao(serie(F.prod, l.sigla), a, b) ?? -1) > 0).length).slice(1) }
        : { id: 'estados', label: 'Posição entre os estados', texto: pos ? `${pos}º` : '—', nota: `${fmtParte(totalUf ? valor / totalUf : 0)} da exportação dos estados`, tom: 'neutro', spark: porAno(J, (a, b) => soma(s, a, b) / (ufs.reduce((t, l) => t + soma(serie(F.prod, l.sigla), a, b), 0) || 1)) },
    ]

    // ---- leitura
    const mudou = v == null ? '' : `, ${fmtPct(v).replace(/^[+−]/, '')} ${v >= 0 ? 'a mais' : 'a menos'} que ${F.per === 'u12' ? 'n' : 'em '}${J.contra}`
    let leitura = `${J.em}, ${todos ? `a exportação ${doLocal(L.sigla)}` : `a exportação de ${P?.curto.toLowerCase()} ${doLocal(L.sigla)}`} somou ${fmtUS(valor)}${mudou}.`
    if (todos && topP) leitura += ` ${topP.curto} ${L.sigla === 'BR' ? 'lidera' : 'é o produto nº 1'}, com ${fmtParte(top.v / totalL)} do valor.${p1 ? ` Maior destino: ${p1.id}, com ${fmtParte(p1.v / totalL)}.` : ''}`
    else if (!todos && porUf[0]) leitura += ` ${porUf[0].l.nome} é o maior exportador, com ${fmtParte(porUf[0].v / (totalUf || 1))} do valor entre os estados.`

    // ---- setores do local
    const composicao: Fatia[] = D.setores.map((x) => { const w = soma(D.setor[`${x.id}|${L.sigla}`], J.m0, J.m1); return { id: x.id, label: x.nome, value: totalL ? w / totalL : 0, valor: w, color: x.cor } })
      .filter((x) => x.valor > 0).sort((a, b) => b.value - a.value)

    const estados: LinhaBarra[] = porUf.map((x) => ({ id: x.l.sigla, nome: x.l.nome, valor: x.v, parte: totalUf ? x.v / totalUf : 0, variacao: x.d, cor: corUf(x.l.sigla) }))
    const destinos: LinhaBarra[] = paises.slice(0, 12).map((x) => ({ id: x.id, nome: x.id, valor: x.v, parte: x.v / (totalL || 1), variacao: variacao(x.s, J.m0, J.m1), cor: '#5b7fb5' }))

    // ---- série mensal
    const pontos: PontoSerie[] = []
    for (let i = Math.max(11, (desde - A0) * 12); i < nm; i += 1) {
      const x = s ? s[i] : 0
      pontos.push({ mes: i, rot: rotMes(i), valor: x, media12: soma(s, i - 11, i) / 12, yoy: s && i >= 12 && s[i - 12] > 0 ? x / s[i - 12] - 1 : null })
    }

    // ---- tabela de produtos do local
    const tabela: LinhaProduto[] = lista.slice(0, 15).map((x) => {
      const p = prods.get(x.id)
      const spark: number[] = []
      for (let i = Math.max(11, u - 59); i <= u; i += 1) spark.push(soma(x.s, i - 11, i))
      return { cod: x.id, nome: p?.curto ?? x.id, completo: p?.nome ?? '', valor: x.v, parte: x.v / (totalL || 1), variacao: variacao(x.s, J.m0, J.m1), cor: corSetor.get(p?.setor ?? '') ?? '#8a8886', spark, clicavel: !!p?.filtro }
    })

    // ---- mapa 3D: relevo = valor exportado; torres = os 5 maiores produtos (ou só o produto escolhido)
    const maior = Math.max(1e-9, porUf[0]?.v ?? 0)
    const torres: Torre[] = []
    const polos: Polo[] = porUf.map((x) => {
      const g = UFS_GEO.find((e) => e.sigla === x.l.sigla)
      const [cx, cz] = g?.centro ?? [0, 0]
      const base = 0.08 + Math.sqrt(x.v / maior) * 0.42
      const itens = todos ? doGrupo(D.produto, x.l.sigla, J).slice(0, 5) : [{ id: F.prod, s: x.x as number[], v: x.v }]
      const tot = soma(D.total[x.l.sigla], J.m0, J.m1) || 1
      const POS = itens.length === 1 ? [[0, 0]] : [[0, 0], [-0.27, 0.05], [0.27, 0.05], [-0.14, 0.29], [0.14, 0.29]]
      let maxH = 0
      itens.forEach((it, k) => {
        const p = prods.get(it.id)
        const altura = 0.06 + Math.sqrt(it.v / maior) * 2.9
        maxH = Math.max(maxH, altura)
        torres.push({
          id: `${it.id}|${x.l.sigla}`, nome: p?.curto ?? it.id, sigla: x.l.sigla, estado: x.l.nome, x: cx + POS[k][0], z: cz + POS[k][1], base,
          largura: itens.length === 1 ? 0.26 : 0.2, altura, valor: it.v, parte: it.v / tot, variacao: variacao(it.s, J.m0, J.m1), cor: corSetor.get(p?.setor ?? '') ?? '#8a8886',
        })
      })
      return { sigla: x.l.sigla, nome: x.l.nome, x: cx, z: cz, base, alturaRotulo: base + maxH + 0.25, rotulo: todos ? prods.get(itens[0]?.id ?? '')?.curto ?? '' : fmtUS(x.v), valor: x.v, cor: corUf(x.l.sigla) }
    })
    const mapa: Mapa3D = { polos, torres }
    return { janela: J, kpis, leitura, composicao, estados, destinos, serie: pontos, tabela, mapa }
  }

  return { D, produto: (c: string) => prods.get(c), local, anos, painel, nm, rotMes }
}

export type Modelo = ReturnType<typeof criarModelo>
