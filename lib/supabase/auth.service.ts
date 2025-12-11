import { supabase } from './client'

export type UserRole = 'user' | 'admin'
export type ClientType = 'residential' | 'business'

export interface UserProfile {
  id: string
  email: string
  full_name: string
  phone?: string
  role: UserRole
  department?: string
  // Campo para identificar técnicos (pueden ser usuarios normales)
  is_technician?: boolean
  specialty?: string
  // Campos de cliente (para auto-rellenar en formularios)
  service_address?: string
  client_code?: string
  client_type?: ClientType
  created_at: string
  updated_at: string
}

export const authService = {
  // Registrar nuevo usuario (solo para admins)
  async signUp(email: string, password: string, fullName: string, role: UserRole = 'user') {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role,
        },
        emailRedirectTo: undefined, // No redirect
      }
    })

    if (error) throw error
    
    // Actualizar el perfil del usuario con información adicional si es necesario
    if (data.user) {
      await supabase
        .from('users')
        .update({ 
          full_name: fullName,
          role: role 
        })
        .eq('id', data.user.id)
    }
    
    return data
  },

  // Iniciar sesión
  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error
    return data
  },

  // Cerrar sesión
  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  // Obtener usuario actual
  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    return user
  },

  // Obtener sesión actual
  async getSession() {
    const { data: { session }, error } = await supabase.auth.getSession()
    if (error) throw error
    return session
  },

  // Obtener perfil del usuario
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        return null
      }
      
      return data || null
    } catch (error: any) {
      return null
    }
  },

  // Actualizar perfil
  async updateProfile(userId: string, updates: Partial<UserProfile>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Verificar si el usuario es admin
  async isAdmin(userId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('users')
      .select('role')
      .eq('id', userId)
      .single()

    if (error) return false
    return data?.role === 'admin'
  },

  // Obtener todos los técnicos (admins)
  async getTechnicians(): Promise<UserProfile[]> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'admin')
      .order('full_name')

    if (error) throw error
    return data || []
  },

  // Escuchar cambios en el estado de autenticación
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback)
  }
}
