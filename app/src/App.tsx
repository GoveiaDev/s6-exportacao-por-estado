import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CompositionPanel } from './components/CompositionPanel'
import { Icon, type IconName } from './components/Icon'
import { KpiCard } from './components/KpiCard'
import { ExportChart } from './components/ExportChart'
import { ProductsTable } from './components/ProductsTable'
import { StatesPanel } from './components/StatesPanel'
import { TopBar } from './components/TopBar'
import { TODOS, criarModelo, type Modelo } from './data/metrics'
import type { Dados, Filtros, Periodo } from './data/types'

// A cena 3D (three.js) é o maior peso: carrega depois, para cartões e gráficos ficarem prontos antes.
const MapPanel = lazy(() => import('./components/MapPanel').then((m) => ({ default: m.MapPanel })))

const PADRAO: Filtros = { prod: TODOS, loc: 'BR', per: 'corrente' }
const ICONES: Record<string, { icon: IconName; cor: string }> = {
  valor: { icon: 'trend', cor: '#118dff' },
  mes: { icon: 'clock', cor: '#5b7fb5' },
  produto: { icon: 'box', cor: '#e66c37' },
  top3: { icon: 'layers', cor: '#744ec2' },
  destino: { icon: 'pin', cor: '#197278' },
  estados: { icon: 'map', cor: '#f2c80f' },
}

function lerFiltros(m: Modelo): Filtros {
  const p = new URLSearchParams(window.location.search)
  const prod = p.get('produto'), loc = p.get('local'), per = p.get('periodo')
  const perOk: Periodo = per === 'u12' ? 'u12' : per && m.anos.includes(Number(per)) ? Number(per) : 'corrente'
  return {
    prod: prod && m.produto(prod)?.filtro ? prod : TODOS,
    loc: loc && m.D.locais.some((l) => l.sigla === loc) ? loc : 'BR',
    per: perOk,
  }
}

export default function App() {
  const [modelo, setModelo] = useState<Modelo | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  useEffect(() => {
    fetch('./dados.json', { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() as Promise<Dados> })
      .then((d) => setModelo(criarModelo(d)))
      .catch((e) => setErro(String(e)))
  }, [])
  if (erro) return <div className="app"><p className="carregando">Não foi possível carregar os dados ({erro}).</p></div>
  if (!modelo) return <div className="app"><div className="ambient" aria-hidden="true" /><p className="carregando">carregando a exportação dos estados…</p></div>
  return <Exporta modelo={modelo} />
}

