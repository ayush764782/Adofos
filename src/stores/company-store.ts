import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Company {
  id: string
  name: string
}

interface CompanyStore {
  companyId: string | null
  companies: Company[]
  setCompany: (id: string) => void
  setCompanies: (companies: Company[]) => void
}

export const useCompanyStore = create<CompanyStore>()(
  persist(
    (set) => ({
      companyId: null,
      companies: [],
      setCompany: (id) => set({ companyId: id }),
      setCompanies: (companies) => set({ companies }),
    }),
    {
      name: 'company-store',
    }
  )
)
