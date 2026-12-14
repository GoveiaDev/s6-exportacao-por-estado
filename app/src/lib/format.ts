const compactFormatter = new Intl.NumberFormat('pt-BR', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const integerFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 0,
})

const decimalFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const shortDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
})

const longDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

export function formatCompact(value: number): string {
  return compactFormatter.format(value)
}

export function formatInteger(value: number): string {
  return integerFormatter.format(value)
}

export function formatDecimal(value: number): string {
  return decimalFormatter.format(value)
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits).replace('.', ',')}%`
}

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value)
}

export function formatCurrencyCompact(value: number): string {
  return `R$ ${compactFormatter.format(value)}`
}

export function formatMinutes(value: number): string {
  return `${Math.round(value)} min`
}

export function formatDelta(value: number, kind: 'percent' | 'pp'): string {
  const absolute = Math.abs(value)
  const formatted = absolute.toFixed(1).replace('.', ',')
  const suffix = kind === 'pp' ? ' pp' : '%'
  if (absolute < 0.05) return `0,0${suffix}`
  return `${value > 0 ? '+' : '−'}${formatted}${suffix}`
}

export function formatShortDate(iso: string): string {
  return shortDateFormatter.format(new Date(`${iso}T12:00:00Z`)).replace('.', '')
}

export function formatLongDate(iso: string): string {
  return longDateFormatter.format(new Date(`${iso}T12:00:00Z`))
}

export function formatClock(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)
}
