"use client"

import { 
  LayoutDashboard, 
  Plus, 
  List, 
  Users, 
  BarChart3,
  Settings,
  FileText,
  AlertCircle
} from "lucide-react"
import { cn } from "@/lib/utils"

type ViewType = "dashboard" | "new" | "list" | "detail" | "users" | "reports" | "knowledge" | "settings"

type ITSidebarProps = {
  currentView: string
  onNavigate: (view: ViewType) => void
  incidentCounts?: {
    open: number
    critical: number
  }
}

export function ITSidebar({ currentView, onNavigate, incidentCounts }: ITSidebarProps) {
  const menuItems = [
    { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { id: "new", icon: Plus, label: "Nueva Incidencia" },
    { 
      id: "list", 
      icon: List, 
      label: "Lista de Incidencias",
      badge: incidentCounts?.open || undefined
    },
    { id: "users", icon: Users, label: "Gestion de Usuarios" },
    { id: "reports", icon: BarChart3, label: "Reportes" },
    { id: "knowledge", icon: FileText, label: "Base de Conocimiento" },
  ]

  return (
    <aside className="w-64 border-r bg-muted/40 flex flex-col">
      {/* Logo */}
      <div className="h-16 border-b flex items-center px-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            RedNova IMS
          </h1>
        </div>
      </div>

      {/* Critical Alert Banner */}
      {incidentCounts && incidentCounts.critical > 0 && (
        <div className="mx-4 mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span className="text-sm font-medium text-red-700 dark:text-red-400">
              {incidentCounts.critical} crítica{incidentCounts.critical > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        <div className="text-xs font-semibold text-muted-foreground uppercase mb-4 px-2">
          Panel de TI
        </div>
        
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = currentView === item.id

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as ViewType)}
              className={cn(
                "w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </div>
              {item.badge && item.badge > 0 && (
                <span className={cn(
                  "px-2 py-0.5 text-xs font-bold rounded-full",
                  isActive 
                    ? "bg-white/20 text-white" 
                    : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                )}>
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t">
        <button 
          onClick={() => onNavigate("settings")}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
            currentView === "settings"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          )}
        >
          <Settings className="h-5 w-5" />
          <span className="font-medium">Configuracion</span>
        </button>
        <p className="text-xs text-center text-muted-foreground mt-3">
          IMS v1.0.0 - RedNova
        </p>
      </div>
    </aside>
  )
}