function Exporta({ modelo }: { modelo: Modelo }) {
  const [filtros, setFiltros] = useState<Filtros>(() => lerFiltros(modelo))
  const [desde, setDesde] = useState(2021)
  // Tema claro (paleta do C5) ou escuro; segue o sistema e lembra a escolha do visitante.
  const [escuro, setEscuro] = useState(() => {
    try { const s = localStorage.getItem('s6-tema'); if (s) return s === 'escuro' } catch { /* sem armazenamento */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })
  useEffect(() => {
    document.documentElement.dataset.theme = escuro ? 'dark' : 'light'
    try { localStorage.setItem('s6-tema', escuro ? 'escuro' : 'claro') } catch { /* sem armazenamento */ }
  }, [escuro])
  const sobre = useRef<HTMLDialogElement>(null)
  const painel = useMemo(() => modelo.painel(filtros, desde), [modelo, filtros, desde])
  const produto = filtros.prod === TODOS ? null : modelo.produto(filtros.prod)?.curto ?? null
  const loc = modelo.local(filtros.loc)

  const mudar = useCallback((p: Partial<Filtros>) => {
    setFiltros((f) => ({ ...f, ...p }))
  }, [])
  const limpar = useCallback(() => setFiltros(PADRAO), [])
  const escolherEstado = useCallback((sigla: string) => mudar({ loc: filtros.loc === sigla ? 'BR' : sigla }), [filtros.loc, mudar])

  useEffect(() => {
    const p = new URLSearchParams()
    if (filtros.prod !== TODOS) p.set('produto', filtros.prod)
    if (filtros.loc !== 'BR') p.set('local', filtros.loc)
    if (filtros.per !== 'corrente') p.set('periodo', String(filtros.per))
    const q = p.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${q ? `?${q}` : ''}`)
  }, [filtros])

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape' && !sobre.current?.open) limpar() }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [limpar])

  return (
    <div className="app">
      <div className="ambient" aria-hidden="true" />
      <div className="noise" aria-hidden="true" />
      <TopBar modelo={modelo} filtros={filtros} onChange={mudar} onClear={limpar} onSobre={() => sobre.current?.showModal()} escuro={escuro} onTema={() => setEscuro((v) => !v)} />

      <main className="dashboard">
        <p className="leitura" aria-live="polite"><span className="leitura-tag">LEITURA</span>{painel.leitura}</p>

        <section className="kpi-grid" aria-label="Indicadores principais">
          {painel.kpis.map((k, i) => (
            <KpiCard key={k.id} kpi={k} icon={ICONES[k.id].icon} color={ICONES[k.id].cor} index={i} navy={k.id === 'estados'} />
          ))}
        </section>

        <div className="main-grid">
          <Suspense fallback={<div className="panel city-panel city-skeleton" role="status"><span className="city-skeleton-label">montando o mapa 3D…</span></div>}>
            <MapPanel mapa={painel.mapa} setores={modelo.D.setores} local={filtros.loc} localNome={loc.nome} produto={produto} janela={painel.janela.rot} onSelect={escolherEstado} />
          </Suspense>

          <aside className="side-stack">
            <CompositionPanel composicao={painel.composicao} localNome={loc.nome} janela={painel.janela.rot} />
            <StatesPanel estados={painel.estados} destinos={painel.destinos} produto={produto} localNome={loc.nome} janela={painel.janela.rot} ativo={filtros.loc} onSelect={escolherEstado} />
          </aside>

          <div className="bottom-grid">
            <ExportChart serie={painel.serie} janela={painel.janela} titulo={`${produto ?? 'Exportação'} · ${loc.nome}`} desde={desde} onDesde={setDesde} />
            <ProductsTable linhas={painel.tabela} ativo={filtros.prod} localNome={loc.nome} janela={`${painel.janela.rot} contra ${painel.janela.contra}`} onSelect={(cod) => mudar({ prod: filtros.prod === cod ? TODOS : cod })} />
          </div>
        </div>

        <footer className="page-foot">
          <span className="page-foot-brand"><span className="page-foot-mark" aria-hidden="true"><Icon name="sparkle" size={13} /></span>Ramon Goveia · S6 · o que cada estado exporta</span>
          <span className="page-foot-meta">MDIC · Comex Stat · React · TypeScript · Three.js</span>
          <span className="page-foot-keys"><a href="https://github.com/GoveiaDev/s6-exportacao-por-estado">código e notebook</a> <span>·</span> <kbd>Esc</kbd> limpar filtros</span>
        </footer>
      </main>

      <dialog ref={sobre} className="sobre" aria-labelledby="sobreTit">
        <h2 id="sobreTit">Como funciona, e o que este painel não permite afirmar</h2>
        <ul>
          <li><b>Fonte:</b> MDIC, Comex Stat: exportação mensal por estado, produto e país de destino, desde janeiro de 2015. O produto é a posição de 4 dígitos da nomenclatura internacional (SH4). Os nomes curtos são meus; o oficial aparece ao passar o mouse na tabela.</li>
          <li><b>O número:</b> valor FOB em dólares correntes, sem descontar inflação. Uma alta pode ser preço, e não mais volume.</li>
          <li><b>Brasil e estados:</b> o total do Brasil inclui o que a base não atribui a nenhum dos 27 estados; por isso eles somam um pouco menos. A parte de cada estado é sobre a soma dos 27.</li>
          <li><b>Mapa 3D:</b> contorno oficial dos estados (IBGE). Relevo e torres usam escala de raiz quadrada, para os estados menores aparecerem: compare os valores pela lista, não pela altura.</li>
          <li><b>Setores:</b> agrupamento meu, pelos capítulos da nomenclatura. "Outros industrializados" vai de aviões e veículos a químicos e calçados.</li>
          <li><b>Limites:</b> exportação não é a economia do estado: o que ele vende dentro do Brasil não aparece aqui. Os destinos são de todos os produtos, mesmo com um produto escolhido.</li>
        </ul>
        <form method="dialog"><button type="submit">Fechar</button></form>
      </dialog>
    </div>
  )
}
