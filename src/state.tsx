// App-wide state: the bet slip (persisted per browser) and the signed-in user.
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import type { ReactNode } from 'react'
import { api, ApiError } from './api'
import { loadSlip, saveSlip, slipReducer } from './lib/slip'
import type { SlipAction } from './lib/slip'
import type { AccountResponse, SlipSelection } from './types'

interface AppState {
  slip: SlipSelection[]
  dispatch: (action: SlipAction) => void
  slipOpen: boolean
  setSlipOpen: (open: boolean) => void
  account: AccountResponse | null
  accountLoading: boolean
  refreshAccount: () => Promise<void>
  signOut: () => Promise<void>
}

const Ctx = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [slip, dispatch] = useReducer(slipReducer, undefined, () => loadSlip())
  const [slipOpen, setSlipOpen] = useState(false)
  const [account, setAccount] = useState<AccountResponse | null>(null)
  const [accountLoading, setAccountLoading] = useState(true)

  useEffect(() => saveSlip(slip), [slip])

  const refreshAccount = useCallback(async () => {
    setAccountLoading(true)
    try {
      setAccount(await api.account())
    } catch (e) {
      if (!(e instanceof ApiError) || (e.status !== 401 && e.status !== 503)) console.warn('account', e)
      setAccount(null)
    } finally {
      setAccountLoading(false)
    }
  }, [])

  useEffect(() => { void refreshAccount() }, [refreshAccount])

  const signOut = useCallback(async () => {
    await api.logout().catch(() => undefined)
    setAccount(null)
  }, [])

  const value = useMemo(() => ({ slip, dispatch, slipOpen, setSlipOpen, account, accountLoading, refreshAccount, signOut }),
    [slip, slipOpen, account, accountLoading, refreshAccount, signOut])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp(): AppState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp outside AppProvider')
  return v
}
