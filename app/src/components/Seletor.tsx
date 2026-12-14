import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from './Icon'

// Lista suspensa própria do painel (a lista nativa do navegador não aparece em gravação de vídeo).
export interface Opcao { valor: string; rotulo: string }
export interface Grupo { titulo?: string; opcoes: Opcao[] }

interface Props {
  rotulo: string
  valor: string
  grupos: Grupo[]
  onChange: (v: string) => void
  placeholder?: string
  compacto?: boolean
  ativo?: boolean
}

export function Seletor({ rotulo, valor, grupos, onChange, placeholder, compacto, ativo }: Props) {
  const [aberto, setAberto] = useState(false)
  const [foco, setFoco] = useState(-1)
  const id = useId()
  const caixa = useRef<HTMLDivElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const todas = grupos.flatMap((g) => g.opcoes)
  const atual = todas.find((o) => o.valor === valor)

  useEffect(() => {
    if (!aberto) return
    const fora = (e: MouseEvent) => { if (!caixa.current?.contains(e.target as Node)) setAberto(false) }
    document.addEventListener('mousedown', fora)
    return () => document.removeEventListener('mousedown', fora)
  }, [aberto])
  useEffect(() => {
    if (aberto) document.getElementById(`${id}-${foco}`)?.scrollIntoView({ block: 'nearest' })
  }, [aberto, foco, id])

  const abrir = () => { setFoco(Math.max(0, todas.findIndex((o) => o.valor === valor))); setAberto(true) }
  const escolher = (v: string) => { setAberto(false); if (v !== valor) onChange(v); botao.current?.focus() }
  const tecla = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!aberto) { abrir(); return }
      setFoco((f) => Math.max(0, Math.min(todas.length - 1, f + (e.key === 'ArrowDown' ? 1 : -1))))
    } else if ((e.key === 'Enter' || e.key === ' ') && aberto) { e.preventDefault(); if (todas[foco]) escolher(todas[foco].valor) }
    else if (e.key === 'Escape' && aberto) { e.stopPropagation(); setAberto(false) }
  }
  let k = -1

  return (
    <div className={`seletor${aberto ? ' is-open' : ''}${compacto ? ' seletor--compacto' : ''}${ativo ? ' is-active' : ''}`} ref={caixa}>
      <button ref={botao} type="button" className="seletor-btn" aria-haspopup="listbox" aria-expanded={aberto} aria-label={rotulo}
        onClick={() => (aberto ? setAberto(false) : abrir())} onKeyDown={tecla}>
        <span className="seletor-valor">{atual?.rotulo ?? placeholder ?? '—'}</span>
        <Icon name="chevron" size={13} className="select-chevron" />
      </button>
      {aberto && (
        <div className="seletor-lista" role="listbox" aria-label={rotulo}>
          {grupos.map((g, gi) => (
            <div key={gi} role="group" aria-label={g.titulo}>
              {g.titulo && <div className="seletor-grupo">{g.titulo}</div>}
              {g.opcoes.map((o) => {
                k += 1
                const i = k
                return (
                  <div key={o.valor} id={`${id}-${i}`} role="option" aria-selected={o.valor === valor}
                    className={`seletor-op${o.valor === valor ? ' is-sel' : ''}${i === foco ? ' is-foco' : ''}`}
                    onMouseEnter={() => setFoco(i)} onClick={() => escolher(o.valor)}>
                    {o.rotulo}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
