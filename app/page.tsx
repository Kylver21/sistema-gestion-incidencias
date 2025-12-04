"use client"

import { useState } from "react"
import { Dashboard } from "@/components/dashboard"
import { IncidentForm } from "@/components/incident-form"
import { IncidentTypeSelector } from "@/components/incident-type-selector"
import { IncidentList } from "@/components/incident-list"
import { IncidentDetail } from "@/components/incident-detail"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"

type Incident = {
  id: string
  title: string
  description: string
  priority: "critical" | "high" | "medium" | "low"
  status: "open" | "in-progress" | "resolved" | "closed"
  category: string
  createdAt: string
  assignedTo?: string
  impact?: string
}

export default function Home() {
  const [currentView, setCurrentView] = useState<"dashboard" | "new" | "list">("dashboard")
  const [selectedIncidentType, setSelectedIncidentType] = useState<string | null>(null)
  const [incidents, setIncidents] = useState<Incident[]>([
    {
      id: "1",
      title: "Caída de servicio en región norte",
      description: "Pérdida de conectividad en la región norte",
      priority: "critical",
      status: "in-progress",
      category: "Conectividad",
      createdAt: "2025-10-27T10:30:00",
      assignedTo: "Carlos López",
      impact: "5000 usuarios",
    },
    {
      id: "2",
      title: "Lentitud en portal de clientes",
      description: "El portal de clientes presenta lentitud",
      priority: "high",
      status: "open",
      category: "Aplicación",
      createdAt: "2025-10-27T09:15:00",
      impact: "1200 usuarios",
    },
    {
      id: "3",
      title: "Fallo en sistema de facturación",
      description: "Error en generación de facturas",
      priority: "high",
      status: "resolved",
      category: "Sistema",
      createdAt: "2025-10-26T14:20:00",
      assignedTo: "María García",
    },
  ])

  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)

  const handleAddIncident = (newIncident: Omit<Incident, "id" | "createdAt">) => {
    const incident: Incident = {
      ...newIncident,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }
    setIncidents([incident, ...incidents])
    setCurrentView("list")
    setSelectedIncidentType(null)
  }

  const handleUpdateIncident = (id: string, updates: Partial<Incident>) => {
    setIncidents(incidents.map((inc) => (inc.id === id ? { ...inc, ...updates } : inc)))
  }

  const handleSelectType = (typeId: string, typeName: string) => {
    setSelectedIncidentType(typeName)
  }

  const handleBackFromForm = () => {
    setSelectedIncidentType(null)
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto">
          {currentView === "dashboard" && <Dashboard incidents={incidents} />}
          {currentView === "new" && !selectedIncidentType && (
            <IncidentTypeSelector onSelectType={handleSelectType} onCancel={() => setCurrentView("dashboard")} />
          )}
          {currentView === "new" && selectedIncidentType && (
            <IncidentForm
              onSubmit={handleAddIncident}
              onBack={handleBackFromForm}
              selectedType={selectedIncidentType}
            />
          )}
          {currentView === "list" && <IncidentList incidents={incidents} onSelectIncident={setSelectedIncident} />}
        </main>
      </div>

      {selectedIncident && (
        <IncidentDetail
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onUpdate={handleUpdateIncident}
        />
      )}
    </div>
  )
}
