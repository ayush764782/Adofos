'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tabs = [
  { label: 'Dashboard', href: '/marketing/outbound/dashboard' },
  { label: 'Data Entry', href: '/marketing/outbound/data-entry' },
]

export default function OutboundLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center gap-1 px-6 pt-4 border-b border-zinc-800 flex-shrink-0">
        {tabs.map(tab => {
          const active = pathname === tab.href || (tab.href === '/marketing/outbound/dashboard' && pathname === '/marketing/outbound')
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                active
                  ? 'border-indigo-500 text-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {tab.label}
            </Link>
          )
        })}
      </div>
      <div className="flex-1 overflow-auto min-h-0">
        {children}
      </div>
    </div>
  )
}
