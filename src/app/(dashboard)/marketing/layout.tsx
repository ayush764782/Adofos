'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tabs = [
  { label: 'Overview', href: '/marketing/overview' },
  { label: 'Inbound', href: '/marketing/inbound' },
  { label: 'Outbound', href: '/marketing/outbound' },
]

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-white">
      <div className="flex items-center gap-6 px-6 pt-5 pb-0 border-b border-zinc-800 flex-shrink-0">
        <h1 className="text-lg font-bold text-white tracking-tight pb-3">Marketing</h1>
        <div className="flex gap-1">
          {tabs.map(tab => {
            const active = tab.href === '/marketing/overview'
              ? pathname === '/marketing/overview' || pathname === '/marketing'
              : pathname.startsWith(tab.href)
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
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
      </div>
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  )
}
