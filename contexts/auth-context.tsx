"use client"

import { createContext, useContext, useEffect, useState, useRef } from "react"
import { authService, type UserProfile } from "@/lib/supabase/auth.service"
import { User } from "@supabase/supabase-js"

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  signOut: () => Promise<void>
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
  isAdmin: false,
})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const profileLoadedRef = useRef<string | null>(null) // Track if profile already loaded for user
  const isLoadingProfile = useRef(false) // Prevent concurrent loads

  useEffect(() => {
    let mounted = true

    // Obtener sesión inicial
    authService.getSession().then((session) => {
      if (!mounted) return
      const currentUser = session?.user ?? null
      setUser(currentUser)
      
      if (currentUser && profileLoadedRef.current !== currentUser.id) {
        loadProfile(currentUser.id)
      } else {
        setLoading(false)
      }
    }).catch(() => {
      if (mounted) setLoading(false)
    })

    // Escuchar cambios en auth
    const { data: { subscription } } = authService.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return
        
        const newUser = session?.user ?? null
        setUser(newUser)
        
        if (event === 'SIGNED_OUT') {
          setProfile(null)
          profileLoadedRef.current = null
          setLoading(false)
          return
        }
        
        // Solo cargar perfil si es un usuario diferente o nuevo login
        if (newUser && (event === 'SIGNED_IN' || profileLoadedRef.current !== newUser.id)) {
          await loadProfile(newUser.id)
        } else if (!newUser) {
          setProfile(null)
          profileLoadedRef.current = null
          setLoading(false)
        }
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const loadProfile = async (userId: string) => {
    // Evitar cargas concurrentes
    if (isLoadingProfile.current) return
    isLoadingProfile.current = true
    
    try {
      // Timeout de 5 segundos
      const timeoutPromise = new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), 5000)
      )

      const userProfile = await Promise.race([
        authService.getUserProfile(userId),
        timeoutPromise,
      ])

      if (userProfile) {
        setProfile(userProfile)
        profileLoadedRef.current = userId
      } else {
        setProfile(null)
      }
    } catch (error: any) {
      setProfile(null)
    } finally {
      isLoadingProfile.current = false
      setLoading(false)
    }
  }

  const signOut = async () => {
    await authService.signOut()
    setUser(null)
    setProfile(null)
    profileLoadedRef.current = null
  }

  const value = {
    user,
    profile,
    loading,
    signOut,
    isAdmin: profile?.role === 'admin',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
