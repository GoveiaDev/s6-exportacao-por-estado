/** Formato de public/dados.json, gerado por exportar.py a partir do Comex Stat (MDIC). */
export interface Produto { cod: string; curto: string; nome: string; setor: string; filtro?: boolean }
export interface Setor { id: string; nome: string; cor: string }
export interface Local { sigla: string; nome: string }

export interface Dados {
  fonte: string
  ano0: number
  gerado?: string
  ultimo: { ano: number; mes: number }
  setores: Setor[]
  produtos: Produto[]
  locais: Local[]
  /** códigos dos produtos oferecidos no filtro, do maior para o menor */
  filtro: string[]
  /** US$ milhões por mês desde jan/ano0. Chaves: local; `${cod}|${local}`; `${setor}|${local}`; `${país}|${local}` */
  total: Record<string, number[]>
  produto: Record<string, number[]>
  setor: Record<string, number[]>
  pais: Record<string, number[]>
}

/** 'corrente' = ano até o último mês; 'u12' = últimos 12 meses; ou um ano fechado. */
export type Periodo = 'corrente' | 'u12' | number

export interface Filtros {
  prod: string // código SH4; 'T' = todos os produtos
  loc: string // sigla; 'BR' = Brasil
  per: Periodo
}

export interface Janela { m0: number; m1: number; rot: string; contra: string; em: string }

export interface Kpi {
  id: string
  label: string
  texto: string
  /** texto longo (nome de produto ou país) usa letra menor */
  longo?: boolean
  nota: string
  delta?: string
  tom: 'bom' | 'ruim' | 'neutro'
  spark: number[]
}

export interface Torre {
  id: string
  nome: string
  sigla: string
  estado: string
  x: number
  z: number
  base: number
  largura: number
  altura: number
  valor: number
  parte: number
  variacao: number | null
  cor: string
}

export interface Polo {
  sigla: string
  nome: string
  x: number
  z: number
  base: number
  alturaRotulo: number
  rotulo: string
  valor: number
  cor: string
}

export interface Mapa3D { polos: Polo[]; torres: Torre[] }
export interface PontoSerie { mes: number; rot: string; valor: number; media12: number | null; yoy: number | null }
export interface LinhaProduto { cod: string; nome: string; completo: string; valor: number; parte: number; variacao: number | null; cor: string; spark: number[]; clicavel: boolean }
export interface LinhaBarra { id: string; nome: string; valor: number; parte: number; variacao: number | null; cor: string }
export interface Fatia { id: string; label: string; value: number; valor: number; color: string }

export interface Painel {
  janela: Janela
  kpis: Kpi[]
  leitura: string
  composicao: Fatia[]
  estados: LinhaBarra[]
  destinos: LinhaBarra[]
  serie: PontoSerie[]
  tabela: LinhaProduto[]
  mapa: Mapa3D
}
