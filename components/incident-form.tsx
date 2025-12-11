"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ChevronLeft, User, MapPin, Phone, Mail, FileText, AlertTriangle } from "lucide-react"
import { generateTicketNumber, getSuggestedPriority, getServiceType, INCIDENT_CATEGORIES } from "@/lib/ticket-utils"
import type { IncidentCategory, IncidentPriority } from "@/types/incident"

type IncidentFormProps = {
  onSubmit: (incident: {
    ticket_number: string
    title: string
    description: string
    priority: IncidentPriority
    status: "open" | "in-progress" | "resolved" | "closed"
    category: IncidentCategory
    assignedTo?: string
    impact?: string
    clientCode?: string
    clientName?: string
    serviceAddress?: string
    reportedByPhone?: string
    reportedByEmail?: string
    clientType?: string
  }) => void
  onBack: () => void
  selectedType?: string
}

// Datos simulados de clientes (en producción vendrían de la base de datos)
const mockClients = [
  {
    code: "RN-202589234567",
    name: "Juan Carlos Pérez López",
    address: "Av. Pacífico 456, Urb. Buenos Aires, Nuevo Chimbote",
    phone: "+51 943 567 890",
    email: "jcperez@gmail.com",
    type: "residential"
  },
  {
    code: "RN-202512345678",
    name: "María Elena García Torres",
    address: "Jr. Bolognesi 123, Casco Urbano, Chimbote",
    phone: "+51 976 543 210",
    email: "mgarcia@hotmail.com",
    type: "residential"
  },
  {
    code: "RN-202598765432",
    name: "Corporación ABC S.A.C.",
    address: "Av. Industrial 890, Zona Industrial, Chimbote",
    phone: "+51 043 354 567",
    email: "soporte@corporacionabc.com",
    type: "business"
  },
]

