// Tipos centralizados para el sistema de incidencias RedNova

export type IncidentPriority = "critical" | "high" | "medium" | "low"
export type IncidentStatus = "open" | "in-progress" | "resolved" | "closed"
export type IncidentImpact = "low" | "medium" | "high"
export type IncidentUrgency = "low" | "medium" | "high"
export type ClientType = "residential" | "business"

// Categorías actualizadas para RedNova (Proveedor de Telecomunicaciones)
export type IncidentCategory = 
  // Internet
  | "Internet - Lentitud"
  | "Internet - Intermitente"
  | "Internet - Sin Conexión"
  | "Internet - Problemas con ONT/Router"
  | "Internet - Problemas WiFi"
  | "Internet - Corte General"
  // Televisión Digital
  | "TV - Canales Pixelados"
  | "TV - Sin Señal"
  | "TV - Problema con Decodificador"
  | "TV - Problemas HD/Premium"
  // Telefonía Fija
  | "Telefonía - Sin Tono"
  | "Telefonía - Llamadas Cortadas"
  | "Telefonía - Eco o Ruido"
  | "Telefonía - No Registra Línea"
  // Servicios Empresariales
  | "Empresarial - Caída Enlace Dedicado"
  | "Empresarial - Problemas IP Fija"
  | "Empresarial - VPN Corporativa"
  | "Empresarial - Enlace Punto a Punto"
  // Otros
  | "Facturación"
  | "Consulta Técnica"
  | "Otro"

export type UserRole = "user" | "admin"

export interface Incident {
  id: string
  ticket_number?: string // RN-INC-YYYYMMDD-XXXX
  title: string
  description: string
  category: IncidentCategory
  priority: IncidentPriority
  status: IncidentStatus
  impact: IncidentImpact // Bajo, Medio, Alto
  urgency: IncidentUrgency // Baja, Media, Alta
  createdAt: string
  updatedAt?: string
  assignedTo?: string
  
  // Información del cliente que reporta
  reportedBy?: string
  reportedByEmail?: string
  reportedByPhone?: string
  clientType?: ClientType // Residencial o Empresarial
  clientCode?: string // Código de cliente RedNova
  clientName?: string // Nombre del cliente
  serviceAddress?: string // Dirección del servicio
  
  // Resolución
  resolutionNotes?: string
  resolvedAt?: string
  
  // Calificación del servicio
  rating?: number // 1-5 estrellas
  ratingComment?: string
  ratedAt?: string
}

export interface IncidentComment {
  id: string
  incidentId: string
  userId: string
  userName: string
  comment: string
  createdAt: string
  isInternal: boolean // Solo visible para TI
}

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  phone?: string
  department?: string
  createdAt: string
}
