"use client"

import { Button } from "@/components/ui/button"

type SidebarProps = {
  currentView: "dashboard" | "new" | "list"
  onViewChange: (view: "dashboard" | "new" | "list") => void
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "new", label: "Nueva Incidencia", icon: "➕" },
    { id: "list", label: "Mis Incidencias", icon: "📋" },
  ]

  return (
    <aside className="w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <h2 className="font-semibold text-lg">Navegación</h2>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <Button
            key={item.id}
            onClick={() => onViewChange(item.id as "dashboard" | "new" | "list")}
            variant={currentView === item.id ? "default" : "ghost"}
            className={`w-full justify-start gap-3 ${
              currentView === item.id
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            }`}
          >
            <span>{item.icon}</span>
            {item.label}
          </Button>
        ))}
      </nav>
      <div className="p-4 border-t border-sidebar-border text-xs text-sidebar-foreground/60">
        <p>v1.0.0</p>
        <p>ITIL v4 Compliant</p>
      </div>
    </aside>
  )
}
