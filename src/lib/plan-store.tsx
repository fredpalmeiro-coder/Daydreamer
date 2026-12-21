import { createContext, useContext, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import type { PlanState } from './plan-state'

const PlanContext = createContext<{
  plan: PlanState
  setPlan: Dispatch<SetStateAction<PlanState>>
} | null>(null)

export function PlanProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<PlanState>({})

  return <PlanContext value={{ plan, setPlan }}>{children}</PlanContext>
}

export function usePlan() {
  const store = useContext(PlanContext)

  if (!store) throw new Error('usePlan requires a PlanProvider')

  return store
}
