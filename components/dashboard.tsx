"use client"

import { Card } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"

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

type DashboardProps = {
  incidents: Incident[]
}

export function Dashboard({ incidents }: DashboardProps) {
  const stats = {
    open: incidents.filter((i) => i.status === "open").length,
    inProgress: incidents.filter((i) => i.status === "in-progress").length,
    resolved: incidents.filter((i) => i.status === "resolved").length,
    critical: incidents.filter((i) => i.priority === "critical").length,
  }

  const priorityData = [
    { name: "Crítica", value: incidents.filter((i) => i.priority === "critical").length },
    { name: "Alta", value: incidents.filter((i) => i.priority === "high").length },
    { name: "Media", value: incidents.filter((i) => i.priority === "medium").length },
    { name: "Baja", value: incidents.filter((i) => i.priority === "low").length },
  ]

  const statusData = [
    { name: "Abierta", value: stats.open },
    { name: "En Progreso", value: stats.inProgress },
    { name: "Resuelta", value: stats.resolved },
  ]

  const COLORS = ["#dc2626", "#ea580c", "#f59e0b", "#10b981"]

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard label="Incidencias Abiertas" value={stats.open} color="bg-accent" />
        <KPICard label="En Progreso" value={stats.inProgress} color="bg-yellow-500" />
        <KPICard label="Resueltas" value={stats.resolved} color="bg-green-500" />
        <KPICard label="Críticas" value={stats.critical} color="bg-red-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Incidencias por Prioridad</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={priorityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Estado de Incidencias</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#dc2626" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Incidencias Recientes</h3>
        <div className="space-y-3">
          {incidents.slice(0, 5).map((incident) => (
            <div key={incident.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex-1">
                <p className="font-medium">{incident.title}</p>
                <p className="text-sm text-muted-foreground">{incident.category}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded text-xs font-semibold ${getPriorityColor(incident.priority)}`}>
                  {incident.priority.toUpperCase()}
                </span>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(incident.status)}`}>
                  {incident.status.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function KPICard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <Card className="p-6">
      <p className="text-sm text-muted-foreground mb-2">{label}</p>
      <div className="flex items-end gap-3">
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center text-white font-bold text-xl`}>
          {value}
        </div>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </Card>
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
