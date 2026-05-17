'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Users, Briefcase, Megaphone,
  PieChart, Building2, Settings, Menu, X, Target,
  ChevronDown, Send
} from 'lucide-react'
import { useState } from 'react'

const navigation = [
  { name: 'Overview',  href: '/overview',  icon: LayoutDashboard },
  { name: 'Goals',     href: '/goals',     icon: Target },
  {
    name: 'Marketing', href: '/marketing', icon: Megaphone,
    children: [
      { name: 'Inbound',  href: '/marketing/inbound',  icon: Megaphone },
      { name: 'Outbound', href: '/marketing/outbound', icon: Send },
    ],
  },
  { name: 'CRM',      href: '/crm',      icon: Users },
  { name: 'Projects', href: '/projects', icon: Briefcase },
  { name: 'Finance',  href: '/finance',  icon: PieChart },
  { name: 'Assets',   href: '/assets',   icon: Building2 },
  { name: 'Team',     href: '/team',     icon: Users },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  // Auto-expand marketing if we're on a marketing page
  const marketingActive = pathname.startsWith('/marketing')
  const [marketingOpen, setMarketingOpen] = useState(marketingActive)

  return (
    <>
      {/* Mobile toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-md bg-surface-1 border border-gray-800 text-gray-400 hover:text-white"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:w-64 flex flex-col bg-surface-0 border-r border-gray-800
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex-1 flex flex-col pt-16 lg:pt-0 overflow-y-auto">
          <div className="hidden lg:flex items-center justify-center h-16 px-4 border-b border-gray-800 shrink-0">
            <h1 className="text-xl font-bold text-white">AdofOS</h1>
          </div>

          <nav className="flex-1 px-4 py-4 space-y-0.5">
            {navigation.map((item) => {
              if (item.children) {
                const isActive = pathname.startsWith(item.href)
                const open = marketingOpen

                return (
                  <div key={item.name}>
                    <button
                      onClick={() => setMarketingOpen(o => !o)}
                      className={`w-full group flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        isActive
                          ? 'bg-surface-1 text-white'
                          : 'text-gray-400 hover:bg-surface-1/50 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center">
                        <item.icon className={`mr-3 flex-shrink-0 h-5 w-5 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                        {item.name}
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''} ${isActive ? 'text-zinc-400' : 'text-zinc-600'}`}
                      />
                    </button>

                    {open && (
                      <div className="ml-4 mt-0.5 space-y-0.5 border-l border-zinc-800 pl-3">
                        {item.children.map(child => {
                          const childActive = pathname.startsWith(child.href)
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={() => setIsOpen(false)}
                              className={`flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors ${
                                childActive
                                  ? 'text-white bg-zinc-800'
                                  : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900'
                              }`}
                            >
                              <child.icon className="h-4 w-4 flex-shrink-0" />
                              {child.name}
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }

              const isActive = pathname.startsWith(item.href)
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-surface-1 text-white'
                      : 'text-gray-400 hover:bg-surface-1/50 hover:text-white'
                  }`}
                >
                  <item.icon className={`mr-3 flex-shrink-0 h-5 w-5 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
    </>
  )
}
