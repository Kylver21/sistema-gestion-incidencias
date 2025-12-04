"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { AlertCircle, CheckCircle, Clock, XCircle } from "lucide-react"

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

type IncidentListProps = {
  incidents: Incident[]
  onSelectIncident: (incident: Incident) => void
}

export function IncidentList({ incidents, onSelectIncident }: IncidentListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterPriority, setFilterPriority] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesPriority = filterPriority === "all" || incident.priority === filterPriority
    const matchesStatus = filterStatus === "all" || incident.status === filterStatus
    return matchesSearch && matchesPriority && matchesStatus
  })

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Mis Incidencias</h2>

        <div className="flex flex-col md:flex-row gap-4">
          <Input
            type="text"
            placeholder="Buscar incidencias..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="all">Todas las Prioridades</option>
            <option value="critical">Crítica</option>
            <option value="high">Alta</option>
            <option value="medium">Media</option>
            <option value="low">Baja</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="all">Todos los Estados</option>
            <option value="open">Abierta</option>
            <option value="in-progress">En Progreso</option>
            <option value="resolved">Resuelta</option>
            <option value="closed">Cerrada</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredIncidents.length === 0 ? (
          <Card className="col-span-full p-8 text-center text-muted-foreground">No se encontraron incidencias</Card>
        ) : (
          filteredIncidents.map((incident) => (
            <Card
              key={incident.id}
              onClick={() => onSelectIncident(incident)}
              className="p-4 cursor-pointer hover:shadow-lg hover:border-accent transition-all duration-200 hover:scale-105"
            >
              <div className="space-y-3">
                {/* Header with status icon */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm line-clamp-2">{incident.title}</h3>
                  </div>
                  <div className="flex-shrink-0">{getStatusIcon(incident.status)}</div>
                </div>

                {/* Description */}
                <p className="text-xs text-muted-foreground line-clamp-2">{incident.description}</p>

                {/* Priority and Category badges */}
                <div className="flex gap-2 flex-wrap">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${getPriorityColor(incident.priority)}`}>
                    {incident.priority.toUpperCase()}
                  </span>
                  <span className="px-2 py-1 bg-muted rounded text-xs">{incident.category}</span>
                </div>

                {/* Footer info */}
                <div className="pt-2 border-t space-y-1">
                  {incident.assignedTo && (
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium">Asignado:</span> {incident.assignedTo}
                    </p>
                  )}
                  {incident.impact && (
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium">Impacto:</span> {incident.impact}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {new Date(incident.createdAt).toLocaleDateString("es-ES")}
                  </p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

function getPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    critical: "bg-red-600 text-white",
    high: "bg-orange-500 text-white",
    medium: "bg-yellow-500 text-black",
    low: "bg-green-500 text-white",
  }
  return colors[priority] || "bg-gray-500 text-white"
}

function getStatusIcon(status: string) {
  const iconClass = "w-5 h-5"
  switch (status) {
    case "open":
      return <AlertCircle className={`${iconClass} text-blue-500`} />
    case "in-progress":
      return <Clock className={`${iconClass} text-purple-500`} />
    case "resolved":
      return <CheckCircle className={`${iconClass} text-green-500`} />
    case "closed":
      return <XCircle className={`${iconClass} text-gray-500`} />
    default:
      return null
  }
}
