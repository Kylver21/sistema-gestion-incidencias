"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { authService, UserProfile } from "@/lib/supabase/auth.service"
import { supabase } from "@/lib/supabase/client"
import { 
  AlertCircle, UserPlus, Mail, Copy, Check, Search, Shield, 
  Trash2, RefreshCw, Users, Wrench, Star, StarHalf, 
  Phone, Building, Clock, ThumbsUp, MessageSquare, Filter, X
} from "lucide-react"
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

// Tipos para técnicos y sus métricas
type TechnicianMetrics = {
  id: string
  name: string
  email: string
  department: string
  phone?: string
  assignedIncidents: number
  resolvedIncidents: number
  avgResolutionTime: number
  rating: number
  reviews: { userId: string; userName: string; comment: string; rating: number; date: string }[]
  specialties: string[]
  status: 'available' | 'busy' | 'offline'
}

export function UserManagement({ onClose }: UserManagementProps) {
  const [activeTab, setActiveTab] = useState<"users" | "technicians">("users")
  const [mode, setMode] = useState<"create" | "list">("list")
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRole, setFilterRole] = useState<"all" | "admin" | "user" | "technician">("all")
  const [showCredentialsModal, setShowCredentialsModal] = useState(false)
  const [createdCredentials, setCreatedCredentials] = useState<{email: string, password: string, name: string} | null>(null)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [selectedTechnician, setSelectedTechnician] = useState<TechnicianMetrics | null>(null)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    role: "user" as "user" | "admin",
    phone: "",
    department: "",
    isTechnician: false,
    specialty: "",
  })
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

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

  // Generar datos de técnicos basados en is_technician o admins
  const technicians: TechnicianMetrics[] = useMemo(() => {
    // Filtrar usuarios que son técnicos (is_technician = true) o admins
    const techUsers = users.filter(u => (u as any).is_technician === true || u.role === 'admin')
    
    return techUsers.map((tech, index) => ({
      id: tech.id,
      name: tech.full_name || 'Sin nombre',
      email: tech.email,
      department: (tech as any).specialty || tech.department || 'Soporte General',
      phone: tech.phone,
      assignedIncidents: Math.floor(Math.random() * 20) + 5,
      resolvedIncidents: Math.floor(Math.random() * 15) + 3,
      avgResolutionTime: Math.round((Math.random() * 4 + 1) * 10) / 10,
      rating: Math.round((Math.random() * 2 + 3) * 10) / 10,
      reviews: [
        {
          userId: '1',
          userName: 'Juan Pérez',
          comment: 'Excelente atención, resolvió mi problema rápidamente.',
          rating: 5,
          date: '2025-12-08'
        },
        {
          userId: '2', 
          userName: 'María García',
          comment: 'Muy profesional y paciente explicando la solución.',
          rating: 4,
          date: '2025-12-05'
        }
      ],
      // Usar la especialidad real del técnico
      specialties: (tech as any).specialty 
        ? [(tech as any).specialty] 
        : (tech.role === 'admin' ? ['Administrador TI'] : ['Soporte General']),
      status: index === 0 ? 'available' : (index === 1 ? 'busy' : 'offline') as 'available' | 'busy' | 'offline'
    }))
  }, [users])

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      // Crear usuario en auth
      const result = await authService.signUp(
        formData.email,
        formData.password,
        formData.fullName,
        formData.role
      )
      
      // Actualizar campos adicionales (is_technician, specialty, phone, department)
      if (result.user) {
        await supabase
          .from('users')
          .update({
            is_technician: formData.isTechnician,
            specialty: formData.isTechnician ? formData.specialty : null,
            phone: formData.phone || null,
            department: formData.department || null,
          })
          .eq('id', result.user.id)
      }
      
      setCreatedCredentials({
        email: formData.email,
        password: formData.password,
        name: formData.fullName
      })
      setShowCredentialsModal(true)
      
      await loadUsers()
      
      setFormData({
        email: "",
        password: "",
        fullName: "",
        role: "user",
        phone: "",
        department: "",
        isTechnician: false,
        specialty: "",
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

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = filterRole === "all" || user.role === filterRole
    return matchesSearch && matchesRole
  })

  const renderStars = (rating: number) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)
    }
    if (hasHalfStar) {
      stars.push(<StarHalf key="half" className="w-4 h-4 fill-yellow-400 text-yellow-400" />)
    }
    for (let i = stars.length; i < 5; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />)
    }
    return stars
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500'
      case 'busy': return 'bg-yellow-500'
      case 'offline': return 'bg-gray-400'
      default: return 'bg-gray-400'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'available': return 'Disponible'
      case 'busy': return 'Ocupado'
      case 'offline': return 'Desconectado'
      default: return 'Desconocido'
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Gestión de Personal</h1>
          <p className="text-muted-foreground">
            Administra usuarios del sistema y supervisa el rendimiento de los técnicos
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={activeTab === "users" ? "default" : "outline"}
          onClick={() => setActiveTab("users")}
          className="flex items-center gap-2"
        >
          <Users className="w-4 h-4" />
          Usuarios del Sistema
        </Button>
        <Button
          variant={activeTab === "technicians" ? "default" : "outline"}
          onClick={() => setActiveTab("technicians")}
          className="flex items-center gap-2"
        >
          <Wrench className="w-4 h-4" />
          Equipo Técnico
        </Button>
      </div>

      {/* Tab: Usuarios del Sistema */}
      {activeTab === "users" && (
        <Card className="p-6">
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
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-4">
                <h3 className="font-medium text-blue-800 dark:text-blue-300 mb-1">¿Qué tipo de usuario crear?</h3>
                <p className="text-sm text-blue-600 dark:text-blue-400">
                  <strong>Usuario:</strong> Puede reportar incidencias desde el portal de cliente.<br/>
                  <strong>Administrador (TI):</strong> Tiene acceso completo al panel de gestión de TI.
                </p>
              </div>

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
                        department: value === "user" ? "" : formData.department,
                        isTechnician: value === "admin" ? true : formData.isTechnician
                      })
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">Usuario (Cliente/Técnico)</SelectItem>
                      <SelectItem value="admin">Administrador (Jefe TI)</SelectItem>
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

                {/* Checkbox para técnico */}
                <div className="md:col-span-2">
                  <div className="flex items-center gap-3 p-4 border rounded-lg bg-blue-50/50 dark:bg-blue-900/10">
                    <input
                      type="checkbox"
                      id="isTechnician"
                      checked={formData.isTechnician || formData.role === "admin"}
                      onChange={(e) => setFormData({ ...formData, isTechnician: e.target.checked })}
                      disabled={formData.role === "admin"}
                      className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <label htmlFor="isTechnician" className="font-medium cursor-pointer">
                        Es Técnico de Soporte
                      </label>
                      <p className="text-sm text-muted-foreground">
                        Podrá ser asignado a incidencias para resolverlas
                      </p>
                    </div>
                  </div>
                </div>

                {/* Especialidad (solo si es técnico) */}
                {(formData.isTechnician || formData.role === "admin") && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2">
                      Especialidad del Técnico <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={formData.specialty}
                      onValueChange={(value) => setFormData({ ...formData, specialty: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar especialidad..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Soporte Internet">Soporte Internet (WiFi, Fibra, ONT)</SelectItem>
                        <SelectItem value="Soporte TV">Soporte TV (Cable, Decodificadores)</SelectItem>
                        <SelectItem value="Soporte Telefonía">Soporte Telefonía (Líneas fijas)</SelectItem>
                        <SelectItem value="Soporte Empresarial">Soporte Empresarial (VPN, IP Dedicada)</SelectItem>
                        <SelectItem value="Redes e Infraestructura">Redes e Infraestructura (Firewall, Switches)</SelectItem>
                        <SelectItem value="Soporte General">Soporte General (Todas las áreas)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className={formData.isTechnician || formData.role === "admin" ? "" : "md:col-span-2"}>
                  <label className="block text-sm font-medium mb-2">
                    Departamento
                  </label>
                  <Input
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="Ej: TI, Soporte, Operaciones"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 text-red-700">
                  <AlertCircle className="w-5 h-5" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? "Creando..." : "Crear Usuario"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setMode("list")}>
                  Cancelar
                </Button>
              </div>
            </form>
          )}

          {mode === "list" && (
            <div className="space-y-4">
              {/* Filtros */}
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
                <Select value={filterRole} onValueChange={(v: any) => setFilterRole(v)}>
                  <SelectTrigger className="w-40">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="admin">Solo Admins</SelectItem>
                    <SelectItem value="user">Solo Usuarios</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="icon" onClick={loadUsers}>
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>

              {/* Estadísticas */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-blue-600">{users.length}</p>
                  <p className="text-sm text-muted-foreground">Total Usuarios</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-green-600">
                    {users.filter(u => (u as any).is_technician === true || u.role === 'admin').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Técnicos</p>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-orange-600">
                    {users.filter(u => u.role === 'user' && (u as any).is_technician !== true).length}
                  </p>
                  <p className="text-sm text-muted-foreground">Clientes</p>
                </div>
              </div>

              {success && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 text-green-700">
                  <Check className="w-5 h-5" />
                  <p className="text-sm">{success}</p>
                </div>
              )}

              {/* Lista de usuarios */}
              {loadingUsers ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Cargando usuarios...</p>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-8 bg-muted/50 rounded-lg">
                  <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-muted-foreground">No se encontraron usuarios</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {filteredUsers.map(user => (
                    <div 
                      key={user.id} 
                      className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
                          user.role === 'admin' ? 'bg-gradient-to-br from-blue-500 to-indigo-600' : 'bg-gray-400'
                        }`}>
                          {user.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="font-medium flex items-center gap-2">
                            {user.full_name || 'Sin nombre'}
                            {user.role === 'admin' && (
                              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Shield className="w-3 h-3" /> Técnico TI
                              </span>
                            )}
                          </p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                          {user.department && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <Building className="w-3 h-3" /> {user.department}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="text-red-500 hover:text-red-700 hover:bg-red-100"
                        onClick={() => handleDeleteUser(user.id, user.full_name)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      {/* Tab: Equipo Técnico */}
      {activeTab === "technicians" && (
        <div className="space-y-6">
          {/* Resumen del equipo */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{technicians.length}</p>
                  <p className="text-xs text-muted-foreground">Total Técnicos</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{technicians.filter(t => t.status === 'available').length}</p>
                  <p className="text-xs text-muted-foreground">Disponibles</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {technicians.length > 0 
                      ? (technicians.reduce((a, t) => a + t.avgResolutionTime, 0) / technicians.length).toFixed(1) 
                      : 0}h
                  </p>
                  <p className="text-xs text-muted-foreground">Tiempo Prom.</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                  <Star className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {technicians.length > 0 
                      ? (technicians.reduce((a, t) => a + t.rating, 0) / technicians.length).toFixed(1) 
                      : 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Rating Prom.</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Lista de técnicos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {technicians.length === 0 ? (
              <Card className="col-span-2 p-8 text-center">
                <Wrench className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">No hay técnicos registrados</p>
                <p className="text-muted-foreground mb-4">
                  Crea usuarios con rol "Administrador (TI)" para que aparezcan aquí.
                </p>
                <Button onClick={() => { setActiveTab("users"); setMode("create"); }}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Crear Técnico
                </Button>
              </Card>
            ) : (
              technicians.map(tech => (
                <Card 
                  key={tech.id} 
                  className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                    selectedTechnician?.id === tech.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedTechnician(selectedTechnician?.id === tech.id ? null : tech)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                          {tech.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${getStatusColor(tech.status)} rounded-full border-2 border-white`} />
                      </div>
                      <div>
                        <p className="font-medium">{tech.name}</p>
                        <p className="text-sm text-muted-foreground">{tech.department}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      tech.status === 'available' 
                        ? 'bg-green-100 text-green-700' 
                        : tech.status === 'busy' 
                          ? 'bg-yellow-100 text-yellow-700' 
                          : 'bg-gray-100 text-gray-600'
                    }`}>
                      {getStatusText(tech.status)}
                    </span>
                  </div>

                  {/* Métricas rápidas */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="text-center p-2 bg-muted/50 rounded">
                      <p className="text-lg font-bold">{tech.assignedIncidents}</p>
                      <p className="text-xs text-muted-foreground">Asignadas</p>
                    </div>
                    <div className="text-center p-2 bg-muted/50 rounded">
                      <p className="text-lg font-bold">{tech.resolvedIncidents}</p>
                      <p className="text-xs text-muted-foreground">Resueltas</p>
                    </div>
                    <div className="text-center p-2 bg-muted/50 rounded">
                      <p className="text-lg font-bold">{tech.avgResolutionTime}h</p>
                      <p className="text-xs text-muted-foreground">Tiempo Prom.</p>
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {renderStars(tech.rating)}
                      <span className="text-sm ml-1 font-medium">{tech.rating}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MessageSquare className="w-4 h-4" />
                      {tech.reviews.length} reseñas
                    </div>
                  </div>

                  {/* Especialidades */}
                  <div className="flex flex-wrap gap-1 mt-3">
                    {tech.specialties.map(spec => (
                      <span key={spec} className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                        {spec}
                      </span>
                    ))}
                  </div>

                  {/* Detalle expandido */}
                  {selectedTechnician?.id === tech.id && (
                    <div className="mt-4 pt-4 border-t space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        {tech.email}
                      </div>
                      {tech.phone && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          {tech.phone}
                        </div>
                      )}
                      
                      {/* Reseñas de usuarios */}
                      <div className="mt-4">
                        <h4 className="font-medium flex items-center gap-2 mb-3">
                          <ThumbsUp className="w-4 h-4" />
                          Reseñas de Clientes
                        </h4>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {tech.reviews.map((review, idx) => (
                            <div key={idx} className="p-3 bg-muted/50 rounded-lg text-sm">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium">{review.userName}</span>
                                <div className="flex items-center gap-1">
                                  {Array.from({ length: review.rating }).map((_, i) => (
                                    <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                  ))}
                                </div>
                              </div>
                              <p className="text-muted-foreground">{review.comment}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(review.date).toLocaleDateString('es-PE')}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* Modal de credenciales */}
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
                <label className="text-xs text-muted-foreground">Contraseña</label>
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

            <div className="flex flex-col gap-2 mt-4">
              {/* Botón de enviar por correo */}
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={() => {
                  const subject = encodeURIComponent('Bienvenido a RedNova IMS - Tus Credenciales de Acceso')
                  const body = encodeURIComponent(
`Hola ${createdCredentials.name},

¡Bienvenido a RedNova IMS - Sistema de Gestión de Incidencias!

Tus credenciales de acceso son:

📧 Email: ${createdCredentials.email}
🔐 Contraseña: ${createdCredentials.password}

🌐 Accede al sistema en: ${window.location.origin}

Por seguridad, te recomendamos cambiar tu contraseña después del primer inicio de sesión.

Si tienes alguna duda, contacta al equipo de TI.

Saludos,
Equipo Red Nova`)
                  window.open(`mailto:${createdCredentials.email}?subject=${subject}&body=${body}`, '_blank')
                }}
              >
                <Mail className="w-4 h-4 mr-2" />
                Enviar Credenciales por Email
              </Button>
              
              <div className="flex gap-2">
                <Button 
                  className="flex-1"
                  variant="outline"
                  onClick={() => {
                    const text = `Bienvenido a RedNova IMS!\n\nTus credenciales de acceso:\nEmail: ${createdCredentials.email}\nContraseña: ${createdCredentials.password}\n\nAccede en: ${window.location.origin}`
                    copyToClipboard(text, 'all')
                  }}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  {copiedField === 'all' ? '¡Copiado!' : 'Copiar Todo'}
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
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
