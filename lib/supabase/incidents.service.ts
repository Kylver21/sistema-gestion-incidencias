import { supabase } from './client'
import type { Incident, IncidentCategory, IncidentPriority, IncidentStatus, IncidentImpact, IncidentUrgency } from '@/types/incident'

// =============================================
// LÓGICA DE NEGOCIO ITIL - CENTRALIZADA EN BACKEND
// =============================================

// Códigos de categoría para generar tickets ITIL
const CATEGORY_CODES: Record<string, string> = {
  'Internet': 'INT',
  'TV': 'TV',
  'Telefonía': 'TEL',
  'Empresarial': 'EMP',
  'Facturación': 'FAC',
  'Consulta Técnica': 'CON',
  'Otro': 'GEN'
}

// Categorías que generan impacto/urgencia ALTO (servicio caído)
const CRITICAL_CATEGORIES = [
  'Internet - Sin Conexión',
  'TV - Sin Señal',
  'Telefonía - Sin Tono',
  'Empresarial - Caída Enlace Dedicado',
]

const HIGH_CATEGORIES = [
  'Internet - Intermitente',
  'Internet - Problemas con ONT/Router',
  'Telefonía - Llamadas Cortadas',
  'Empresarial - VPN Corporativa',
  'Empresarial - Enlace Punto a Punto',
]

const LOW_CATEGORIES = [
  'Facturación',
  'Consulta Técnica',
]

// Calcular impacto y urgencia basado en la categoría
const calculateImpactAndUrgency = (category: string): { impact: IncidentImpact; urgency: IncidentUrgency } => {
  if (CRITICAL_CATEGORIES.some(c => category.includes(c) || c.includes(category.split(' - ').pop() || ''))) {
    return { impact: 'high', urgency: 'high' }
  }
  if (HIGH_CATEGORIES.some(c => category.includes(c) || c.includes(category.split(' - ').pop() || ''))) {
    return { impact: 'high', urgency: 'medium' }
  }
  if (LOW_CATEGORIES.some(c => category.includes(c))) {
    return { impact: 'low', urgency: 'low' }
  }
  return { impact: 'medium', urgency: 'medium' }
}

// Matriz de Prioridad ITIL (Impacto + Urgencia)
const calculatePriority = (impact: IncidentImpact, urgency: IncidentUrgency): IncidentPriority => {
  // Matriz de prioridad según ITIL v4
  const matrix: Record<string, Record<string, IncidentPriority>> = {
    high: { high: 'critical', medium: 'high', low: 'medium' },
    medium: { high: 'high', medium: 'medium', low: 'low' },
    low: { high: 'medium', medium: 'low', low: 'low' }
  }
  return matrix[impact]?.[urgency] || 'medium'
}

// Generador de número de ticket único: RN-2025-INT-12345
const generateTicketNumber = (category: string): string => {
  const year = new Date().getFullYear()
  // Extraer la categoría base (ej: "Internet - Lentitud" → "Internet")
  const categoryBase = category.split(' - ')[0]
  const catCode = CATEGORY_CODES[categoryBase] || 'GEN'
  const randomNum = Math.floor(10000 + Math.random() * 90000) // 5 dígitos
  return `RN-${year}-${catCode}-${randomNum}`
}

// =============================================
// MAPEO DE DATOS
// =============================================

