// Matriz de prioridad ITIL para RedNova
// Basada en Impacto x Urgencia

import { IncidentImpact, IncidentUrgency, IncidentPriority } from '@/types/incident'

/**
 * Calcula la prioridad automáticamente según matriz ITIL
 * 
 * Matriz:
 *                 URGENCIA
 *           Baja    Media    Alta
 * IMPACTO
 * Alto      Media   Alta     Crítica
 * Medio     Baja    Media    Alta
 * Bajo      Baja    Baja     Media
 */
export function calculatePriority(impact: IncidentImpact, urgency: IncidentUrgency): IncidentPriority {
  const priorityMatrix: Record<IncidentImpact, Record<IncidentUrgency, IncidentPriority>> = {
    high: {
      low: 'medium',
      medium: 'high',
      high: 'critical'
    },
    medium: {
      low: 'low',
      medium: 'medium',
      high: 'high'
    },
    low: {
      low: 'low',
      medium: 'low',
      high: 'medium'
    }
  }

  return priorityMatrix[impact][urgency]
}

/**
 * Genera número de ticket único
 * Formato: RN-INC-YYYYMMDD-XXXX
 */
export function generateTicketNumber(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  
  return `RN-INC-${year}${month}${day}-${random}`
}

/**
 * Obtiene el color de la prioridad para UI
 */
export function getPriorityColor(priority: IncidentPriority): string {
  const colors: Record<IncidentPriority, string> = {
    critical: 'bg-red-100 text-red-800 border-red-300',
    high: 'bg-orange-100 text-orange-800 border-orange-300',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    low: 'bg-blue-100 text-blue-800 border-blue-300'
  }
  return colors[priority]
}

/**
 * Obtiene el texto en español de la prioridad
 */
export function getPriorityLabel(priority: IncidentPriority): string {
  const labels: Record<IncidentPriority, string> = {
    critical: 'Crítica',
    high: 'Alta',
    medium: 'Media',
    low: 'Baja'
  }
  return labels[priority]
}

/**
 * Obtiene el texto en español del impacto
 */
export function getImpactLabel(impact: IncidentImpact): string {
  const labels: Record<IncidentImpact, string> = {
    high: 'Alto',
    medium: 'Medio',
    low: 'Bajo'
  }
  return labels[impact]
}

/**
 * Obtiene el texto en español de la urgencia
 */
export function getUrgencyLabel(urgency: IncidentUrgency): string {
  const labels: Record<IncidentUrgency, string> = {
    high: 'Alta',
    medium: 'Media',
    low: 'Baja'
  }
  return labels[urgency]
}

/**
 * Obtiene el texto en español del estado
 */
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    open: 'Abierta',
    'in-progress': 'En Progreso',
    resolved: 'Resuelta',
    closed: 'Cerrada'
  }
  return labels[status] || status
}

/**
 * Obtiene el icono de la categoría
 */
export function getCategoryIcon(category: string): string {
  if (category.startsWith('Internet')) return '🌐'
  if (category.startsWith('TV')) return '📺'
  if (category.startsWith('Telefonía')) return '📞'
  if (category.startsWith('Empresarial')) return '🏢'
  if (category === 'Facturación') return '💳'
  return '📋'
}
