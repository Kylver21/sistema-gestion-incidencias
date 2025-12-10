"use client"

import { useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"

export default function Home() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  // Redirigir según el estado de autenticación
  useEffect(() => {
    if (loading) return

    if (user && profile) {
      // Usuario autenticado con perfil - redirigir según rol
      const targetRoute = profile.role === 'admin' ? '/ti' : '/user'
      router.push(targetRoute)
    } else {
      // No hay usuario o no tiene perfil válido - ir a login
      router.push('/login')
    }
  }, [user, profile, loading, router])

  // Siempre mostrar pantalla de carga mientras se determina el destino
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      <div className="text-center">
        <div className="inline-block mb-4">
          <span className="text-4xl font-bold text-white">Red</span>
          <span className="text-4xl font-bold text-orange-500">Nova</span>
        </div>
        <div className="text-white text-xl">Cargando...</div>
      </div>
    </div>
  )
}