// Mapeo de tipos TypeScript a formato de base de datos (solo campos definidos)
const mapIncidentToDb = (incident: Partial<Incident>) => {
  const result: Record<string, any> = {}
  
  if (incident.ticket_number !== undefined) result.ticket_number = incident.ticket_number
  if (incident.title !== undefined) result.title = incident.title
  if (incident.description !== undefined) result.description = incident.description
  if (incident.category !== undefined) result.category = incident.category
  if (incident.priority !== undefined) result.priority = incident.priority
  if (incident.status !== undefined) result.status = incident.status
  if (incident.impact !== undefined) result.impact = incident.impact
  if (incident.urgency !== undefined) result.urgency = incident.urgency
  if (incident.assignedTo !== undefined) result.assigned_to = incident.assignedTo
  if (incident.reportedBy !== undefined) result.reported_by = incident.reportedBy
  if (incident.reportedByEmail !== undefined) result.reported_by_email = incident.reportedByEmail
  if (incident.reportedByPhone !== undefined) result.reported_by_phone = incident.reportedByPhone
  if (incident.clientType !== undefined) result.client_type = incident.clientType
  if (incident.clientCode !== undefined) result.client_code = incident.clientCode
  if (incident.serviceAddress !== undefined) result.service_address = incident.serviceAddress
  if (incident.resolutionNotes !== undefined) result.resolution_notes = incident.resolutionNotes
  if (incident.resolvedAt !== undefined) result.resolved_at = incident.resolvedAt
  // Campos de calificacion
  if (incident.rating !== undefined) result.rating = incident.rating
  if (incident.ratingComment !== undefined) result.rating_comment = incident.ratingComment
  if (incident.ratedAt !== undefined) result.rated_at = incident.ratedAt
  
  return result
}

const mapDbToIncident = (dbIncident: any): Incident => {
  return {
    id: dbIncident.id,
    ticket_number: dbIncident.ticket_number,
    title: dbIncident.title,
    description: dbIncident.description,
    category: dbIncident.category as IncidentCategory,
    priority: dbIncident.priority as IncidentPriority,
    status: dbIncident.status as IncidentStatus,
    impact: dbIncident.impact,
    urgency: dbIncident.urgency,
    createdAt: dbIncident.created_at,
    updatedAt: dbIncident.updated_at,
    assignedTo: dbIncident.assigned_to,
    reportedBy: dbIncident.reported_by,
    reportedByEmail: dbIncident.reported_by_email,
    reportedByPhone: dbIncident.reported_by_phone,
    clientType: dbIncident.client_type,
    clientCode: dbIncident.client_code,
    serviceAddress: dbIncident.service_address,
    resolutionNotes: dbIncident.resolution_notes,
    resolvedAt: dbIncident.resolved_at,
    // Campos de calificacion
    rating: dbIncident.rating,
    ratingComment: dbIncident.rating_comment,
    ratedAt: dbIncident.rated_at,
  }
}

