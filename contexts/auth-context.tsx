"use client"

import { createContext, useContext, useEffect, useState, useCallback } from "react"
import { authService, type UserProfile } from "@/lib/supabase/auth.service"
import { User } from "@supabase/supabase-js"

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  signOut: () => Promise<void>
  isAdmin: boolean
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
  isAdmin: false,
  refreshProfile: async () => {},
})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [initialized, setInitialized] = useState(false)

  // Función para cargar el perfil con reintentos
  const loadProfile = useCallback(async (userId: string, retries = 3): Promise<UserProfile | null> => {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`[Auth] Loading profile attempt ${attempt}/${retries} for user:`, userId)
        
        const userProfile = await authService.getUserProfile(userId)
        
        if (userProfile) {
          console.log('[Auth] Profile loaded successfully:', userProfile.role)
          return userProfile
        }
        
        // Si no hay perfil, esperar un poco antes de reintentar (puede que aún se esté creando)
        if (attempt < retries) {
          console.log('[Auth] Profile not found, retrying in 1 second...')
          await new Promise(resolve => setTimeout(resolve, 1000))
        }
      } catch (error) {
        console.error(`[Auth] Error loading profile (attempt ${attempt}):`, error)
        if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, 1000))
        }
      }
    }
    
    console.log('[Auth] Failed to load profile after all retries')
    return null
  }, [])

  // Función para refrescar el perfil manualmente
  const refreshProfile = useCallback(async () => {
    if (user) {
      const newProfile = await loadProfile(user.id)
      setProfile(newProfile)
    }
  }, [user, loadProfile])

  // Inicialización
  useEffect(() => {
    let mounted = true

    const initialize = async () => {
      try {
        console.log('[Auth] Initializing...')
        
        // Obtener sesión actual
        const session = await authService.getSession()
        
        if (!mounted) return
        
        if (session?.user) {
          console.log('[Auth] Found existing session for:', session.user.email)
          setUser(session.user)
          
          // Cargar perfil
          const userProfile = await loadProfile(session.user.id)
          if (mounted) {
            setProfile(userProfile)
          }
        } else {
          console.log('[Auth] No existing session found')
        }
      } catch (error) {
        console.error('[Auth] Initialization error:', error)
      } finally {
        if (mounted) {
          setLoading(false)
          setInitialized(true)
        }
      }
    }

    initialize()

    return () => {
      mounted = false
    }
  }, [loadProfile])

  // Escuchar cambios de autenticación
  useEffect(() => {
    if (!initialized) return

    console.log('[Auth] Setting up auth state listener')
    
    const { data: { subscription } } = authService.onAuthStateChange(
      async (event, session) => {
        console.log('[Auth] Auth state changed:', event)
        
        if (event === 'SIGNED_OUT') {
          setUser(null)
          setProfile(null)
          return
        }
        
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('[Auth] User signed in:', session.user.email)
          setUser(session.user)
          
          // Cargar perfil después del login
          const userProfile = await loadProfile(session.user.id)
          setProfile(userProfile)
          return
        }

        if (event === 'TOKEN_REFRESHED' && session?.user) {
          console.log('[Auth] Token refreshed for:', session.user.email)
          setUser(session.user)
          // No recargar perfil en refresh de token, ya lo tenemos
          return
        }

        // Para otros eventos, actualizar usuario si hay sesión
        if (session?.user) {
          setUser(session.user)
        }
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [initialized, loadProfile])

  const signOut = async () => {
    try {
      await authService.signOut()
      setUser(null)
      setProfile(null)
    } catch (error) {
      console.error('[Auth] Sign out error:', error)
    }
  }

  const value = {
    user,
    profile,
    loading,
    signOut,
    isAdmin: profile?.role === 'admin',
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
