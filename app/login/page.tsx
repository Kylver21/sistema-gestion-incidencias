"use client"

import { useEffect } from "react"
import { LoginForm } from "@/components/login-form"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  // Redirigir SOLO si tiene usuario Y perfil válido
  useEffect(() => {
    if (loading) return

    // Solo redirigir si tiene AMBOS: usuario y perfil
    if (user && profile) {
      const targetRoute = profile.role === 'admin' ? '/ti' : '/user'
      router.push(targetRoute)
    }
    // Si no hay perfil, quedarse en login (no redirigir)
  }, [user, profile, loading, router])

  // Mostrar loading solo mientras está cargando
  if (loading) {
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

  // Si hay usuario CON perfil, mostrar redirigiendo
  if (user && profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
        <div className="text-center">
          <div className="inline-block mb-4">
            <span className="text-4xl font-bold text-white">Red</span>
            <span className="text-4xl font-bold text-orange-500">Nova</span>
          </div>
          <div className="text-white text-xl">Redirigiendo...</div>
        </div>
      </div>
    )
  }

  // Si NO hay usuario O no tiene perfil, mostrar el login
  return <LoginForm />
}
