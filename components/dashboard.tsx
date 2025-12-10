"use client"

import { Card } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts"
import { AlertCircle, Clock, CheckCircle, AlertTriangle, TrendingUp, Users, Zap } from "lucide-react"
import type { Incident } from "@/types/incident"

type DashboardProps = {
  incidents: Incident[]
}

export function Dashboard({ incidents }: DashboardProps) {
  const stats = {
    total: incidents.length,
    open: incidents.filter((i) => i.status === "open").length,
    inProgress: incidents.filter((i) => i.status === "in-progress").length,
    resolved: incidents.filter((i) => i.status === "resolved").length,
    closed: incidents.filter((i) => i.status === "closed").length,
    critical: incidents.filter((i) => i.priority === "critical").length,
    high: incidents.filter((i) => i.priority === "high").length,
    unassigned: incidents.filter((i) => !i.assignedTo).length,
  }

  const priorityData = [
    { name: "Crítica", value: stats.critical, color: "#dc2626" },
    { name: "Alta", value: stats.high, color: "#ea580c" },
    { name: "Media", value: incidents.filter((i) => i.priority === "medium").length, color: "#f59e0b" },
    { name: "Baja", value: incidents.filter((i) => i.priority === "low").length, color: "#10b981" },
  ].filter(d => d.value > 0)

  const statusData = [
    { name: "Abiertas", value: stats.open, fill: "#3b82f6" },
    { name: "En Progreso", value: stats.inProgress, fill: "#8b5cf6" },
    { name: "Resueltas", value: stats.resolved, fill: "#10b981" },
    { name: "Cerradas", value: stats.closed, fill: "#6b7280" },
  ]

  // Incidencias por categoría (servicio)
  const categoryCount: Record<string, number> = {}
  incidents.forEach(inc => {
    const service = inc.category.split(' - ')[0] || inc.category
    categoryCount[service] = (categoryCount[service] || 0) + 1
  })
  const categoryData = Object.entries(categoryCount)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)

  const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444"]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard de Incidencias</h1>
          <p className="text-muted-foreground">Resumen del estado actual del sistema</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Última actualización</p>
          <p className="font-medium">{new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          label="Abiertas" 
          value={stats.open} 
          icon={<AlertCircle className="w-6 h-6" />}
          color="bg-blue-500"
          trend={stats.open > 0 ? "Requieren atención" : "Todo en orden"}
        />
        <KPICard 
          label="En Progreso" 
          value={stats.inProgress} 
          icon={<Clock className="w-6 h-6" />}
          color="bg-purple-500"
          trend="Siendo atendidas"
        />
        <KPICard 
          label="Resueltas Hoy" 
          value={stats.resolved} 
          icon={<CheckCircle className="w-6 h-6" />}
          color="bg-green-500"
          trend="Completadas"
        />
        <KPICard 
          label="Críticas" 
          value={stats.critical} 
          icon={<AlertTriangle className="w-6 h-6" />}
          color="bg-red-600"
          trend={stats.critical > 0 ? "⚠️ Atención inmediata" : "Sin críticas"}
          highlight={stats.critical > 0}
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-4">
          <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
            <Users className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <p className="text-2xl font-bold">{stats.unassigned}</p>
            <p className="text-sm text-muted-foreground">Sin Asignar</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-sm text-muted-foreground">Total Incidencias</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
            <Zap className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-2xl font-bold">{stats.high}</p>
            <p className="text-sm text-muted-foreground">Prioridad Alta</p>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            Estado de Incidencias
          </h3>
          {stats.total > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={statusData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={100} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--background)', 
                    border: '1px solid var(--border)',
                    borderRadius: '8px'
                  }} 
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-muted-foreground">
              No hay incidencias registradas
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            Distribución por Prioridad
          </h3>
          {priorityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-muted-foreground">
              No hay datos de prioridad
            </div>
          )}
        </Card>
      </div>

      {/* Por Servicio */}
      {categoryData.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            Incidencias por Servicio
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {categoryData.map((cat, idx) => (
              <div key={cat.name} className="text-center p-4 bg-muted/50 rounded-lg">
                <div 
                  className="w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                >
                  {cat.value}
                </div>
                <p className="text-sm font-medium truncate">{cat.name}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Incidencias Recientes */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
            Incidencias Recientes
          </h3>
          <span className="text-sm text-muted-foreground">Últimas 5</span>
        </div>
        
        {incidents.length > 0 ? (
          <div className="space-y-3">
            {incidents.slice(0, 5).map((incident) => (
              <div 
                key={incident.id} 
                className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className={`w-2 h-10 rounded-full ${getPriorityBarColor(incident.priority)}`}></div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{incident.title}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{incident.category}</span>
                      {incident.clientCode && (
                        <>
                          <span>•</span>
                          <span className="font-mono text-xs">{incident.clientCode}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(incident.priority)}`}>
                    {getPriorityLabel(incident.priority)}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(incident.status)}`}>
                    {getStatusLabel(incident.status)}
                  </span>
                  {incident.assignedTo ? (
                    <span className="text-xs text-muted-foreground">
                      👤 {incident.assignedTo}
                    </span>
                  ) : (
                    <span className="text-xs text-orange-500 font-medium">
                      ⚠ Sin asignar
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No hay incidencias registradas</p>
            <p className="text-sm">Las nuevas incidencias aparecerán aquí</p>
          </div>
        )}
      </Card>
    </div>
  )
}

interface KPICardProps {
  label: string
  value: number
  icon: React.ReactNode
  color: string
  trend?: string
  highlight?: boolean
}

function KPICard({ label, value, icon, color, trend, highlight }: KPICardProps) {
  return (
    <Card className={`p-5 ${highlight ? 'ring-2 ring-red-500 ring-offset-2' : ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          <p className="text-3xl font-bold">{value}</p>
          {trend && (
            <p className={`text-xs mt-1 ${highlight ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 ${color} rounded-xl text-white`}>
          {icon}
        </div>
      </div>
    </Card>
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

function getPriorityBarColor(priority: string): string {
  const colors: Record<string, string> = {
    critical: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-green-500",
  }
  return colors[priority] || "bg-gray-500"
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

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    open: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    "in-progress": "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    resolved: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    closed: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
  }
  return colors[status] || "bg-gray-100 text-gray-700"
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
