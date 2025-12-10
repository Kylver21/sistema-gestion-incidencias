"use client"

import { useState, useMemo } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, Legend, Area, AreaChart 
} from "recharts"
import { 
  Download, Calendar, TrendingUp, Users, Clock, AlertTriangle,
  FileText, Filter
} from "lucide-react"
import type { Incident } from "@/types/incident"

type ReportsProps = {
  incidents: Incident[]
}

export function Reports({ incidents }: ReportsProps) {
  const [dateRange, setDateRange] = useState<"week" | "month" | "quarter" | "year">("month")
  const [reportType, setReportType] = useState<"general" | "priority" | "category" | "technician">("general")

  // Estadísticas generales
  const stats = useMemo(() => {
    const now = new Date()
    const filterDate = new Date()
    
    switch (dateRange) {
      case "week": filterDate.setDate(now.getDate() - 7); break
      case "month": filterDate.setMonth(now.getMonth() - 1); break
      case "quarter": filterDate.setMonth(now.getMonth() - 3); break
      case "year": filterDate.setFullYear(now.getFullYear() - 1); break
    }

    const filtered = incidents.filter(i => new Date(i.createdAt) >= filterDate)
    
    const resolved = filtered.filter(i => i.status === 'resolved' || i.status === 'closed')
    const avgResolutionTime = resolved.length > 0 
      ? resolved.reduce((acc, i) => {
          if (i.resolvedAt) {
            const created = new Date(i.createdAt).getTime()
            const resolvedAt = new Date(i.resolvedAt).getTime()
            return acc + (resolvedAt - created)
          }
          return acc
        }, 0) / resolved.length / (1000 * 60 * 60) // Convertir a horas
      : 0

    return {
      total: filtered.length,
      open: filtered.filter(i => i.status === 'open').length,
      inProgress: filtered.filter(i => i.status === 'in-progress').length,
      resolved: resolved.length,
      critical: filtered.filter(i => i.priority === 'critical').length,
      avgResolutionHours: Math.round(avgResolutionTime * 10) / 10,
      resolutionRate: filtered.length > 0 ? Math.round((resolved.length / filtered.length) * 100) : 0,
    }
  }, [incidents, dateRange])

  // Datos por prioridad
  const priorityData = useMemo(() => [
    { name: "Critica", value: incidents.filter(i => i.priority === 'critical').length, color: "#dc2626" },
    { name: "Alta", value: incidents.filter(i => i.priority === 'high').length, color: "#ea580c" },
    { name: "Media", value: incidents.filter(i => i.priority === 'medium').length, color: "#f59e0b" },
    { name: "Baja", value: incidents.filter(i => i.priority === 'low').length, color: "#10b981" },
  ], [incidents])

  // Datos por categoria
  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {}
    incidents.forEach(i => {
      const cat = i.category.split(' - ')[0]
      counts[cat] = (counts[cat] || 0) + 1
    })
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [incidents])

  // Datos por tecnico
  const technicianData = useMemo(() => {
    const counts: Record<string, { assigned: number, resolved: number }> = {}
    incidents.forEach(i => {
      if (i.assignedTo) {
        if (!counts[i.assignedTo]) counts[i.assignedTo] = { assigned: 0, resolved: 0 }
        counts[i.assignedTo].assigned++
        if (i.status === 'resolved' || i.status === 'closed') {
          counts[i.assignedTo].resolved++
        }
      }
    })
    return Object.entries(counts)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.assigned - a.assigned)
  }, [incidents])

  // Tendencia por dia (ultimos 30 dias)
  const trendData = useMemo(() => {
    const days: Record<string, { created: number, resolved: number }> = {}
    const now = new Date()
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      const key = date.toISOString().split('T')[0]
      days[key] = { created: 0, resolved: 0 }
    }

    incidents.forEach(i => {
      const createdKey = i.createdAt.split('T')[0]
      if (days[createdKey]) days[createdKey].created++
      
      if (i.resolvedAt) {
        const resolvedKey = i.resolvedAt.split('T')[0]
        if (days[resolvedKey]) days[resolvedKey].resolved++
      }
    })

    return Object.entries(days).map(([date, data]) => ({
      date: new Date(date).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }),
      ...data
    }))
  }, [incidents])

  const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444"]

  const handleExport = () => {
    // Generar CSV
    const headers = ["Ticket", "Titulo", "Categoria", "Prioridad", "Estado", "Asignado", "Creado", "Resuelto"]
    const rows = incidents.map(i => [
      i.ticket_number || '',
      i.title,
      i.category,
      i.priority,
      i.status,
      i.assignedTo || '',
      new Date(i.createdAt).toLocaleDateString('es-PE'),
      i.resolvedAt ? new Date(i.resolvedAt).toLocaleDateString('es-PE') : ''
    ])
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `reporte-incidencias-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reportes y Metricas</h1>
          <p className="text-muted-foreground">Analisis de incidencias y rendimiento del equipo</p>
        </div>
        <div className="flex gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as any)}
            className="px-3 py-2 border rounded-lg bg-background"
          >
            <option value="week">Ultima semana</option>
            <option value="month">Ultimo mes</option>
            <option value="quarter">Ultimo trimestre</option>
            <option value="year">Ultimo ano</option>
          </select>
          <Button onClick={handleExport} variant="outline">
            <Download className="w-4 h-4 mr-2" /> Exportar CSV
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.open}</p>
              <p className="text-xs text-muted-foreground">Abiertas</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <Clock className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.inProgress}</p>
              <p className="text-xs text-muted-foreground">En Progreso</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.resolutionRate}%</p>
              <p className="text-xs text-muted-foreground">Tasa Resolucion</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.critical}</p>
              <p className="text-xs text-muted-foreground">Criticas</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.avgResolutionHours}h</p>
              <p className="text-xs text-muted-foreground">Tiempo Prom.</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tendencia */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Tendencia de Incidencias (30 dias)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="created" name="Creadas" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
            <Area type="monotone" dataKey="resolved" name="Resueltas" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Graficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Por Prioridad */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Distribucion por Prioridad</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={priorityData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Por Categoria */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Incidencias por Servicio</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={categoryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Rendimiento por Tecnico */}
      {technicianData.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Rendimiento por Tecnico</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={technicianData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="assigned" name="Asignadas" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="resolved" name="Resueltas" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  )
}
