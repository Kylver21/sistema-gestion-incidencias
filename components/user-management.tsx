"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { authService, UserProfile } from "@/lib/supabase/auth.service"
import { supabase } from "@/lib/supabase/client"
import { AlertCircle, UserPlus, UserX, Mail, Copy, Check, Search, Shield, User, Trash2, RefreshCw } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface UserManagementProps {
  onClose: () => void
}

export function UserManagement({ onClose }: UserManagementProps) {
  const [mode, setMode] = useState<"create" | "list">("list")
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [showCredentialsModal, setShowCredentialsModal] = useState(false)
  const [createdCredentials, setCreatedCredentials] = useState<{email: string, password: string, name: string} | null>(null)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    role: "user" as "user" | "admin",
    phone: "",
    department: "",
  })
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  // Cargar usuarios
  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoadingUsers(true)
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setUsers(data || [])
    } catch (err) {
      console.error("Error loading users:", err)
    } finally {
      setLoadingUsers(false)
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      await authService.signUp(
        formData.email,
        formData.password,
        formData.fullName,
        formData.role
      )
      
      // Guardar credenciales para mostrar
      setCreatedCredentials({
        email: formData.email,
        password: formData.password,
        name: formData.fullName
      })
      setShowCredentialsModal(true)
      
      // Recargar lista de usuarios
      await loadUsers()
      
      // Limpiar formulario
      setFormData({
        email: "",
        password: "",
        fullName: "",
        role: "user",
        phone: "",
        department: "",
      })
      setMode("list")
    } catch (err: any) {
      setError(err.message || "Error al crear usuario")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`¿Estás seguro de eliminar al usuario "${userName}"? Esta acción no se puede deshacer.`)) {
      return
    }
    
    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', userId)
      
      if (error) throw error
      
      setUsers(users.filter(u => u.id !== userId))
      setSuccess(`Usuario ${userName} eliminado`)
      setTimeout(() => setSuccess(""), 3000)
    } catch (err: any) {
      setError(err.message || "Error al eliminar usuario")
    }
  }

  const copyToClipboard = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 2000)
  }

  const generatePassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$%"
    let password = ""
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setFormData({ ...formData, password })
  }

  const filteredUsers = users.filter(user => 
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Gestión de Usuarios</h2>
          <Button variant="ghost" onClick={onClose}>
            ✕
          </Button>
        </div>

        <div className="flex gap-2 mb-6">
          <Button
            variant={mode === "list" ? "default" : "outline"}
            onClick={() => setMode("list")}
            className="flex-1"
          >
            Lista de Usuarios
          </Button>
          <Button
            variant={mode === "create" ? "default" : "outline"}
            onClick={() => setMode("create")}
            className="flex-1"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Crear Usuario
          </Button>
        </div>

        {mode === "create" && (
          <form onSubmit={handleCreateUser} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Nombre Completo <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Juan Pérez"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="usuario@rednova.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Contraseña <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    required
                    minLength={6}
                  />
                  <Button type="button" onClick={generatePassword} variant="outline">
                    Generar
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Esta contraseña se proporcionará al usuario
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Rol <span className="text-red-500">*</span>
                </label>
                <Select
                  value={formData.role}
                  onValueChange={(value: "user" | "admin") => {
                    setFormData({ 
                      ...formData, 
                      role: value,
                      // Limpiar departamento si se cambia a usuario regular
                      department: value === "user" ? "" : formData.department
                    })
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">Usuario</SelectItem>
                    <SelectItem value="admin">Administrador (TI)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Teléfono</label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+51 999 999 999"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Departamento {formData.role === "admin" && <span className="text-orange-500">(Solo para equipo TI)</span>}
                </label>
                <Input
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  placeholder={formData.role === "admin" ? "Ej: Soporte Técnico" : "Solo para administradores"}
                  disabled={formData.role !== "admin"}
                  className={formData.role !== "admin" ? "bg-gray-100 cursor-not-allowed" : ""}
                />
                {formData.role !== "admin" && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Este campo solo está disponible para usuarios con rol de Administrador
                  </p>
                )}
              </div>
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

            <div className="flex gap-4 pt-4">
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? "Creando..." : "Crear Usuario"}
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
            </div>
          </form>
        )}

        {mode === "list" && (
          <div className="space-y-4">
            {/* Barra de búsqueda */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nombre o email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" size="icon" onClick={loadUsers}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-blue-600">{users.length}</p>
                <p className="text-xs text-muted-foreground">Total Usuarios</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-green-600">{users.filter(u => u.role === 'admin').length}</p>
                <p className="text-xs text-muted-foreground">Admins TI</p>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-orange-600">{users.filter(u => u.role === 'user').length}</p>
                <p className="text-xs text-muted-foreground">Usuarios</p>
              </div>
            </div>

            {/* Lista de usuarios */}
            {loadingUsers ? (
              <div className="text-center py-8">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Cargando usuarios...</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No se encontraron usuarios
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {filteredUsers.map(user => (
                  <div 
                    key={user.id} 
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                        user.role === 'admin' ? 'bg-blue-500' : 'bg-gray-400'
                      }`}>
                        {user.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2) || 'U'}
                      </div>
                      <div>
                        <p className="font-medium flex items-center gap-2">
                          {user.full_name || 'Sin nombre'}
                          {user.role === 'admin' && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <Shield className="w-3 h-3" /> Admin
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="text-red-500 hover:text-red-700 hover:bg-red-100"
                        onClick={() => handleDeleteUser(user.id, user.full_name)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Modal de credenciales creadas */}
        {showCredentialsModal && createdCredentials && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60]">
            <Card className="w-full max-w-md p-6 m-4">
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold">Usuario Creado Exitosamente</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Comparte estas credenciales con {createdCredentials.name}
                </p>
              </div>

              <div className="space-y-3 bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <div>
                  <label className="text-xs text-muted-foreground">Email</label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-white dark:bg-gray-900 px-3 py-2 rounded border text-sm">
                      {createdCredentials.email}
                    </code>
                    <Button 
                      size="icon" 
                      variant="outline"
                      onClick={() => copyToClipboard(createdCredentials.email, 'email')}
                    >
                      {copiedField === 'email' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Contrasena</label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-white dark:bg-gray-900 px-3 py-2 rounded border text-sm font-mono">
                      {createdCredentials.password}
                    </code>
                    <Button 
                      size="icon" 
                      variant="outline"
                      onClick={() => copyToClipboard(createdCredentials.password, 'password')}
                    >
                      {copiedField === 'password' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-sm text-blue-700 dark:text-blue-400 flex items-start gap-2">
                  <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>
                    Puedes copiar estas credenciales y enviarlas por correo o WhatsApp al usuario.
                  </span>
                </p>
              </div>

              <div className="flex gap-2 mt-4">
                <Button 
                  className="flex-1"
                  onClick={() => {
                    const text = `Bienvenido a RedNova IMS!\n\nTus credenciales de acceso:\nEmail: ${createdCredentials.email}\nContrasena: ${createdCredentials.password}\n\nAccede en: ${window.location.origin}`
                    copyToClipboard(text, 'all')
                  }}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  {copiedField === 'all' ? 'Copiado!' : 'Copiar Todo'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowCredentialsModal(false)
                    setCreatedCredentials(null)
                  }}
                >
                  Cerrar
                </Button>
              </div>
            </Card>
          </div>
        )}
      </Card>
    </div>
  )
}
