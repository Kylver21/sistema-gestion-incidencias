"use client"

import { useState, useMemo } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, Area, AreaChart 
} from "recharts"
import { 
  Download, TrendingUp, Clock, AlertTriangle,
  FileText, Star, CheckCircle, XCircle, Timer
} from "lucide-react"
import type { Incident } from "@/types/incident"

type ReportsProps = {
  incidents: Incident[]
}

export function Reports({ incidents }: ReportsProps) {
  const [dateRange, setDateRange] = useState<"week" | "month" | "quarter" | "year">("year")

  // Filtrar incidencias por rango de fecha
  const filteredIncidents = useMemo(() => {
    const now = new Date()
    const filterDate = new Date()
    
    switch (dateRange) {
      case "week": filterDate.setDate(now.getDate() - 7); break
      case "month": filterDate.setMonth(now.getMonth() - 1); break
      case "quarter": filterDate.setMonth(now.getMonth() - 3); break
      case "year": filterDate.setFullYear(now.getFullYear() - 1); break
    }

    return incidents.filter(i => new Date(i.createdAt) >= filterDate)
  }, [incidents, dateRange])

  // Estadísticas generales
  const stats = useMemo(() => {
    const resolved = filteredIncidents.filter(i => i.status === 'resolved' || i.status === 'closed')
    const avgResolutionTime = resolved.length > 0 
      ? resolved.reduce((acc, i) => {
          if (i.resolvedAt) {
            const created = new Date(i.createdAt).getTime()
            const resolvedAt = new Date(i.resolvedAt).getTime()
            return acc + (resolvedAt - created)
          }
          return acc
        }, 0) / resolved.length / (1000 * 60 * 60)
      : 0

    return {
      total: filteredIncidents.length,
      open: filteredIncidents.filter(i => i.status === 'open').length,
      inProgress: filteredIncidents.filter(i => i.status === 'in-progress').length,
      resolved: resolved.length,
      critical: filteredIncidents.filter(i => i.priority === 'critical').length,
      avgResolutionHours: Math.round(avgResolutionTime * 10) / 10,
      resolutionRate: filteredIncidents.length > 0 ? Math.round((resolved.length / filteredIncidents.length) * 100) : 0,
    }
  }, [filteredIncidents])

  // Datos por prioridad
  const priorityData = useMemo(() => [
    { name: "Crítica", value: filteredIncidents.filter(i => i.priority === 'critical').length, color: "#dc2626" },
    { name: "Alta", value: filteredIncidents.filter(i => i.priority === 'high').length, color: "#ea580c" },
    { name: "Media", value: filteredIncidents.filter(i => i.priority === 'medium').length, color: "#f59e0b" },
    { name: "Baja", value: filteredIncidents.filter(i => i.priority === 'low').length, color: "#10b981" },
  ].filter(d => d.value > 0), [filteredIncidents])

  // Datos por categoria
  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {}
    filteredIncidents.forEach(i => {
      const cat = i.category.split(' - ')[0]
      counts[cat] = (counts[cat] || 0) + 1
    })
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
  }, [filteredIncidents])

  // Datos por técnico (mejorado)
  const technicianData = useMemo(() => {
    const counts: Record<string, { 
      assigned: number, 
      resolved: number, 
      pending: number,
      avgTime: number,
      rating: number,
      ratingCount: number
    }> = {}
    
    filteredIncidents.forEach(i => {
      if (i.assignedTo) {
        if (!counts[i.assignedTo]) {
          counts[i.assignedTo] = { 
            assigned: 0, 
            resolved: 0, 
            pending: 0,
            avgTime: 0,
            rating: 0,
            ratingCount: 0
          }
        }
        counts[i.assignedTo].assigned++
        
        if (i.status === 'resolved' || i.status === 'closed') {
          counts[i.assignedTo].resolved++
          
          if (i.resolvedAt) {
            const created = new Date(i.createdAt).getTime()
            const resolved = new Date(i.resolvedAt).getTime()
            const hours = (resolved - created) / (1000 * 60 * 60)
            counts[i.assignedTo].avgTime += hours
          }
          
          const incAny = i as any
          if (incAny.rating) {
            counts[i.assignedTo].rating += incAny.rating
            counts[i.assignedTo].ratingCount++
          }
        } else {
          counts[i.assignedTo].pending++
        }
      }
    })

    return Object.entries(counts)
      .map(([name, data]) => ({
        name: name.length > 12 ? name.substring(0, 12) + '...' : name,
        fullName: name,
        assigned: data.assigned,
        resolved: data.resolved,
        pending: data.pending,
        efficiency: data.assigned > 0 ? Math.round((data.resolved / data.assigned) * 100) : 0,
        avgTime: data.resolved > 0 ? Math.round(data.avgTime / data.resolved) : 0,
        rating: data.ratingCount > 0 ? Math.round((data.rating / data.ratingCount) * 10) / 10 : 0
      }))
      .sort((a, b) => b.resolved - a.resolved)
  }, [filteredIncidents])

  // Tendencia por día (ajustada según el filtro)
  const trendData = useMemo(() => {
    const days: Record<string, { created: number, resolved: number }> = {}
    const now = new Date()
    
    let numDays = 30
    switch (dateRange) {
      case "week": numDays = 7; break
      case "month": numDays = 30; break
      case "quarter": numDays = 12; break
      case "year": numDays = 12; break
    }

    if (dateRange === 'quarter') {
      for (let i = numDays - 1; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(date.getDate() - (i * 7))
        const weekNum = Math.ceil((date.getDate()) / 7)
        const key = `S${weekNum}-${date.toLocaleDateString('es-PE', { month: 'short' })}`
        days[key] = { created: 0, resolved: 0 }
      }
      
      filteredIncidents.forEach(i => {
        const createdDate = new Date(i.createdAt)
        const weekNum = Math.ceil(createdDate.getDate() / 7)
        const key = `S${weekNum}-${createdDate.toLocaleDateString('es-PE', { month: 'short' })}`
        if (days[key]) days[key].created++
        
        if (i.resolvedAt) {
          const resolvedDate = new Date(i.resolvedAt)
          const resWeekNum = Math.ceil(resolvedDate.getDate() / 7)
          const resKey = `S${resWeekNum}-${resolvedDate.toLocaleDateString('es-PE', { month: 'short' })}`
          if (days[resKey]) days[resKey].resolved++
        }
      })
    } else if (dateRange === 'year') {
      for (let i = numDays - 1; i >= 0; i--) {
        const date = new Date(now)
        date.setMonth(date.getMonth() - i)
        const key = date.toLocaleDateString('es-PE', { month: 'short', year: '2-digit' })
        days[key] = { created: 0, resolved: 0 }
      }
      
      filteredIncidents.forEach(i => {
        const createdDate = new Date(i.createdAt)
        const key = createdDate.toLocaleDateString('es-PE', { month: 'short', year: '2-digit' })
        if (days[key]) days[key].created++
        
        if (i.resolvedAt) {
          const resolvedDate = new Date(i.resolvedAt)
          const resKey = resolvedDate.toLocaleDateString('es-PE', { month: 'short', year: '2-digit' })
          if (days[resKey]) days[resKey].resolved++
        }
      })
    } else {
      for (let i = numDays - 1; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(date.getDate() - i)
        const key = date.toISOString().split('T')[0]
        days[key] = { created: 0, resolved: 0 }
      }

      filteredIncidents.forEach(i => {
        const createdKey = i.createdAt.split('T')[0]
        if (days[createdKey]) days[createdKey].created++
        
        if (i.resolvedAt) {
          const resolvedKey = i.resolvedAt.split('T')[0]
          if (days[resolvedKey]) days[resolvedKey].resolved++
        }
      })
    }

    return Object.entries(days).map(([date, data]) => ({
      date: dateRange === 'week' || dateRange === 'month' 
        ? new Date(date).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })
        : date,
      ...data
    }))
  }, [filteredIncidents, dateRange])

  const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4"]

  // Exportar a Excel
  const handleExportExcel = () => {
    const BOM = '\uFEFF'
    
    const headers = [
      "Ticket",
      "Título", 
      "Categoría", 
      "Prioridad", 
      "Estado", 
      "Asignado a",
      "Email Reportante",
      "Teléfono",
      "Código Cliente",
      "Dirección",
      "Fecha Creación", 
      "Fecha Resolución",
      "Tiempo Resolución (hrs)"
    ]
    
    const priorityMap: Record<string, string> = {
      'critical': 'Crítica',
      'high': 'Alta', 
      'medium': 'Media',
      'low': 'Baja'
    }
    
    const statusMap: Record<string, string> = {
      'open': 'Abierta',
      'in-progress': 'En Progreso',
      'resolved': 'Resuelta',
      'closed': 'Cerrada'
    }

    const rows = filteredIncidents.map(i => {
      let resolutionTime = ''
      if (i.resolvedAt) {
        const created = new Date(i.createdAt).getTime()
        const resolved = new Date(i.resolvedAt).getTime()
        resolutionTime = (Math.round((resolved - created) / (1000 * 60 * 60) * 10) / 10).toString()
      }
      
      return [
        i.ticket_number || '',
        `"${i.title.replace(/"/g, '""')}"`,
        i.category,
        priorityMap[i.priority] || i.priority,
        statusMap[i.status] || i.status,
        i.assignedTo || 'Sin asignar',
        i.reportedByEmail || '',
        i.reportedByPhone || '',
        i.clientCode || '',
        i.serviceAddress ? `"${i.serviceAddress.replace(/"/g, '""')}"` : '',
        new Date(i.createdAt).toLocaleString('es-PE'),
        i.resolvedAt ? new Date(i.resolvedAt).toLocaleString('es-PE') : '',
        resolutionTime
      ]
    })
    
    const summary = [
      ['REPORTE DE INCIDENCIAS - RED NOVA IMS'],
      [`Período: ${dateRange === 'week' ? 'Última semana' : dateRange === 'month' ? 'Último mes' : dateRange === 'quarter' ? 'Último trimestre' : 'Último año'}`],
      [`Fecha de generación: ${new Date().toLocaleString('es-PE')}`],
      [''],
      ['RESUMEN EJECUTIVO'],
      [`Total de incidencias: ${stats.total}`],
      [`Abiertas: ${stats.open}`],
      [`En progreso: ${stats.inProgress}`],
      [`Resueltas: ${stats.resolved}`],
      [`Tasa de resolución: ${stats.resolutionRate}%`],
      [`Tiempo promedio de resolución: ${stats.avgResolutionHours} horas`],
      [`Incidencias críticas: ${stats.critical}`],
      [''],
      ['DETALLE DE INCIDENCIAS'],
      headers
    ]
    
    const allRows = [...summary, ...rows]
    const csv = BOM + allRows.map(row => 
      Array.isArray(row) ? row.join(';') : row
    ).join('\n')
    
    const blob = new Blob([csv], { type: 'application/vnd.ms-excel;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `Reporte_Incidencias_RedNova_${new Date().toISOString().split('T')[0]}.xls`
    link.click()
    URL.revokeObjectURL(url)
  }

  // Custom legend para el gráfico de torta
  const renderLegend = (props: any) => {
    const { payload } = props
    return (
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm">{entry.payload.name}: {entry.payload.value}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reportes y Métricas</h1>
          <p className="text-muted-foreground">Análisis de incidencias y rendimiento del equipo</p>
        </div>
        <div className="flex gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as any)}
            className="px-3 py-2 border rounded-lg bg-background"
          >
            <option value="week">Última semana</option>
            <option value="month">Último mes</option>
            <option value="quarter">Último trimestre</option>
            <option value="year">Último año</option>
          </select>
          <Button onClick={handleExportExcel} className="bg-green-600 hover:bg-green-700">
            <Download className="w-4 h-4 mr-2" /> Exportar Excel
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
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
        <h3 className="text-lg font-semibold mb-4">
          Tendencia de Incidencias 
          <span className="text-sm font-normal text-muted-foreground ml-2">
            ({dateRange === 'week' ? 'últimos 7 días' : dateRange === 'month' ? 'últimos 30 días' : dateRange === 'quarter' ? 'por semana' : 'por mes'})
          </span>
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 11 }} 
              interval={dateRange === 'week' ? 0 : dateRange === 'month' ? 4 : 0}
              angle={dateRange === 'month' ? -45 : 0}
              textAnchor={dateRange === 'month' ? 'end' : 'middle'}
              height={dateRange === 'month' ? 60 : 30}
            />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="created" name="Creadas" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} />
            <Area type="monotone" dataKey="resolved" name="Resueltas" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Gráficos de distribución */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Por Prioridad - Con leyenda externa */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Distribución por Prioridad</h3>
          {priorityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} incidencias`, 'Cantidad']} />
                <Legend content={renderLegend} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-muted-foreground">
              No hay datos para mostrar
            </div>
          )}
        </Card>

        {/* Por Categoría */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Incidencias por Servicio</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoryData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => [`${value} incidencias`, 'Cantidad']} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-muted-foreground">
              No hay datos para mostrar
            </div>
          )}
        </Card>
      </div>

      {/* Rendimiento por Técnico - Sección mejorada */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold">Panel de Rendimiento de Técnicos</h3>
            <p className="text-sm text-muted-foreground">Vista general del desempeño del equipo técnico</p>
          </div>
        </div>

        {technicianData.length > 0 ? (
          <>
            {/* Tabla de métricas detalladas */}
            <div className="overflow-x-auto mb-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2 font-medium">Técnico</th>
                    <th className="text-center py-3 px-2 font-medium">Asignadas</th>
                    <th className="text-center py-3 px-2 font-medium">Resueltas</th>
                    <th className="text-center py-3 px-2 font-medium">Pendientes</th>
                    <th className="text-center py-3 px-2 font-medium">Eficiencia</th>
                    <th className="text-center py-3 px-2 font-medium">Tiempo Prom.</th>
                    <th className="text-center py-3 px-2 font-medium">Calificación</th>
                  </tr>
                </thead>
                <tbody>
                  {technicianData.map((tech, index) => (
                    <tr key={index} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-2 font-medium">{tech.fullName}</td>
                      <td className="text-center py-3 px-2">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-semibold">
                          {tech.assigned}
                        </span>
                      </td>
                      <td className="text-center py-3 px-2">
                        <span className="inline-flex items-center gap-1 text-green-600">
                          <CheckCircle className="w-4 h-4" />
                          {tech.resolved}
                        </span>
                      </td>
                      <td className="text-center py-3 px-2">
                        {tech.pending > 0 ? (
                          <span className="inline-flex items-center gap-1 text-amber-600">
                            <Clock className="w-4 h-4" />
                            {tech.pending}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </td>
                      <td className="text-center py-3 px-2">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${
                                tech.efficiency >= 80 ? 'bg-green-500' : 
                                tech.efficiency >= 50 ? 'bg-amber-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${tech.efficiency}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium">{tech.efficiency}%</span>
                        </div>
                      </td>
                      <td className="text-center py-3 px-2">
                        <span className="text-muted-foreground">{tech.avgTime}h</span>
                      </td>
                      <td className="text-center py-3 px-2">
                        {tech.rating > 0 ? (
                          <span className="inline-flex items-center gap-1 text-amber-500">
                            <Star className="w-4 h-4 fill-current" />
                            {tech.rating}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs">Sin calif.</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Gráfico simplificado */}
            <div className="mt-4">
              <h4 className="text-sm font-medium mb-4 text-muted-foreground">Comparativa Visual</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={technicianData.slice(0, 5)} barGap={8}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip 
                    formatter={(value, name) => [value, name === 'resolved' ? 'Resueltas' : name === 'pending' ? 'Pendientes' : name]}
                  />
                  <Legend formatter={(value) => value === 'resolved' ? 'Resueltas' : value === 'pending' ? 'Pendientes' : value} />
                  <Bar dataKey="resolved" name="resolved" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  <Bar dataKey="pending" name="pending" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : (
          <div className="h-[200px] flex flex-col items-center justify-center text-muted-foreground">
            <XCircle className="w-12 h-12 mb-2 opacity-50" />
            <p>No hay técnicos con incidencias asignadas en este período</p>
          </div>
        )}
      </Card>
    </div>
  )
}
