"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { X } from "lucide-react"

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

type IncidentDetailProps = {
  incident: Incident
  onClose: () => void
  onUpdate: (id: string, updates: Partial<Incident>) => void
}

export function IncidentDetail({ incident, onClose, onUpdate }: IncidentDetailProps) {
  const [formData, setFormData] = useState(incident)
  const [isEditing, setIsEditing] = useState(false)

  const handleSave = () => {
    onUpdate(incident.id, formData)
    setIsEditing(false)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {isEditing ? (
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="text-2xl font-bold mb-2"
                />
              ) : (
                <h2 className="text-2xl font-bold mb-2">{formData.title}</h2>
              )}
              <p className="text-sm text-muted-foreground">ID: {incident.id}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Status and Priority */}
          <div className="flex gap-4 flex-wrap">
            <div>
              <label className="block text-sm font-medium mb-2">Prioridad</label>
              {isEditing ? (
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="low">Baja</option>
                  <option value="medium">Media</option>
                  <option value="high">Alta</option>
                  <option value="critical">Crítica</option>
                </select>
              ) : (
                <span className={`px-3 py-1 rounded text-sm font-semibold ${getPriorityColor(formData.priority)}`}>
                  {formData.priority.toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Estado</label>
              {isEditing ? (
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="open">Abierta</option>
                  <option value="in-progress">En Progreso</option>
                  <option value="resolved">Resuelta</option>
                  <option value="closed">Cerrada</option>
                </select>
              ) : (
                <span className={`px-3 py-1 rounded text-sm font-semibold ${getStatusColor(formData.status)}`}>
                  {formData.status.toUpperCase()}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Descripción</label>
            {isEditing ? (
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                rows={4}
              />
            ) : (
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{formData.description}</p>
            )}
          </div>

          {/* Category and Impact */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Categoría</label>
              {isEditing ? (
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="Conectividad">Conectividad</option>
                  <option value="Aplicación">Aplicación</option>
                  <option value="Sistema">Sistema</option>
                  <option value="Hardware">Hardware</option>
                  <option value="Seguridad">Seguridad</option>
                </select>
              ) : (
                <p className="text-sm">{formData.category}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Impacto</label>
              {isEditing ? (
                <Input
                  type="text"
                  value={formData.impact || ""}
                  onChange={(e) => setFormData({ ...formData, impact: e.target.value })}
                  placeholder="Ej: 5000 usuarios"
                />
              ) : (
                <p className="text-sm">{formData.impact || "No especificado"}</p>
              )}
            </div>
          </div>

          {/* Assigned To */}
          <div>
            <label className="block text-sm font-medium mb-2">Asignado a</label>
            {isEditing ? (
              <Input
                type="text"
                value={formData.assignedTo || ""}
                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                placeholder="Nombre del técnico"
              />
            ) : (
              <p className="text-sm">{formData.assignedTo || "No asignado"}</p>
            )}
          </div>

          {/* Created Date */}
          <div>
            <label className="block text-sm font-medium mb-2">Fecha de Creación</label>
            <p className="text-sm text-muted-foreground">
              {new Date(formData.createdAt).toLocaleDateString("es-ES", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4 border-t">
            {isEditing ? (
              <>
                <Button onClick={handleSave} className="flex-1 bg-accent hover:bg-accent/90">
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
                <Button onClick={() => setIsEditing(true)} className="flex-1 bg-accent hover:bg-accent/90">
                  Editar
                </Button>
                <Button onClick={onClose} variant="outline" className="flex-1 bg-transparent">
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

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    open: "bg-blue-500 text-white",
    "in-progress": "bg-purple-500 text-white",
    resolved: "bg-green-500 text-white",
    closed: "bg-gray-500 text-white",
  }
  return colors[status] || "bg-gray-500 text-white"
}
