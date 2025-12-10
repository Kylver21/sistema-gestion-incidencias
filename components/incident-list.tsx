"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { AlertCircle, CheckCircle, Clock, XCircle, Search, Filter, User, Hash, Calendar } from "lucide-react"
import type { Incident } from "@/types/incident"

type IncidentListProps = {
  incidents: Incident[]
  onSelectIncident: (incident: Incident) => void
}

export function IncidentList({ incidents, onSelectIncident }: IncidentListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterPriority, setFilterPriority] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.ticket_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.clientCode?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesPriority = filterPriority === "all" || incident.priority === filterPriority
    const matchesStatus = filterStatus === "all" || incident.status === filterStatus
    return matchesSearch && matchesPriority && matchesStatus
  })

  // Estadísticas rápidas
  const quickStats = {
    total: incidents.length,
    open: incidents.filter(i => i.status === 'open').length,
    inProgress: incidents.filter(i => i.status === 'in-progress').length,
    critical: incidents.filter(i => i.priority === 'critical').length,
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Lista de Incidencias</h2>
          <p className="text-muted-foreground">Gestiona todas las incidencias del sistema</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("grid")}
          >
            Grid
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
          >
            Lista
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <AlertCircle className="w-5 h-5 text-blue-600" />
          <div>
            <p className="text-lg font-bold">{quickStats.open}</p>
            <p className="text-xs text-muted-foreground">Abiertas</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
          <Clock className="w-5 h-5 text-purple-600" />
          <div>
            <p className="text-lg font-bold">{quickStats.inProgress}</p>
            <p className="text-xs text-muted-foreground">En Progreso</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <div>
            <p className="text-lg font-bold">{quickStats.critical}</p>
            <p className="text-xs text-muted-foreground">Críticas</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <Hash className="w-5 h-5 text-gray-600" />
          <div>
            <p className="text-lg font-bold">{quickStats.total}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar por título, ticket o código de cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent text-sm bg-background"
              >
                <option value="all">Todas las Prioridades</option>
                <option value="critical">🔴 Crítica</option>
                <option value="high">🟠 Alta</option>
                <option value="medium">🟡 Media</option>
                <option value="low">🟢 Baja</option>
              </select>
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent text-sm bg-background"
            >
              <option value="all">Todos los Estados</option>
              <option value="open">Abierta</option>
              <option value="in-progress">En Progreso</option>
              <option value="resolved">Resuelta</option>
              <option value="closed">Cerrada</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Mostrando <span className="font-medium">{filteredIncidents.length}</span> de {incidents.length} incidencias
        </p>
      </div>

      {/* Incident Cards/List */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredIncidents.length === 0 ? (
            <Card className="col-span-full p-8 text-center text-muted-foreground">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">No se encontraron incidencias</p>
              <p className="text-sm">Intenta ajustar los filtros de búsqueda</p>
            </Card>
          ) : (
            filteredIncidents.map((incident) => (
              <Card
                key={incident.id}
                onClick={() => onSelectIncident(incident)}
                className="p-4 cursor-pointer hover:shadow-lg hover:border-accent transition-all duration-200 group"
              >
                <div className="space-y-3">
                  {/* Header with ticket and status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      {incident.ticket_number && (
                        <span className="text-xs font-mono text-blue-600 dark:text-blue-400 font-medium">
                          {incident.ticket_number}
                        </span>
                      )}
                      <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {incident.title}
                      </h3>
                    </div>
                    <div className="flex-shrink-0">{getStatusIcon(incident.status)}</div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-muted-foreground line-clamp-2">{incident.description}</p>

                  {/* Priority and Category badges */}
                  <div className="flex gap-2 flex-wrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(incident.priority)}`}>
                      {getPriorityLabel(incident.priority)}
                    </span>
                    <span className="px-2 py-1 bg-muted rounded-full text-xs truncate max-w-[120px]">
                      {incident.category.split(' - ')[0]}
                    </span>
                  </div>

                  {/* Footer info */}
                  <div className="pt-3 border-t flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(incident.createdAt).toLocaleDateString("es-PE")}
                    </div>
                    {incident.assignedTo ? (
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        <span className="truncate max-w-[80px]">{incident.assignedTo}</span>
                      </div>
                    ) : (
                      <span className="text-orange-500 font-medium">Sin asignar</span>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      ) : (
        /* List View */
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Ticket</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Título</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Prioridad</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Estado</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Asignado</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredIncidents.map((incident) => (
                  <tr
                    key={incident.id}
                    onClick={() => onSelectIncident(incident)}
                    className="hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
                        {incident.ticket_number || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-sm truncate max-w-[200px]">{incident.title}</p>
                        <p className="text-xs text-muted-foreground">{incident.category.split(' - ')[0]}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(incident.priority)}`}>
                        {getPriorityLabel(incident.priority)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(incident.status)}
                        <span className="text-sm">{getStatusLabel(incident.status)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {incident.assignedTo || (
                        <span className="text-orange-500 text-xs">Sin asignar</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {new Date(incident.createdAt).toLocaleDateString("es-PE")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}

function getPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    critical: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    high: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    low: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  }
  return colors[priority] || "bg-gray-100 text-gray-700"
}

function getPriorityLabel(priority: string): string {
  const labels: Record<string, string> = {
    critical: "Crítica",
    high: "Alta",
    medium: "Media",
    low: "Baja",
  }
  return labels[priority] || priority
}

function getStatusIcon(status: string) {
  const iconClass = "w-4 h-4"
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

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    open: "Abierta",
    "in-progress": "En Progreso",
    resolved: "Resuelta",
    closed: "Cerrada",
  }
  return labels[status] || status
}
