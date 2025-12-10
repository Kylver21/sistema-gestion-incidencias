"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { authService } from "@/lib/supabase/auth.service"
import { AlertCircle, UserPlus } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useRouter } from "next/navigation"

export function LoginForm() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [registerData, setRegisterData] = useState({
    email: "",
    password: "",
    fullName: "",
    role: "admin" as "admin" | "user"
  })
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const result = await authService.signIn(formData.email, formData.password)
      // Redirigir según el rol - el auth-context manejará la redirección
      window.location.reload()
    } catch (err: any) {
      setError(err.message || "Error en la autenticación. Verifica tus credenciales.")
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      if (registerData.password.length < 6) {
        throw new Error("La contraseña debe tener al menos 6 caracteres")
      }

      await authService.signUp(
        registerData.email,
        registerData.password,
        registerData.fullName,
        registerData.role
      )
      
      setSuccess(`Usuario ${registerData.role === 'admin' ? 'administrador' : 'regular'} creado exitosamente. Ahora puedes iniciar sesión.`)
      
      // Limpiar formulario
      setRegisterData({
        email: "",
        password: "",
        fullName: "",
        role: "admin"
      })
    } catch (err: any) {
      setError(err.message || "Error al crear usuario. Intenta de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-4">
      <Card className="w-full max-w-md p-8 bg-white/95 dark:bg-gray-900/95 backdrop-blur">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">RedNova IMS</h1>
          <p className="text-muted-foreground">
            Sistema de Gestión de Incidencias
          </p>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Iniciar Sesión</TabsTrigger>
            <TabsTrigger value="register">Crear Usuario</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="usuario@rednova.com"
              required
              autoComplete="email"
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
            />
          </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 text-red-700">
                  <AlertCircle className="w-5 h-5" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {success && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 text-green-700">
                  <UserPlus className="w-5 h-5" />
                  <p className="text-sm">{success}</p>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full" 
                disabled={loading}
              >
                {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register">
            <form onSubmit={handleRegister} className="space-y-4 mt-4">
              <div>
                <label className="block text-sm font-medium mb-2">Nombre Completo</label>
                <Input
                  type="text"
                  value={registerData.fullName}
                  onChange={(e) => setRegisterData({ ...registerData, fullName: e.target.value })}
                  placeholder="Juan Pérez"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <Input
                  type="email"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                  placeholder="admin@rednova.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Contraseña</label>
                <Input
                  type="password"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Rol</label>
                <select
                  value={registerData.role}
                  onChange={(e) => setRegisterData({ ...registerData, role: e.target.value as "admin" | "user" })}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="admin">Administrador (TI)</option>
                  <option value="user">Usuario Regular</option>
                </select>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 text-red-700">
                  <AlertCircle className="w-5 h-5" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {success && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 text-green-700">
                  <UserPlus className="w-5 h-5" />
                  <p className="text-sm">{success}</p>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full" 
                disabled={loading}
              >
                {loading ? "Creando usuario..." : "Crear Usuario"}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Crea tu primer usuario administrador para acceder al sistema
              </p>
            </form>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  )
}
