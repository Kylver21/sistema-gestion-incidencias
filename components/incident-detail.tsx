"use client"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { X, User, MapPin, Phone, Mail, Calendar, Tag, AlertTriangle, UserCog, Clock, CheckCircle, Loader2 } from "lucide-react"
import { incidentService } from "@/lib/supabase"
import type { Incident } from "@/types/incident"

type IncidentDetailProps = {
  incident: Incident
  onClose: () => void
  onUpdate: (id: string, updates: Partial<Incident>) => void
}

type Technician = {
  id: string
  name: string
  specialty?: string
}

export function IncidentDetail({ incident, onClose, onUpdate }: IncidentDetailProps) {
  const [formData, setFormData] = useState(incident)
  const [isEditing, setIsEditing] = useState(false)
  const [showTechSelector, setShowTechSelector] = useState(false)
  const [technicians, setTechnicians] = useState<Technician[]>([])
  const [loadingTechs, setLoadingTechs] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  // Cargar técnicos desde Supabase
  useEffect(() => {
    const loadTechnicians = async () => {
      try {
        setLoadingTechs(true)
        const techs = await incidentService.getTechnicians()
        setTechnicians(techs)
      } catch (error) {
        console.error("Error loading technicians:", error)
      } finally {
        setLoadingTechs(false)
      }
    }
    loadTechnicians()
  }, [])

  const handleSave = async () => {
    try {
      setActionLoading(true)
      // Cuando se guarda desde edición, sí hay que llamar a Supabase
      const updated = await incidentService.update(incident.id, formData)
      onUpdate(incident.id, formData)
      setIsEditing(false)
    } catch (error: any) {
      console.error("Error saving:", error?.message || error)
      alert("Error al guardar: " + (error?.message || "Error desconocido"))
    } finally {
      setActionLoading(false)
    }
  }

  const handleQuickStatusChange = async (newStatus: Incident['status']) => {
    try {
      setActionLoading(true)
      const updated = await incidentService.changeStatus(incident.id, newStatus)
      setFormData({ ...formData, status: newStatus })
      // Solo actualizar estado local, ya se guardó en Supabase
      onUpdate(incident.id, { status: newStatus })
    } catch (error: any) {
      console.error("Error changing status:", error?.message || error)
      alert("Error al cambiar estado: " + (error?.message || "Error desconocido"))
    } finally {
      setActionLoading(false)
    }
  }

  const handleAssignTech = async (techName: string) => {
    try {
      setActionLoading(true)
      const updated = await incidentService.assign(incident.id, techName)
      setFormData({ ...formData, assignedTo: techName, status: 'in-progress' })
      setShowTechSelector(false)
      // Solo actualizar estado local, ya se guardó en Supabase
      onUpdate(incident.id, { assignedTo: techName, status: 'in-progress' })
    } catch (error: any) {
      console.error("Error assigning technician:", error?.message || error)
      alert("Error al asignar técnico: " + (error?.message || "Error desconocido"))
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Header con Ticket */}
          <div className="flex items-start justify-between border-b pb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                {incident.ticket_number && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded-full text-sm font-mono font-bold">
                    {incident.ticket_number}
                  </span>
                )}
                <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(formData.status)}`}>
                  {getStatusLabel(formData.status)}
                </span>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${getPriorityColor(formData.priority)}`}>
                  {getPriorityLabel(formData.priority)}
                </span>
              </div>
              {isEditing ? (
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="text-xl font-bold"
                />
              ) : (
                <h2 className="text-xl font-bold">{formData.title}</h2>
              )}
              <p className="text-sm text-muted-foreground mt-1">
                <Tag className="w-4 h-4 inline mr-1" />
                {formData.category}
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Acciones Rápidas - Solo visible si NO está en modo edición */}
          {!isEditing && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4" /> Acciones Rápidas
              </h3>
              <div className="flex flex-wrap gap-2">
                {formData.status === 'open' && (
                  <Button 
                    size="sm" 
                    onClick={() => handleQuickStatusChange('in-progress')}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    <Clock className="w-4 h-4 mr-1" /> Iniciar Atención
                  </Button>
                )}
                {formData.status === 'in-progress' && (
                  <Button 
                    size="sm" 
                    onClick={() => handleQuickStatusChange('resolved')}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" /> Marcar Resuelta
                  </Button>
                )}
                {formData.status === 'resolved' && (
                  <Button 
                    size="sm" 
                    onClick={() => handleQuickStatusChange('closed')}
                    variant="outline"
                  >
                    Cerrar Incidencia
                  </Button>
                )}
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => setShowTechSelector(!showTechSelector)}
                >
                  <UserCog className="w-4 h-4 mr-1" /> 
                  {formData.assignedTo ? 'Reasignar' : 'Asignar Técnico'}
                </Button>
              </div>

              {/* Selector de Técnicos - Ahora dinámico desde Supabase */}
              {showTechSelector && (
                <div className="mt-4 p-3 bg-white dark:bg-gray-800 rounded-lg border">
                  <p className="text-sm font-medium mb-2">Seleccionar Técnico:</p>
                  {loadingTechs ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                      <span className="ml-2 text-sm text-muted-foreground">Cargando técnicos...</span>
                    </div>
                  ) : technicians.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      No hay técnicos disponibles
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {technicians.map(tech => (
                        <button
                          key={tech.id}
                          onClick={() => handleAssignTech(tech.name)}
                          disabled={actionLoading}
                          className={`flex items-center gap-3 p-3 rounded-lg text-left transition-colors 
                            hover:bg-blue-50 dark:hover:bg-blue-900/30 cursor-pointer border border-transparent hover:border-blue-200
                            ${formData.assignedTo === tech.name ? 'bg-blue-100 dark:bg-blue-900/40 border-blue-300' : ''}
                            ${actionLoading ? 'opacity-50' : ''}`}
                        >
                          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm bg-blue-500">
                            {tech.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{tech.name}</p>
                            <p className="text-xs text-muted-foreground">{tech.specialty || 'Soporte General'}</p>
                          </div>
                          {formData.assignedTo === tech.name && (
                            <span className="text-xs text-green-600 font-medium">✓ Asignado</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Información del Cliente */}
          {(incident.clientCode || incident.clientName) && (
            <div className="bg-muted/50 rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <User className="w-4 h-4" /> Datos del Cliente
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                {incident.clientCode && (
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Código:</span>
                    <span className="font-mono font-medium">{incident.clientCode}</span>
                  </div>
                )}
                {incident.clientName && (
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Nombre:</span>
                    <span className="font-medium">{incident.clientName}</span>
                  </div>
                )}
                {incident.reportedByPhone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{incident.reportedByPhone}</span>
                  </div>
                )}
                {incident.reportedByEmail && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{incident.reportedByEmail}</span>
                  </div>
                )}
                {incident.serviceAddress && (
                  <div className="flex items-start gap-2 md:col-span-2">
                    <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                    <span>{incident.serviceAddress}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Estado y Prioridad Editables */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Prioridad</label>
              {isEditing ? (
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                >
                  <option value="low">🟢 Baja</option>
                  <option value="medium">🟡 Media</option>
                  <option value="high">🟠 Alta</option>
                  <option value="critical">🔴 Crítica</option>
                </select>
              ) : (
                <span className={`inline-block px-3 py-1 rounded text-sm font-semibold ${getPriorityColor(formData.priority)}`}>
                  {getPriorityLabel(formData.priority)}
                </span>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Estado</label>
              {isEditing ? (
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                >
                  <option value="open">Abierta</option>
                  <option value="in-progress">En Progreso</option>
                  <option value="resolved">Resuelta</option>
                  <option value="closed">Cerrada</option>
                </select>
              ) : (
                <span className={`inline-block px-3 py-1 rounded text-sm font-semibold ${getStatusColor(formData.status)}`}>
                  {getStatusLabel(formData.status)}
                </span>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Impacto</label>
              {isEditing ? (
                <select
                  value={formData.impact || "medium"}
                  onChange={(e) => setFormData({ ...formData, impact: e.target.value as "low" | "medium" | "high" })}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                >
                  <option value="low">🟢 Bajo</option>
                  <option value="medium">🟡 Medio</option>
                  <option value="high">🔴 Alto</option>
                </select>
              ) : (
                <p className="text-sm">{getImpactLabel(formData.impact) || "No especificado"}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Asignado a</label>
              {isEditing ? (
                <select
                  value={formData.assignedTo || ""}
                  onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value || undefined })}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                >
                  <option value="">Sin asignar</option>
                  {technicians.map(tech => (
                    <option key={tech.id} value={tech.name}>{tech.name} - {tech.specialty || 'Soporte General'}</option>
                  ))}
                </select>
              ) : (
                <p className="text-sm">{formData.assignedTo || "Sin asignar"}</p>
              )}
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-medium mb-2">Descripción del Problema</label>
            {isEditing ? (
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                rows={4}
              />
            ) : (
              <div className="bg-muted/30 p-3 rounded-lg">
                <p className="text-sm whitespace-pre-wrap">{formData.description}</p>
              </div>
            )}
          </div>

          {/* Fecha */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>Creado: {new Date(formData.createdAt).toLocaleDateString("es-PE", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}</span>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4 border-t">
            {isEditing ? (
              <>
                <Button onClick={handleSave} className="flex-1 bg-blue-600 hover:bg-blue-700">
                  Guardar Cambios
                </Button>
                <Button
                  onClick={() => {
                    setFormData(incident)
                    setIsEditing(false)
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </>
            ) : (
              <>
                <Button onClick={() => setIsEditing(true)} className="flex-1 bg-blue-600 hover:bg-blue-700">
                  Editar Incidencia
                </Button>
                <Button onClick={onClose} variant="outline" className="flex-1">
                  Cerrar
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>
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

function getPriorityLabel(priority: string): string {
  const labels: Record<string, string> = {
    critical: "🔴 Crítica",
    high: "🟠 Alta",
    medium: "🟡 Media",
    low: "🟢 Baja",
  }
  return labels[priority] || priority
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    open: "bg-blue-500 text-white",
    "in-progress": "bg-purple-500 text-white",
    resolved: "bg-green-500 text-white",
    closed: "bg-gray-500 text-white",
  }
  return colors[status] || "bg-gray-500 text-white"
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

function getImpactLabel(impact: string): string {
  const labels: Record<string, string> = {
    low: "🟢 Bajo",
    medium: "🟡 Medio",
    high: "🔴 Alto",
  }
  return labels[impact] || impact
}
