"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Settings, User, Bell, Shield, Database, Palette, Mail, 
  Save, Moon, Sun, Monitor, Globe, Clock
} from "lucide-react"
import { useAuth } from "@/contexts/auth-context"

type SettingsSection = "profile" | "notifications" | "appearance" | "security" | "system"

export function SettingsPanel() {
  const { user, profile, signOut } = useAuth()
  const [activeSection, setActiveSection] = useState<SettingsSection>("profile")
  const [theme, setTheme] = useState<"light" | "dark" | "system">("system")
  const [saving, setSaving] = useState(false)

  const [profileData, setProfileData] = useState({
    fullName: profile?.full_name || "",
    email: user?.email || "",
    phone: profile?.phone || "",
    department: profile?.department || "",
  })

  const [notifications, setNotifications] = useState({
    emailNewIncident: true,
    emailAssigned: true,
    emailResolved: false,
    browserNotifications: true,
    criticalAlerts: true,
  })

  const handleSaveProfile = async () => {
    setSaving(true)
    // Aqui iria la logica para guardar en Supabase
    await new Promise(resolve => setTimeout(resolve, 1000))
    setSaving(false)
    alert("Perfil actualizado correctamente")
  }

  const sections = [
    { id: "profile", label: "Mi Perfil", icon: User },
    { id: "notifications", label: "Notificaciones", icon: Bell },
    { id: "appearance", label: "Apariencia", icon: Palette },
    { id: "security", label: "Seguridad", icon: Shield },
    { id: "system", label: "Sistema", icon: Database },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6" /> Configuracion
        </h1>
        <p className="text-muted-foreground">Administra tu cuenta y preferencias del sistema</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Menu lateral */}
        <Card className="lg:col-span-1 p-4">
          <nav className="space-y-1">
            {sections.map(section => {
              const Icon = section.icon
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id as SettingsSection)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                    activeSection === section.id
                      ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
                      : "hover:bg-muted"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{section.label}</span>
                </button>
              )
            })}
          </nav>
        </Card>

        {/* Contenido */}
        <Card className="lg:col-span-3 p-6">
          {activeSection === "profile" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-1">Mi Perfil</h2>
                <p className="text-sm text-muted-foreground">Actualiza tu informacion personal</p>
              </div>

              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-2xl font-bold text-blue-600">
                  {profileData.fullName.split(' ').map(n => n[0]).join('').substring(0, 2) || 'U'}
                </div>
                <div>
                  <Button variant="outline" size="sm">Cambiar foto</Button>
                  <p className="text-xs text-muted-foreground mt-1">JPG, PNG. Max 2MB</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nombre completo</label>
                  <Input
                    value={profileData.fullName}
                    onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <Input
                    value={profileData.email}
                    disabled
                    className="bg-muted"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Telefono</label>
                  <Input
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Departamento</label>
                  <Input
                    value={profileData.department}
                    onChange={(e) => setProfileData({ ...profileData, department: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <Button onClick={handleSaveProfile} disabled={saving}>
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? "Guardando..." : "Guardar Cambios"}
                </Button>
              </div>
            </div>
          )}

          {activeSection === "notifications" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-1">Notificaciones</h2>
                <p className="text-sm text-muted-foreground">Configura como recibir alertas</p>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4" /> Notificaciones por Email
                </h3>
                
                {[
                  { key: "emailNewIncident", label: "Nueva incidencia creada" },
                  { key: "emailAssigned", label: "Incidencia asignada a mi" },
                  { key: "emailResolved", label: "Incidencia resuelta" },
                ].map(item => (
                  <label key={item.key} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={notifications[item.key as keyof typeof notifications]}
                      onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                      className="w-5 h-5 rounded"
                    />
                  </label>
                ))}

                <h3 className="font-medium flex items-center gap-2 mt-6">
                  <Bell className="w-4 h-4" /> Notificaciones del Sistema
                </h3>

                <label className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span>Notificaciones del navegador</span>
                  <input
                    type="checkbox"
                    checked={notifications.browserNotifications}
                    onChange={(e) => setNotifications({ ...notifications, browserNotifications: e.target.checked })}
                    className="w-5 h-5 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                  <div>
                    <span className="font-medium text-red-700 dark:text-red-400">Alertas criticas</span>
                    <p className="text-xs text-red-600 dark:text-red-500">Recibir alerta inmediata para incidencias criticas</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.criticalAlerts}
                    onChange={(e) => setNotifications({ ...notifications, criticalAlerts: e.target.checked })}
                    className="w-5 h-5 rounded"
                  />
                </label>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <Button>
                  <Save className="w-4 h-4 mr-2" /> Guardar Preferencias
                </Button>
              </div>
            </div>
          )}

          {activeSection === "appearance" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-1">Apariencia</h2>
                <p className="text-sm text-muted-foreground">Personaliza la interfaz del sistema</p>
              </div>

              <div>
                <h3 className="font-medium mb-3">Tema</h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { id: "light", label: "Claro", icon: Sun },
                    { id: "dark", label: "Oscuro", icon: Moon },
                    { id: "system", label: "Sistema", icon: Monitor },
                  ].map(item => {
                    const Icon = item.icon
                    return (
                      <button
                        key={item.id}
                        onClick={() => setTheme(item.id as typeof theme)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          theme === item.id
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                            : "border-border hover:border-blue-200"
                        }`}
                      >
                        <Icon className={`w-8 h-8 mx-auto mb-2 ${theme === item.id ? "text-blue-600" : ""}`} />
                        <p className="text-sm font-medium">{item.label}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-3">Idioma</h3>
                <select className="w-full md:w-64 px-3 py-2 border rounded-lg bg-background">
                  <option value="es">Espanol (Peru)</option>
                  <option value="en">English</option>
                </select>
              </div>

              <div>
                <h3 className="font-medium mb-3">Zona Horaria</h3>
                <select className="w-full md:w-64 px-3 py-2 border rounded-lg bg-background">
                  <option value="America/Lima">America/Lima (UTC-5)</option>
                  <option value="America/Bogota">America/Bogota (UTC-5)</option>
                  <option value="America/Mexico_City">America/Mexico_City (UTC-6)</option>
                </select>
              </div>
            </div>
          )}

          {activeSection === "security" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-1">Seguridad</h2>
                <p className="text-sm text-muted-foreground">Gestiona la seguridad de tu cuenta</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h3 className="font-medium mb-2">Cambiar Contrasena</h3>
                  <p className="text-sm text-muted-foreground mb-4">Te enviaremos un enlace para restablecer tu contrasena</p>
                  <Button variant="outline">Enviar enlace de restablecimiento</Button>
                </div>

                <div className="p-4 bg-muted/50 rounded-lg">
                  <h3 className="font-medium mb-2">Sesiones Activas</h3>
                  <p className="text-sm text-muted-foreground mb-4">Dispositivos donde tu cuenta esta conectada</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 bg-background rounded">
                      <div className="flex items-center gap-3">
                        <Monitor className="w-5 h-5" />
                        <div>
                          <p className="text-sm font-medium">Windows - Chrome</p>
                          <p className="text-xs text-muted-foreground">Sesion actual</p>
                        </div>
                      </div>
                      <span className="text-xs text-green-600">Activa</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                  <h3 className="font-medium text-red-700 dark:text-red-400 mb-2">Cerrar Sesion</h3>
                  <p className="text-sm text-red-600 dark:text-red-500 mb-4">Cerrar sesion en este dispositivo</p>
                  <Button variant="destructive" onClick={signOut}>
                    Cerrar Sesion
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeSection === "system" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-1">Sistema</h2>
                <p className="text-sm text-muted-foreground">Informacion y configuracion del sistema</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Version del Sistema</p>
                  <p className="font-mono font-bold">v1.0.0</p>
                </div>
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Base de Datos</p>
                  <p className="font-mono font-bold">Supabase PostgreSQL</p>
                </div>
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Framework</p>
                  <p className="font-mono font-bold">Next.js 15</p>
                </div>
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Metodologia</p>
                  <p className="font-mono font-bold">ITIL v4</p>
                </div>
              </div>

              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <h3 className="font-medium text-blue-700 dark:text-blue-400 mb-2">RedNova IMS</h3>
                <p className="text-sm text-blue-600 dark:text-blue-500">
                  Sistema de Gestion de Incidencias desarrollado para RedNova Telecomunicaciones.
                  Basado en las mejores practicas de ITIL para la gestion de servicios de TI.
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
