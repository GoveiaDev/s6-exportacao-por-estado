import type { Filtros, Periodo } from '../data/types'
import { MN, TODOS, type Modelo } from '../data/metrics'
import { Icon } from './Icon'
import { Seletor } from './Seletor'

interface Props {
  modelo: Modelo
  filtros: Filtros
  onChange: (p: Partial<Filtros>) => void
  onClear: () => void
  onSobre: () => void
  escuro: boolean
  onTema: () => void
}

export function TopBar({ modelo, filtros, onChange, onClear, onSobre, escuro, onTema }: Props) {
  const { D, anos } = modelo
  const u = D.ultimo
  const gerado = D.gerado ? D.gerado.split('-').reverse().join('/') : null
  const mudou = filtros.prod !== TODOS || filtros.loc !== 'BR' || filtros.per !== 'corrente'
  const perValor = String(filtros.per)

  return (
    <header className="topbar">
      <a className="brand" href="./" aria-label="O que cada estado exporta">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="34" height="34">
            <defs>
              <linearGradient id="brand-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#118dff" />
                <stop offset="100%" stopColor="#12239e" />
              </linearGradient>
            </defs>
            <rect width="32" height="32" rx="9" fill="url(#brand-gradient)" />
            <path d="M5 20h22l-3 6H8Z" fill="#ffffff" />
            <path d="M8 13h5v5H8zM14 13h5v5h-5zM14 7h5v5h-5zM20 13h4v5h-4z" fill="#ffffff" opacity=".85" />
          </svg>
        </span>
        <span className="brand-copy">
          <span className="brand-name">exporta<span className="brand-dot">.</span><span className="brand-badge">UF</span></span>
          <span className="brand-sub">o que cada estado vende para fora</span>
        </span>
      </a>

      <div className="filters" aria-label="Filtros do painel">
        <div className="filter">
          <span className="filter-label">Local</span>
          <Seletor rotulo="Local" valor={filtros.loc} onChange={(v) => onChange({ loc: v })} grupos={[{ opcoes: D.locais.map((l) => ({ valor: l.sigla, rotulo: l.nome })) }]} />
        </div>

        <div className="filter">
          <span className="filter-label">Produto</span>
          <Seletor rotulo="Produto" valor={filtros.prod} onChange={(v) => onChange({ prod: v })} grupos={[
            { opcoes: [{ valor: TODOS, rotulo: 'Todos os produtos' }] },
            { titulo: 'Os 30 maiores do Brasil', opcoes: D.filtro.map((c) => ({ valor: c, rotulo: modelo.produto(c)?.curto ?? c })) },
          ]} />
        </div>

        <div className="filter">
          <span className="filter-label">Período</span>
          <div className="segmented" role="group" aria-label="Período de análise">
            <button type="button" className={filtros.per === 'corrente' ? 'is-active' : ''} aria-pressed={filtros.per === 'corrente'} onClick={() => onChange({ per: 'corrente' })}>{u.ano}</button>
            <button type="button" className={filtros.per === 'u12' ? 'is-active' : ''} aria-pressed={filtros.per === 'u12'} onClick={() => onChange({ per: 'u12' })}>12 meses</button>
            <Seletor rotulo="Ano fechado" compacto ativo={typeof filtros.per === 'number'} placeholder="anos" valor={typeof filtros.per === 'number' ? perValor : ''}
              onChange={(v) => onChange({ per: Number(v) as Periodo })} grupos={[{ opcoes: anos.map((y) => ({ valor: String(y), rotulo: String(y) })) }]} />
          </div>
        </div>

        {mudou && (
          <button type="button" className="clear-btn" onClick={onClear}><Icon name="reset" size={13} /><span>Limpar</span></button>
        )}
      </div>

      <div className="topbar-right">
        <div className="live-pill" title="Último mês publicado pelo MDIC">
          <span className="live-dot" aria-hidden="true" />
          até {MN[u.mes - 1]}/{u.ano}
        </div>
        <div className="sync-copy">
          <span>MDIC · Comex Stat</span>
          <span>{gerado ? `atualizado em ${gerado}` : ''}</span>
        </div>
        <button type="button" className="refresh-btn tema-btn" onClick={onTema} aria-pressed={escuro} aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'} title={escuro ? 'Tema claro' : 'Tema escuro'}>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">{escuro
            ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>
            : <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />}</svg>
        </button>
        <button type="button" className="refresh-btn" onClick={onSobre} aria-label="Sobre os dados">
          <Icon name="info" size={14} /><span>Sobre</span>
        </button>
      </div>
    </header>
  )
}
