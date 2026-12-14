import type { CSSProperties } from 'react'
import type { Kpi } from '../data/types'
import { Icon, type IconName } from './Icon'
import { Sparkline } from './Sparkline'

interface Props {
  kpi: Kpi
  icon: IconName
  color: string
  index: number
  navy?: boolean
}

export function KpiCard({ kpi, icon, color, index, navy = false }: Props) {
  const tom = kpi.tom === 'bom' ? 'delta--good' : kpi.tom === 'ruim' ? 'delta--bad' : 'delta--neutral'
  return (
    <article className={`kpi${navy ? ' kpi--navy' : ''}`} style={{ '--i': index, '--kc': color } as CSSProperties}>
      <div className="kpi-head">
        <span className="kpi-icon" style={{ color }}><Icon name={icon} size={14} /></span>
        <span className="kpi-label">{kpi.label}</span>
      </div>
      <div className={`kpi-value${kpi.longo ? ' kpi-value--longo' : ''}`} title={kpi.texto}>{kpi.texto}</div>
      <div className="kpi-foot">
        {kpi.delta && <span className={`delta ${tom}`}>
          {kpi.tom !== 'neutro' && <Icon name={kpi.tom === 'bom' ? 'arrowUp' : 'arrowDown'} size={11} />}{kpi.delta}
        </span>}
        <span className="kpi-note" title={kpi.nota}>{kpi.nota}</span>
      </div>
      <div className="kpi-spark" aria-hidden="true">
        <Sparkline values={kpi.spark} color={color} height={40} />
      </div>
    </article>
  )
}