export const incidentService = {
  // Obtener todas las incidencias
  async getAll(): Promise<Incident[]> {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data ? data.map(mapDbToIncident) : []
  },

  // Obtener incidencia por ID
  async getById(id: string): Promise<Incident | null> {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data ? mapDbToIncident(data) : null
  },

  // Crear nueva incidencia con lógica ITIL automática
  async create(incident: Omit<Incident, 'id' | 'createdAt' | 'updatedAt' | 'ticket_number'>): Promise<Incident> {
    // 1. Obtener usuario autenticado
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Usuario no autenticado")

    // 2. Calcular impacto y urgencia basado en la categoría
    const { impact: calculatedImpact, urgency: calculatedUrgency } = calculateImpactAndUrgency(incident.category)
    const finalImpact = incident.impact || calculatedImpact
    const finalUrgency = incident.urgency || calculatedUrgency

    // 3. Calcular prioridad ITIL
    const calculatedPriority = calculatePriority(finalImpact, finalUrgency)
    const ticketNumber = generateTicketNumber(incident.category)
    
    console.log(`[Incident] Category: ${incident.category}, Impact: ${finalImpact}, Urgency: ${finalUrgency}, Priority: ${calculatedPriority}`)

    // 4. Preparar objeto para DB
    const dbIncident = mapIncidentToDb({
      ...incident,
      ticket_number: ticketNumber,          // Generado automáticamente
      impact: finalImpact,                  // Calculado por categoría
      urgency: finalUrgency,                // Calculado por categoría  
      priority: calculatedPriority,         // Calculado por matriz ITIL
      reportedBy: user.id,
      status: 'open'                         // Estado inicial siempre "open"
    })

    // 4. Insertar en Supabase
    const { data, error } = await supabase
      .from('incidents')
      .insert(dbIncident)
      .select()
      .single()

    if (error) throw error
    return mapDbToIncident(data)
  },

  // Actualizar incidencia
  async update(id: string, updates: Partial<Incident>): Promise<Incident> {
    const dbUpdates = mapIncidentToDb(updates)

    const { data, error } = await supabase
      .from('incidents')
      .update(dbUpdates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return mapDbToIncident(data)
  },

  // Eliminar incidencia
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('incidents')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  // Obtener incidencias por estado
  async getByStatus(status: IncidentStatus): Promise<Incident[]> {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data ? data.map(mapDbToIncident) : []
  },

  // Obtener incidencias por prioridad
  async getByPriority(priority: IncidentPriority): Promise<Incident[]> {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('priority', priority)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data ? data.map(mapDbToIncident) : []
  },

  // Asignar incidencia a un técnico (por nombre, no por ID)
  async assign(incidentId: string, technicianName: string): Promise<Incident> {
    const { data, error } = await supabase
      .from('incidents')
      .update({ 
        assigned_to: technicianName,  // Guardamos el nombre directamente
        status: 'in-progress' 
      })
      .eq('id', incidentId)
      .select()
      .single()

    if (error) throw error
    return mapDbToIncident(data)
  },

  // Cambiar estado de incidencia
  async changeStatus(incidentId: string, newStatus: IncidentStatus): Promise<Incident> {
    const updates: any = { status: newStatus }
    
    // Si se resuelve, agregar timestamp
    if (newStatus === 'resolved') {
      updates.resolved_at = new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('incidents')
      .update(updates)
      .eq('id', incidentId)
      .select()
      .single()

    if (error) throw error
    return mapDbToIncident(data)
  },

  // Resolver incidencia
  async resolve(incidentId: string, resolutionNotes: string): Promise<Incident> {
    const { data, error } = await supabase
      .from('incidents')
      .update({ 
        status: 'resolved',
        resolution_notes: resolutionNotes,
        resolved_at: new Date().toISOString()
      })
      .eq('id', incidentId)
      .select()
      .single()

    if (error) throw error
    return mapDbToIncident(data)
  },

  // Obtener lista de técnicos disponibles (usuarios con rol admin)
  async getTechnicians(): Promise<{ id: string; name: string; email: string; specialty?: string }[]> {
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name, email, department')
      .eq('role', 'admin')

    if (error) throw error
    return data?.map(user => ({
      id: user.id,
      name: user.full_name,
      email: user.email,
      specialty: user.department || 'Soporte General'
    })) || []
  },

  // Obtener estadísticas del dashboard
  async getStats(): Promise<{
    total: number
    open: number
    inProgress: number
    resolved: number
    closed: number
    critical: number
    unassigned: number
  }> {
    const { data, error } = await supabase
      .from('incidents')
      .select('status, priority, assigned_to')

    if (error) throw error

    const incidents = data || []
    return {
      total: incidents.length,
      open: incidents.filter(i => i.status === 'open').length,
      inProgress: incidents.filter(i => i.status === 'in-progress').length,
      resolved: incidents.filter(i => i.status === 'resolved').length,
      closed: incidents.filter(i => i.status === 'closed').length,
      critical: incidents.filter(i => i.priority === 'critical').length,
      unassigned: incidents.filter(i => !i.assigned_to).length,
    }
  },

  // Suscribirse a cambios en tiempo real
  subscribeToChanges(callback: (incident: Incident) => void) {
    return supabase
      .channel('incidents')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'incidents' },
        (payload) => {
          if (payload.new) {
            callback(mapDbToIncident(payload.new))
          }
        }
      )
      .subscribe()
  }
}
