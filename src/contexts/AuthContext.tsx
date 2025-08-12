import { createContext, useContext, useEffect, useState } from 'react'
import { databaseService } from '@/services/database'
import type { User } from '@/types/database'

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, metadata?: any) => Promise<{ error: any }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing user in localStorage
    const storedUser = localStorage.getItem('fashionforge_user')
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        localStorage.removeItem('fashionforge_user')
      }
    }
    setLoading(false)
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      const response = await databaseService.login({ email, password })
      setUser(response.data)
      // Store both user data and token
      const userData = {
        ...response.data,
        token: (response as any).token
      }
      localStorage.setItem('fashionforge_user', JSON.stringify(userData))
      return { error: null }
    } catch (error) {
      return { error: { message: error instanceof Error ? error.message : 'Login failed' } }
    }
  }

  const signUp = async (email: string, password: string, metadata?: any) => {
    try {
      const response = await databaseService.register({
        email,
        password,
        full_name: metadata?.full_name || '',
        company: metadata?.company || '',
        role: metadata?.role || 'user'
      })
      setUser(response.data)
      // Store both user data and token
      const userData = {
        ...response.data,
        token: (response as any).token
      }
      localStorage.setItem('fashionforge_user', JSON.stringify(userData))
      return { error: null }
    } catch (error) {
      return { error: { message: error instanceof Error ? error.message : 'Registration failed' } }
    }
  }

  const signOut = async () => {
    setUser(null)
    localStorage.removeItem('fashionforge_user')
  }

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}