export function IncidentForm({ onSubmit, onBack, selectedType }: IncidentFormProps) {
  const category = (selectedType || "Internet - Sin Conexión") as IncidentCategory
  
  const [ticketNumber, setTicketNumber] = useState("")
  const [clientSearch, setClientSearch] = useState("")
  const [selectedClient, setSelectedClient] = useState<typeof mockClients[0] | null>(null)
  const [showClientList, setShowClientList] = useState(false)
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: getSuggestedPriority(category) as IncidentPriority,
    status: "open" as const,
    category: category,
    assignedTo: "",
    impact: "",
    // Datos del cliente
    clientCode: "",
    clientName: "",
    serviceAddress: "",
    reportedByPhone: "",
    reportedByEmail: "",
    clientType: "residential",
  })

  // Generar número de ticket al cargar o cambiar categoría
  useEffect(() => {
    setTicketNumber(generateTicketNumber(category))
    setFormData(prev => ({
      ...prev,
      category: category,
      priority: getSuggestedPriority(category),
    }))
  }, [category])

  // Filtrar clientes por búsqueda
  const filteredClients = mockClients.filter(client =>
    client.code.toLowerCase().includes(clientSearch.toLowerCase()) ||
    client.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
    client.phone.includes(clientSearch)
  )

  // Seleccionar cliente y autocompletar datos
  const handleSelectClient = (client: typeof mockClients[0]) => {
    setSelectedClient(client)
    setClientSearch(client.code)
    setFormData(prev => ({
      ...prev,
      clientCode: client.code,
      clientName: client.name,
      serviceAddress: client.address,
      reportedByPhone: client.phone,
      reportedByEmail: client.email,
      clientType: client.type,
    }))
    setShowClientList(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      ticket_number: ticketNumber,
      ...formData,
    })
    // Resetear formulario
    setFormData({
      title: "",
      description: "",
      priority: getSuggestedPriority(category),
      status: "open",
      category: category,
      assignedTo: "",
      impact: "",
      clientCode: "",
      clientName: "",
      serviceAddress: "",
      reportedByPhone: "",
      reportedByEmail: "",
      clientType: "residential",
    })
    setSelectedClient(null)
    setClientSearch("")
    setTicketNumber(generateTicketNumber(category))
  }

  const priorityColors: Record<string, string> = {
    critical: "bg-red-100 text-red-800 border-red-300",
    high: "bg-orange-100 text-orange-800 border-orange-300",
    medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
    low: "bg-green-100 text-green-800 border-green-300",
  }

  const priorityLabels: Record<string, string> = {
    critical: "🔴 Crítica",
    high: "🟠 Alta",
    medium: "🟡 Media",
    low: "🟢 Baja",
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-muted rounded-lg transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold">Nueva Incidencia</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${priorityColors[formData.priority]}`}>
              {priorityLabels[formData.priority]}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Servicio: {getServiceType(category)} | Tipo: {selectedType}
          </p>
        </div>
      </div>

      {/* Info Card - Explicación del formulario */}
      <Card className="p-4 mb-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <div className="flex gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg h-fit">
            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-300" />
          </div>
          <div>
            <h3 className="font-semibold text-blue-800 dark:text-blue-200">¿Para qué sirve este formulario?</h3>
            <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
              Este formulario permite al <strong>equipo de TI</strong> registrar manualmente incidencias 
              reportadas por clientes a través de llamadas telefónicas, correos o visitas presenciales. 
              Es útil cuando:
            </p>
            <ul className="text-sm text-blue-600 dark:text-blue-400 mt-2 list-disc list-inside space-y-1">
              <li>Un cliente llama al call center reportando un problema</li>
              <li>Se recibe un correo con una queja o solicitud de soporte</li>
              <li>Un técnico de campo detecta un problema durante una visita</li>
              <li>Se necesita escalar una incidencia de otro sistema</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Ticket Number Card */}
      <Card className="p-4 mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Número de Ticket</p>
            <p className="text-2xl font-bold text-blue-900 dark:text-blue-100 font-mono">
              {ticketNumber}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Fecha de Registro</p>
            <p className="font-medium">{new Date().toLocaleDateString('es-PE', { 
              day: '2-digit', 
              month: 'short', 
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
        </div>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Sección 1: Datos del Cliente */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-lg">1. Datos del Cliente</h3>
          </div>
          
          {/* Búsqueda de Cliente */}
          <div className="relative mb-4">
            <Label htmlFor="clientSearch">Buscar Cliente (Código, Nombre o Teléfono)</Label>
            <Input
              id="clientSearch"
              value={clientSearch}
              onChange={(e) => {
                setClientSearch(e.target.value)
                setShowClientList(e.target.value.length > 0)
              }}
              onFocus={() => setShowClientList(clientSearch.length > 0)}
              placeholder="Ej: RN-2025..., Juan Pérez, +51 943..."
              className="mt-2"
            />
            
            {/* Lista de clientes */}
            {showClientList && filteredClients.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border rounded-lg shadow-lg max-h-60 overflow-auto">
                {filteredClients.map((client) => (
                  <button
                    key={client.code}
                    type="button"
                    onClick={() => handleSelectClient(client)}
                    className="w-full p-3 text-left hover:bg-muted transition-colors border-b last:border-b-0"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium">{client.name}</p>
                        <p className="text-sm text-muted-foreground">{client.address}</p>
                      </div>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded font-mono">
                        {client.code}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Datos del cliente seleccionado */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="clientCode">Código de Cliente <span className="text-red-500">*</span></Label>
              <Input
                id="clientCode"
                value={formData.clientCode}
                onChange={(e) => setFormData({ ...formData, clientCode: e.target.value })}
                placeholder="RN-202512345678"
                required
                className="mt-2 font-mono"
              />
            </div>
            
            <div>
              <Label htmlFor="clientName">Nombre del Cliente <span className="text-red-500">*</span></Label>
              <Input
                id="clientName"
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                placeholder="Nombre completo del cliente"
                required
                className="mt-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <Label htmlFor="reportedByPhone" className="flex items-center gap-2">
                <Phone className="w-4 h-4" /> Teléfono <span className="text-red-500">*</span>
              </Label>
              <Input
                id="reportedByPhone"
                type="tel"
                value={formData.reportedByPhone}
                onChange={(e) => setFormData({ ...formData, reportedByPhone: e.target.value })}
                placeholder="+51 999 999 999"
                required
                className="mt-2"
              />
            </div>
            
            <div>
              <Label htmlFor="reportedByEmail" className="flex items-center gap-2">
                <Mail className="w-4 h-4" /> Email
              </Label>
              <Input
                id="reportedByEmail"
                type="email"
                value={formData.reportedByEmail}
                onChange={(e) => setFormData({ ...formData, reportedByEmail: e.target.value })}
                placeholder="cliente@email.com"
                className="mt-2"
              />
            </div>
          </div>

          <div className="mt-4">
            <Label htmlFor="serviceAddress" className="flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Dirección del Servicio <span className="text-red-500">*</span>
            </Label>
            <Input
              id="serviceAddress"
              value={formData.serviceAddress}
              onChange={(e) => setFormData({ ...formData, serviceAddress: e.target.value })}
              placeholder="Av. Principal 123, Urbanización, Distrito"
              required
              className="mt-2"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Dirección donde se instaló el servicio de RedNova
            </p>
          </div>

          <div className="mt-4">
            <Label>Tipo de Cliente</Label>
            <div className="flex gap-4 mt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="clientType"
                  value="residential"
                  checked={formData.clientType === "residential"}
                  onChange={(e) => setFormData({ ...formData, clientType: e.target.value })}
                  className="w-4 h-4"
                />
                <span>🏠 Residencial</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="clientType"
                  value="business"
                  checked={formData.clientType === "business"}
                  onChange={(e) => setFormData({ ...formData, clientType: e.target.value })}
                  className="w-4 h-4"
                />
                <span>🏢 Empresarial</span>
              </label>
            </div>
          </div>
        </Card>

        {/* Sección 2: Detalles de la Incidencia */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-orange-600" />
            <h3 className="font-semibold text-lg">2. Detalles de la Incidencia</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Categoría</Label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) => {
                  const newCategory = e.target.value as IncidentCategory
                  setFormData({ 
                    ...formData, 
                    category: newCategory,
                    priority: getSuggestedPriority(newCategory)
                  })
                  setTicketNumber(generateTicketNumber(newCategory))
                }}
                className="w-full mt-2 px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <optgroup label="🌐 Internet">
                  {INCIDENT_CATEGORIES.internet.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </optgroup>
                <optgroup label="📺 Televisión">
                  {INCIDENT_CATEGORIES.tv.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </optgroup>
                <optgroup label="📞 Telefonía">
                  {INCIDENT_CATEGORIES.telefonia.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </optgroup>
                <optgroup label="🏢 Empresarial">
                  {INCIDENT_CATEGORIES.empresarial.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </optgroup>
                <optgroup label="📋 Otros">
                  {INCIDENT_CATEGORIES.otros.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div>
              <Label htmlFor="priority" className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Prioridad
              </Label>
              <select
                id="priority"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as IncidentPriority })}
                className="w-full mt-2 px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="critical">🔴 Crítica - Servicio completamente caído</option>
                <option value="high">🟠 Alta - Afecta significativamente al cliente</option>
                <option value="medium">🟡 Media - Afecta parcialmente el servicio</option>
                <option value="low">🟢 Baja - Consulta o problema menor</option>
              </select>
              <p className="text-xs text-muted-foreground mt-1">
                Prioridad sugerida automáticamente según el tipo de incidencia
              </p>
            </div>
          </div>

          <div className="mt-4">
            <Label htmlFor="title">Título del Incidente <span className="text-red-500">*</span></Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Descripción breve del problema"
              required
              className="mt-2"
            />
          </div>

          <div className="mt-4">
            <Label htmlFor="description">Descripción Detallada <span className="text-red-500">*</span></Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Proporcione todos los detalles del incidente:&#10;- ¿Cuándo comenzó el problema?&#10;- ¿Qué equipos están afectados?&#10;- ¿Se realizó algún diagnóstico?"
              rows={5}
              required
              className="mt-2"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <Label htmlFor="assignedTo">Técnico Asignado</Label>
              <select
                id="assignedTo"
                value={formData.assignedTo}
                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                className="w-full mt-2 px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="">Sin asignar</option>
                <option value="tech1">Carlos Mendoza - Técnico Senior</option>
                <option value="tech2">Ana García - Técnico de Campo</option>
                <option value="tech3">Pedro Ruiz - Soporte Remoto</option>
                <option value="tech4">Luis Torres - Especialista Empresarial</option>
              </select>
            </div>

            <div>
              <Label htmlFor="impact">Impacto Estimado</Label>
              <Input
                id="impact"
                value={formData.impact}
                onChange={(e) => setFormData({ ...formData, impact: e.target.value })}
                placeholder="Ej: 1 hogar, Empresa con 50 usuarios"
                className="mt-2"
              />
            </div>
          </div>
        </Card>

        {/* Botones de Acción */}
        <div className="flex gap-4 pt-4">
          <Button 
            type="submit" 
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white h-12 text-lg font-semibold"
          >
            Registrar Incidencia
          </Button>
          <Button 
            type="button" 
            variant="outline" 
            onClick={onBack}
            className="px-8 h-12"
          >
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  )
}
