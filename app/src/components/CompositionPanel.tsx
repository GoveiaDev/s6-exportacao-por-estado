import { useState } from 'react'
import type { Fatia } from '../data/types'
import { fmtParte, fmtUS } from '../data/metrics'
import { Donut } from './Donut'
import { Icon } from './Icon'

interface Props { composicao: Fatia[]; localNome: string; janela: string }

export function CompositionPanel({ composicao, localNome, janela }: Props) {
  const [ativo, setAtivo] = useState<string | null>(null)
  const sel = composicao.find((x) => x.id === ativo) ?? composicao[0]
  return (
    <section className="panel comp-panel" aria-label="Exportação por setor">
      <header className="panel-head">
        <div className="panel-heading">
          <h2 className="panel-title"><Icon name="layers" size={15} />Do que vive a exportação</h2>
          <p className="panel-sub">{localNome} · por setor · {janela}</p>
        </div>
      </header>
      <div className="comp-body">
        <Donut slices={composicao} activeId={ativo} onActive={setAtivo} centerValue={sel ? fmtParte(sel.value) : '—'} centerLabel={sel ? fmtUS(sel.valor) : ''} />
        <div className="comp-legend">
          {composicao.map((s) => (
            <div key={s.id} className={`comp-row${ativo === s.id ? ' is-active' : ''}`} onMouseEnter={() => setAtivo(s.id)} onMouseLeave={() => setAtivo(null)}>
              <i className="comp-dot" style={{ background: s.color }} />
              <span className="comp-label">{s.label}</span>
              <span className="comp-value">{fmtParte(s.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
