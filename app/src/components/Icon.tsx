import type { ReactNode } from 'react'

export type IconName =
  | 'box'
  | 'target'
  | 'clock'
  | 'coin'
  | 'users'
  | 'trend'
  | 'play'
  | 'pause'
  | 'refresh'
  | 'chevron'
  | 'reset'
  | 'layers'
  | 'map'
  | 'arrowUp'
  | 'arrowDown'
  | 'filter'
  | 'sparkle'
  | 'info'
  | 'expand'
  | 'pin'

const paths: Record<IconName, ReactNode> = {
  box: (
    <>
      <path d="M20.5 7.8 12 3 3.5 7.8v8.4L12 21l8.5-4.8V7.8Z" />
      <path d="M3.5 7.8 12 12.6l8.5-4.8M12 12.6V21" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <circle cx="12" cy="12" r="4.6" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.2V12l3.4 2" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7v10M14.8 9.1c0-.9-1.2-1.5-2.8-1.5s-2.8.6-2.8 1.6 1 1.5 2.8 1.9 2.8.9 2.8 1.9-1.2 1.6-2.8 1.6-2.8-.7-2.8-1.6" />
    </>
  ),
  users: (
    <>
      <circle cx="9.2" cy="8.4" r="3.1" />
      <path d="M3.6 19.2c.4-3 2.7-5 5.6-5s5.2 2 5.6 5" />
      <path d="M15.4 5.7a3 3 0 0 1 0 5.6M16.6 14.5c2.2.5 3.6 2.2 3.9 4.5" />
    </>
  ),
  trend: (
    <>
      <path d="M3.5 16.5 9 11l3.4 3.4L20.5 6.5" />
      <path d="M15.5 6.5h5v5" />
    </>
  ),
  play: <path d="M8.5 5.8v12.4L18.5 12 8.5 5.8Z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <rect x="7.5" y="6" width="3" height="12" rx="1" fill="currentColor" stroke="none" />
      <rect x="13.5" y="6" width="3" height="12" rx="1" fill="currentColor" stroke="none" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11.4a8.2 8.2 0 1 0-2.2 6.4" />
      <path d="M20.2 5.4v6h-6" />
    </>
  ),
  chevron: <path d="m7.5 10 4.5 4.5 4.5-4.5" />,
  reset: (
    <>
      <path d="M4 11.8a8 8 0 1 1 2.4 5.8" />
      <path d="M4 5.5v6h6" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3.5 8.5 4.7L12 13 3.5 8.2 12 3.5Z" />
      <path d="m4.2 12.2 7.8 4.3 7.8-4.3M4.2 16.2l7.8 4.3 7.8-4.3" />
    </>
  ),
  map: (
    <>
      <path d="M9 4.5 3.5 6.6v13L9 17.5l6 2 5.5-2.1v-13l-5.5 2.1-6-2Z" />
      <path d="M9 4.5v13M15 6.5v13" />
    </>
  ),
  arrowUp: <path d="M7 17 17 7M9 7h8v8" />,
  arrowDown: <path d="M7 7l10 10M17 9v8H9" />,
  filter: <path d="M4 6h16l-6.2 7.2v5.3l-3.6 1.8v-7.1L4 6Z" />,
  sparkle: (
    <>
      <path d="M12 3.5c.5 4.5 1.6 5.6 6.1 6.1-4.5.5-5.6 1.6-6.1 6.1-.5-4.5-1.6-5.6-6.1-6.1 4.5-.5 5.6-1.6 6.1-6.1Z" />
      <path d="M18.5 15.5c.2 2 .8 2.6 2.8 2.8-2 .2-2.6.8-2.8 2.8-.2-2-.8-2.6-2.8-2.8 2-.2 2.6-.8 2.8-2.8Z" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 11v5.4M12 7.8v.4" />
    </>
  ),
  expand: (
    <>
      <path d="M9 4.5H4.5V9M15 4.5h4.5V9M9 19.5H4.5V15M15 19.5h4.5V15" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s6-5.3 6-10a6 6 0 1 0-12 0c0 4.7 6 10 6 10Z" />
      <circle cx="12" cy="10.6" r="2.2" />
    </>
  ),
}

interface IconProps {
  name: IconName
  size?: number
  className?: string
}

export function Icon({ name, size = 16, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  )
}
