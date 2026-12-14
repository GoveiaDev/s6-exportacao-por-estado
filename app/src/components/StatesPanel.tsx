import { useState } from 'react'
import type { LinhaBarra } from '../data/types'
import { fmtParte, fmtPct, fmtUS } from '../data/metrics'
import { Icon } from './Icon'

type Aba = 'estados' | 'destinos'
interface Props {
  estados: LinhaBarra[]
  destinos: LinhaBarra[]
  produto: string | null
  localNome: string
  janela: string
  ativo: string
  onSelect: (sigla: string) => void
}

export function StatesPanel({ estados, destinos, produto, localNome, janela, ativo, onSelect }: Props) {
  const [aba, setAba] = useState<Aba>('estados')
  const linhas = aba === 'estados' ? estados : destinos
  const max = Math.max(1e-9, ...linhas.map((e) => e.valor))
  const conteudo = (e: LinhaBarra) => (
    <>
      <span className="late-name"><i className="late-dot" style={{ background: e.cor }} />{e.nome}</span>
      <span className="late-track"><span className="late-fill" style={{ width: `${Math.max(1, (e.valor / max) * 100)}%`, background: e.cor }} /></span>
      <span className="late-value">{fmtUS(e.valor).replace('US$ ', '')}</span>
      <span className="late-value late-parte">{fmtParte(e.parte)}</span>
    </>
  )
  const dica = (e: LinhaBarra) => `${e.nome}: ${fmtUS(e.valor)} · ${fmtParte(e.parte)} · ${fmtPct(e.variacao)} contra o período anterior`
  return (
    <section className="panel late-panel" aria-label="Estados e destinos">
      <header className="panel-head">
        <div className="panel-heading">
          <h2 className="panel-title"><Icon name="pin" size={15} />{aba === 'estados' ? 'Quem exporta' : 'Para onde vai'}</h2>
          <p className="panel-sub">{aba === 'estados' ? `${produto ?? 'todos os produtos'} · ${janela}` : `${localNome} · todos os produtos`}</p>
        </div>
        <div className="segmented segmented--mini" role="group" aria-label="Ver estados ou países de destino">
          <button type="button" className={aba === 'estados' ? 'is-active' : ''} aria-pressed={aba === 'estados'} onClick={() => setAba('estados')}>Estados</button>
          <button type="button" className={aba === 'destinos' ? 'is-active' : ''} aria-pressed={aba === 'destinos'} onClick={() => setAba('destinos')}>Destinos</button>
        </div>
      </header>
      <div className="late-list states-list">
        {linhas.map((e) => (aba === 'estados'
          ? <button key={e.id} type="button" className={`late-row bar-row${ativo === e.id ? ' is-active' : ''}`} onClick={() => onSelect(e.id)} aria-pressed={ativo === e.id} title={dica(e)}>{conteudo(e)}</button>
          : <div key={e.id} className="late-row bar-row bar-row--fixa" title={dica(e)}>{conteudo(e)}</div>))}
      </div>
    </section>
  )
}
