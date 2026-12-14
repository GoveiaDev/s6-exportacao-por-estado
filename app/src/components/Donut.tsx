interface CompositionSlice { id: string; label: string; value: number; color: string }

interface DonutProps {
  slices: CompositionSlice[]
  activeId: string | null
  onActive: (id: string | null) => void
  centerValue: string
  centerLabel: string
}

export function Donut({
  slices,
  activeId,
  onActive,
  centerValue,
  centerLabel,
}: DonutProps) {
  const size = 148
  const thickness = 13
  const radius = (size - thickness) / 2 - 5
  const circumference = 2 * Math.PI * radius
  const gap = 4

  const segments = slices.map((slice, index) => {
    const length = Math.max(0, slice.value * circumference)
    const previous = slices
      .slice(0, index)
      .reduce((acc, item) => acc + Math.max(0, item.value * circumference), 0)

    return {
      slice,
      visible: Math.max(0, length - gap),
      dashOffset: -previous,
    }
  })

  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        aria-hidden="true"
        focusable="false"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          style={{ stroke: 'var(--grid)' }}
          strokeWidth={thickness}
        />
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {segments.map(({ slice, visible, dashOffset }) => {
            const active = activeId === slice.id

            return (
              <circle
                key={slice.id}
                className={`donut-seg${active ? ' donut-seg--active' : ''}`}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={active ? thickness + 4 : thickness}
                strokeDasharray={`${visible} ${circumference - visible}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
                style={{ filter: active ? `drop-shadow(0 0 5px ${slice.color})` : undefined }}
                onMouseEnter={() => onActive(slice.id)}
                onMouseLeave={() => onActive(null)}
              />
            )
          })}
        </g>
      </svg>
      <div className="donut-center">
        <strong>{centerValue}</strong>
        <span>{centerLabel}</span>
      </div>
    </div>
  )
}
