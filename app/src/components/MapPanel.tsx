import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Mapa3D, Setor, Torre } from '../data/types'
import { fmtParte, fmtPct, fmtUS } from '../data/metrics'
import { usePrefersReducedMotion } from '../lib/hooks'
import { MapScene } from '../three/MapScene'
import { Icon } from './Icon'

interface Props {
  mapa: Mapa3D
  setores: Setor[]
  local: string
  localNome: string
  produto: string | null
  janela: string
  onSelect: (sigla: string) => void
}

export function MapPanel({ mapa, setores, local, localNome, produto, janela, onSelect }: Props) {
  const reduced = usePrefersReducedMotion()
  const caixa = useRef<HTMLDivElement>(null)
  const rotulos = useRef<HTMLDivElement>(null)
  const dica = useRef<HTMLDivElement>(null)
  const cena = useRef<MapScene | null>(null)
  const sobre = useRef<Torre | null>(null)
  const pos = useRef({ x: 0, y: 0 })
  const selecionar = useRef(onSelect)
  const mapaRef = useRef(mapa)
  const localRef = useRef(local)
  const [hover, setHover] = useState<Torre | null>(null)
  const [girando, setGirando] = useState(!reduced)
  const [zoom, setZoom] = useState(45)
  const girandoRef = useRef(girando)
  const zoomRef = useRef(zoom)

  useEffect(() => {
    selecionar.current = onSelect; mapaRef.current = mapa; localRef.current = local; girandoRef.current = girando; zoomRef.current = zoom
  })

  const aoPassar = useCallback((t: Torre | null, x: number, y: number) => {
    pos.current = { x, y }
    if ((sobre.current?.id ?? null) !== (t?.id ?? null)) { sobre.current = t; setHover(t) }
    const d = dica.current, c = caixa.current
    if (d && c) { d.style.left = `${x}px`; d.style.top = `${y}px`; d.classList.toggle('is-flipped', x > c.clientWidth - 240) }
  }, [])

  useLayoutEffect(() => {
    const d = dica.current, c = caixa.current
    if (!d || !c) return
    d.style.left = `${pos.current.x}px`; d.style.top = `${pos.current.y}px`; d.classList.toggle('is-flipped', pos.current.x > c.clientWidth - 240)
  }, [hover])

  useEffect(() => {
    if (!caixa.current || !rotulos.current) return
    const s = new MapScene({ container: caixa.current, labelHost: rotulos.current, onHover: aoPassar, onSelect: (sg) => selecionar.current(sg), reducedMotion: reduced })
    cena.current = s
    s.setData(mapaRef.current, localRef.current); s.setPlaying(girandoRef.current); s.setZoom(zoomRef.current)
    return () => { s.dispose(); cena.current = null }
  }, [aoPassar, reduced])

  // Geometria muda com altura, cor e destaque; trocar o estado só muda o brilho.
  const assinatura = useMemo(() => mapa.torres.map((t) => `${t.id}:${t.altura.toFixed(3)}:${t.cor}`).join('|') + mapa.polos.map((p) => p.rotulo).join(','), [mapa])
  useEffect(() => { cena.current?.setData(mapaRef.current, localRef.current) }, [assinatura])
  useEffect(() => { cena.current?.setSelected(local) }, [local])
  useEffect(() => { cena.current?.setPlaying(girando) }, [girando])
  useEffect(() => { cena.current?.setZoom(zoom) }, [zoom])

  return (
    <section className="panel city-panel" aria-label="Mapa 3D da exportação">
      <header className="panel-head city-head">
        <div className="panel-heading">
          <h2 className="panel-title"><Icon name="map" size={15} />{produto ? `Quem exporta: ${produto}` : 'O que cada estado vende para fora'}</h2>
          <p className="panel-sub">{produto ? 'relevo e torre = valor exportado' : 'relevo = valor exportado · cor = setor do produto nº 1 · torres = os 5 maiores produtos'} · {janela}</p>
        </div>
        <div className="city-tools">
          {local !== 'BR' && (
            <button type="button" className="city-filter-chip" onClick={() => onSelect(local)} title="Voltar ao Brasil">
              <span className="city-filter-dot" style={{ background: '#118dff' }} />{localNome}<span className="city-filter-x">×</span>
            </button>
          )}
          <button type="button" className="icon-btn" onClick={() => setGirando((v) => !v)} aria-pressed={girando} aria-label={girando ? 'Pausar rotação' : 'Girar o mapa'} title={girando ? 'Pausar rotação' : 'Girar'}>
            <Icon name={girando ? 'pause' : 'play'} size={14} />
          </button>
          <label className="zoom-control"><span>zoom</span>
            <input type="range" min={0} max={100} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom do mapa" />
          </label>
          <button type="button" className="icon-btn" onClick={() => { setZoom(45); cena.current?.resetView() }} aria-label="Restaurar câmera" title="Restaurar câmera">
            <Icon name="reset" size={14} />
          </button>
        </div>
      </header>

      <div className="city-canvas" ref={caixa}>
        <div className="city-labels" ref={rotulos} />
        {hover && (
          <div className="city-tooltip" ref={dica}>
            <div className="city-tooltip-head">
              <span className="city-tooltip-dot" style={{ background: hover.cor }} />
              <strong>{hover.nome}</strong>
              <span className="city-tooltip-region">{hover.estado}</span>
            </div>
            <div className="city-tooltip-grid">
              <span>Valor <b>{fmtUS(hover.valor)}</b></span>
              <span>Peso no estado <b>{fmtParte(hover.parte)}</b></span>
            </div>
            <span className="city-tooltip-cta">{fmtPct(hover.variacao)} contra o período anterior · clique para ver o estado</span>
          </div>
        )}
        <div className="city-legend" aria-hidden="true">
          {setores.map((s) => <span key={s.id}><i style={{ background: s.cor }} /> {s.nome}</span>)}
        </div>
        <div className="city-hint" aria-hidden="true">arraste para orbitar · scroll para zoom · clique num estado</div>
      </div>
    </section>
  )
}
