"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ChevronLeft } from "lucide-react"

type IncidentFormProps = {
  onSubmit: (incident: {
    title: string
    description: string
    priority: "critical" | "high" | "medium" | "low"
    status: "open" | "in-progress" | "resolved" | "closed"
    category: string
    assignedTo?: string
    impact?: string
  }) => void
  onBack: () => void
  selectedType?: string
}

export function IncidentForm({ onSubmit, onBack, selectedType }: IncidentFormProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "high" as const,
    status: "open" as const,
    category: selectedType || "Conectividad",
    assignedTo: "",
    impact: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
    setFormData({
      title: "",
      description: "",
      priority: "high",
      status: "open",
      category: selectedType || "Conectividad",
      assignedTo: "",
      impact: "",
    })
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-6 flex items-center gap-2">
        <button onClick={onBack} className="p-2 hover:bg-muted rounded-lg transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-2xl font-bold">Detalles de la Incidencia</h2>
          <p className="text-sm text-muted-foreground">Tipo: {selectedType}</p>
        </div>
      </div>

      <Card className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Título</label>
            <Input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Descripción breve del incidente"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Descripción Detallada</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Proporcione detalles completos del incidente"
              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              rows={5}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Prioridad</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
                <option value="critical">Crítica</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Categoría</label>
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
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Asignado a</label>
              <Input
                type="text"
                value={formData.assignedTo}
                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                placeholder="Nombre del técnico"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Impacto</label>
              <Input
                type="text"
                value={formData.impact}
                onChange={(e) => setFormData({ ...formData, impact: e.target.value })}
                placeholder="Ej: 5000 usuarios"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground">
              Registrar Incidencia
            </Button>
            <Button type="button" variant="outline" className="flex-1 bg-transparent" onClick={onBack}>
              Atrás
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
