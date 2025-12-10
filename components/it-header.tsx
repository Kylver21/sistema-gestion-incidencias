"use client"

import { useState, useRef, useEffect } from "react"
import { Bell, Search, Settings, User, LogOut, ChevronDown, HelpCircle, Moon, Sun, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/contexts/auth-context"

interface ITHeaderProps {
  onNavigate?: (view: string) => void
}

export function ITHeader({ onNavigate }: ITHeaderProps) {
  const { user, profile, signOut } = useAuth()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  // Cerrar menus al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false)
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    window.location.href = '/'
  }

  const notifications = [
    { id: 1, title: "Nueva incidencia critica", message: "Se ha reportado una caida del sistema ERP", time: "Hace 5 min", unread: true },
    { id: 2, title: "Incidencia resuelta", message: "INC-2024-HW-00045 marcada como resuelta", time: "Hace 1 hora", unread: true },
    { id: 3, title: "Asignacion pendiente", message: "Tienes 3 incidencias sin asignar", time: "Hace 2 horas", unread: false },
  ]

  const unreadCount = notifications.filter(n => n.unread).length

  const userInitials = profile?.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'TI'

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-6 gap-4">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar incidencias..."
              className="pl-10 bg-muted/50"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Notificaciones */}
          <div className="relative" ref={notifRef}>
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-red-600 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                  {unreadCount}
                </span>
              )}
            </Button>

            {/* Dropdown de notificaciones */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-900 border rounded-lg shadow-xl z-50">
                <div className="p-3 border-b flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-t-lg">
                  <h3 className="font-semibold">Notificaciones</h3>
                  <Button variant="ghost" size="sm" className="text-xs text-blue-600 hover:text-blue-700">
                    Marcar todas como leidas
                  </Button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.map(notif => (
                    <div 
                      key={notif.id} 
                      className={`p-3 border-b last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors ${
                        notif.unread 
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-l-4 border-l-blue-500' 
                          : 'bg-white dark:bg-gray-900'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {notif.unread && <span className="w-2 h-2 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />}
                        <div className={notif.unread ? '' : 'ml-4'}>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{notif.title}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">{notif.message}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{notif.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-2 border-t bg-gray-50 dark:bg-gray-800 rounded-b-lg">
                  <Button variant="ghost" className="w-full text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
                    Ver todas las notificaciones
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Menu de usuario */}
          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 ml-2 pl-3 border-l hover:bg-muted/50 py-2 px-3 rounded-lg transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-sm font-bold">
                {userInitials}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-sm font-medium">{profile?.full_name || 'Admin TI'}</p>
                <p className="text-xs text-muted-foreground">{profile?.role === 'admin' ? 'Equipo Tecnico' : 'Usuario'}</p>
              </div>
              <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown de usuario */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-popover border rounded-lg shadow-lg z-50">
                <div className="p-4 border-b">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold">
                      {userInitials}
                    </div>
                    <div>
                      <p className="font-medium">{profile?.full_name || 'Admin TI'}</p>
                      <p className="text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                  </div>
                </div>

                <div className="p-2">
                  <button 
                    onClick={() => { onNavigate?.('settings'); setShowUserMenu(false) }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-muted rounded-md transition-colors text-left"
                  >
                    <User className="h-4 w-4" /> Mi Perfil
                  </button>
                  <button 
                    onClick={() => { onNavigate?.('settings'); setShowUserMenu(false) }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-muted rounded-md transition-colors text-left"
                  >
                    <Settings className="h-4 w-4" /> Configuracion
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-muted rounded-md transition-colors text-left">
                    <HelpCircle className="h-4 w-4" /> Ayuda y Soporte
                  </button>
                </div>

                <div className="border-t p-2">
                  <div className="flex items-center justify-between px-3 py-2 text-sm">
                    <span className="flex items-center gap-3">
                      <Moon className="h-4 w-4" /> Tema oscuro
                    </span>
                    <button className="w-10 h-5 bg-muted rounded-full relative">
                      <span className="absolute left-1 top-0.5 w-4 h-4 bg-background rounded-full shadow" />
                    </button>
                  </div>
                </div>

                <div className="border-t p-2">
                  <button 
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors text-left"
                  >
                    <LogOut className="h-4 w-4" /> Cerrar Sesion
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
