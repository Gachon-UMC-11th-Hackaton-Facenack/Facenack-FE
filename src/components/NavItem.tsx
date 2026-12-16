import type { ReactNode } from 'react'
import { NavLink } from 'react-router'

interface NavItemProps {
  to: string
  children: ReactNode
}

/** 현재 주소가 to이거나 그 하위 주소면 선택 상태가 된다. */
export default function NavItem({ to, children }: NavItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex h-10 items-center rounded-lg px-4 ${
          isActive
            ? 'bg-primary-100 text-primary-600'
            : 'hover:bg-neutral-100 active:bg-neutral-200'
        }`
      }
    >
      {children}
    </NavLink>
  )
}
