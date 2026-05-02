'use client'

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react'

interface AuthContextType {
  isLoggedIn: boolean
  userName: string | null
  userStatus: string | null
  isAdmin: boolean
  canEditKeterangan: boolean
  login: (password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userName, setUserName] = useState<string | null>(null)
  const [userStatus, setUserStatus] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Check stored auth on mount only
  useEffect(() => {
    try {
      const storedAuth = localStorage.getItem('mutasi_auth_v3')
      if (storedAuth) {
        const authData = JSON.parse(storedAuth)
        setIsLoggedIn(true)
        setUserName(authData.nama)
        setUserStatus(authData.status || null)
      }
    } catch {
      localStorage.removeItem('mutasi_auth_v3')
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Admin check - hanya status 'admin' yang bisa edit keterangan
  const isAdmin = userStatus === 'admin'
  const canEditKeterangan = isAdmin

  const login = useCallback(async (password: string) => {
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      })

      const data = await response.json()

      if (data.success) {
        setIsLoggedIn(true)
        setUserName(data.nama)
        setUserStatus(data.status || null)
        localStorage.setItem('mutasi_auth_v3', JSON.stringify({
          nama: data.nama,
          status: data.status || null,
          isAdmin: data.isAdmin || false,
          timestamp: Date.now()
        }))
        return { success: true }
      } else {
        return { success: false, error: data.error || 'Login gagal' }
      }
    } catch {
      return { success: false, error: 'Terjadi kesalahan saat login' }
    }
  }, [])

  const logout = useCallback(() => {
    setIsLoggedIn(false)
    setUserName(null)
    setUserStatus(null)
    localStorage.removeItem('mutasi_auth_v3')
  }, [])

  return (
    <AuthContext.Provider value={{ 
      isLoggedIn, 
      userName, 
      userStatus,
      isAdmin,
      canEditKeterangan,
      login, 
      logout, 
      isLoading 
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
