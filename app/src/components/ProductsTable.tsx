import { useState } from 'react'
import type { LinhaProduto } from '../data/types'
import { fmtParte, fmtPct, fmtUS } from '../data/metrics'
import { Icon } from './Icon'
import { Sparkline } from './Sparkline'

type Chave = 'nome' | 'valor' | 'parte' | 'variacao'
interface Props { linhas: LinhaProduto[]; ativo: string; localNome: string; janela: string; onSelect: (cod: string) => void }

const COLUNAS: Array<{ k: Chave; rot: string }> = [
  { k: 'nome', rot: 'Produto' }, { k: 'parte', rot: 'Peso' }, { k: 'valor', rot: 'US$' }, { k: 'variacao', rot: 'Variação' },
]

export function ProductsTable({ linhas, ativo, localNome, janela, onSelect }: Props) {
  const [ord, setOrd] = useState<{ k: Chave; dir: 1 | -1 }>({ k: 'valor', dir: -1 })
  const ordenadas = [...linhas].sort((a, b) => (ord.k === 'nome' ? a.nome.localeCompare(b.nome, 'pt-BR') : (a[ord.k] ?? -Infinity) - (b[ord.k] ?? -Infinity)) * ord.dir)
  const trocar = (k: Chave) => setOrd((o) => (o.k === k ? { k, dir: o.dir === 1 ? -1 : 1 } : { k, dir: k === 'nome' ? 1 : -1 }))
  const max = Math.max(1e-9, ...linhas.map((l) => l.parte))
  return (
    <section className="panel table-panel" aria-label="Produtos do local">
      <header className="panel-head">
        <div className="panel-heading">
          <h2 className="panel-title"><Icon name="box" size={15} />Maiores produtos · {localNome}</h2>
          <p className="panel-sub">{janela} · clique num dos 30 maiores do Brasil para ver quem o exporta</p>
        </div>
      </header>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {COLUNAS.map((c) => (
                <th key={c.k} className={c.k === 'valor' || c.k === 'variacao' ? 'is-numeric' : undefined} aria-sort={ord.k === c.k ? (ord.dir === 1 ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" className={ord.k === c.k ? 'is-sorted' : ''} onClick={() => trocar(c.k)}>{c.rot}<span className="sort-indicator" aria-hidden="true">{ord.k === c.k ? (ord.dir === 1 ? '↑' : '↓') : '↕'}</span></button>
                </th>
              ))}
              <th className="is-numeric th-trend"><span>5 anos</span></th>
            </tr>
          </thead>
          <tbody>
            {ordenadas.map((l) => (
              <tr key={l.cod} className={`${l.clicavel ? 'is-clickable' : ''}${ativo === l.cod ? ' is-active' : ''}`} tabIndex={l.clicavel ? 0 : undefined} title={l.completo}
                onClick={l.clicavel ? () => onSelect(l.cod) : undefined}
                onKeyDown={l.clicavel ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(l.cod) } } : undefined}>
                <td><span className="table-name"><i className="table-dot" style={{ background: l.cor }} />{l.nome}</span></td>
                <td><span className="sla-cell"><span className="sla-track"><span className="sla-fill" style={{ width: `${(l.parte / max) * 100}%`, background: l.cor }} /></span><span className="sla-text">{fmtParte(l.parte)}</span></span></td>
                <td className="is-numeric">{fmtUS(l.valor).replace('US$ ', '')}</td>
                <td className="is-numeric"><span className={l.variacao == null ? 'muted' : l.variacao >= 0 ? 'pos' : 'neg'}>{fmtPct(l.variacao)}</span></td>
                <td className="td-trend"><span className="row-spark"><Sparkline values={l.spark} color={l.cor} width={62} height={22} /></span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
