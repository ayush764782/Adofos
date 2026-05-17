'use client'

import { useEffect, useState, useRef } from 'react'
import { useCompanyStore, Company } from '@/stores/company-store'
import { LogOut, User, ChevronDown, Building2, Check } from 'lucide-react'
import { signOut } from '@/lib/supabase/actions'

interface HeaderProps {
  userProfile?: {
    full_name?: string | null
    avatar_url?: string | null
  } | null
  companies: Company[]
}

export function Header({ userProfile, companies: initialCompanies }: HeaderProps) {
  const { companyId, companies, setCompany, setCompanies } = useCompanyStore()
  const currentCompany = companies.find((c) => c.id === companyId)
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setCompanies(initialCompanies)
    // If we have companies but no companyId is set (or the set ID is no longer valid), 
    // default to the first company.
    if (initialCompanies.length > 0 && (!companyId || !initialCompanies.find(c => c.id === companyId))) {
      setCompany(initialCompanies[0].id)
    }
  }, [initialCompanies, companyId, setCompanies, setCompany])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <header className="h-16 bg-surface-0 border-b border-gray-800 flex items-center justify-between px-4 lg:px-8 relative z-50">
      <div className="flex-1 flex items-center pl-12 lg:pl-0">
        <div className="relative" ref={dropdownRef}>
          {currentCompany ? (
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center space-x-2 text-white hover:bg-surface-1 px-3 py-2 rounded-md transition-colors border border-transparent hover:border-gray-800"
            >
              <Building2 className="h-5 w-5 text-gray-400" />
              <span className="text-xl font-semibold">{currentCompany.name}</span>
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </button>
          ) : (
            <div className="h-6 w-32 bg-surface-1 animate-pulse rounded"></div>
          )}

          {isDropdownOpen && companies.length > 0 && (
            <div className="absolute top-full left-0 mt-1 w-64 rounded-md bg-surface-1 border border-gray-800 shadow-xl py-1 z-50">
              {companies.map((company) => (
                <button
                  key={company.id}
                  onClick={() => {
                    setCompany(company.id)
                    setIsDropdownOpen(false)
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-surface-0 hover:text-white flex items-center justify-between transition-colors"
                >
                  <span className="truncate">{company.name}</span>
                  {company.id === companyId && (
                    <Check className="h-4 w-4 text-brand-labs" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-3">
          <div className="flex flex-col text-right hidden sm:flex">
            <span className="text-sm font-medium text-white">
              {userProfile?.full_name || 'User'}
            </span>
          </div>
          <div className="h-8 w-8 rounded-full bg-surface-1 flex items-center justify-center border border-gray-800 overflow-hidden">
            {userProfile?.avatar_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={userProfile.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              <User className="h-4 w-4 text-gray-400" />
            )}
          </div>
        </div>

        <div className="h-6 w-px bg-gray-800 mx-2"></div>

        <form action={signOut}>
          <button
            type="submit"
            className="p-2 text-gray-400 hover:text-white hover:bg-surface-1 rounded-md transition-colors"
            title="Sign out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </form>
      </div>
    </header>
  )
}
