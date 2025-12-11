"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { authService } from "@/lib/supabase/auth.service"
import { AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"

export function LoginForm() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const result = await authService.signIn(formData.email, formData.password)
      window.location.reload()
    } catch (err: any) {
      setError(err.message || "Error en la autenticación. Verifica tus credenciales.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-4">
      <Card className="w-full max-w-md p-8 bg-white/95 dark:bg-gray-900/95 backdrop-blur">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">RN</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2">
            <span className="text-gray-900 dark:text-white">Red</span>
            <span className="text-orange-500">Nova</span>
            <span className="text-gray-600 dark:text-gray-400 text-xl ml-2">IMS</span>
          </h1>
          <p className="text-muted-foreground">
            Sistema de Gestión de Incidencias
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="usuario@rednova.com"
              required
              autoComplete="email"
              className="h-11"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Contraseña</label>
            <Input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              minLength={6}
              className="h-11"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <Button 
            type="submit" 
            className="w-full h-11 bg-orange-500 hover:bg-orange-600 text-white" 
            disabled={loading}
          >
            {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t">
          <p className="text-xs text-center text-muted-foreground">
            ¿No tienes cuenta? Contacta al administrador de TI
          </p>
        </div>
      </Card>
    </div>
  )
}
