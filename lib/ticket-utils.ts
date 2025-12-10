// Utilidades para generar números de ticket de incidencias

import type { IncidentCategory } from "@/types/incident"

// Prefijos por tipo de incidencia
const CATEGORY_PREFIXES: Record<string, string> = {
  // Internet
  "Internet - Lentitud": "INT",
  "Internet - Intermitente": "INT",
  "Internet - Sin Conexión": "INT",
  "Internet - Problemas con ONT/Router": "INT",
  "Internet - Problemas WiFi": "INT",
  "Internet - Corte General": "INT",
  // Televisión
  "TV - Canales Pixelados": "TV",
  "TV - Sin Señal": "TV",
  "TV - Problema con Decodificador": "TV",
  "TV - Problemas HD/Premium": "TV",
  // Telefonía
  "Telefonía - Sin Tono": "TEL",
  "Telefonía - Llamadas Cortadas": "TEL",
  "Telefonía - Eco o Ruido": "TEL",
  "Telefonía - No Registra Línea": "TEL",
  // Empresarial
  "Empresarial - Caída Enlace Dedicado": "EMP",
  "Empresarial - Problemas IP Fija": "EMP",
  "Empresarial - VPN Corporativa": "EMP",
  "Empresarial - Enlace Punto a Punto": "EMP",
  // Otros
  "Facturación": "FAC",
  "Consulta Técnica": "CON",
  "Otro": "OTR",
}

/**
 * Genera un número de ticket único para incidencias
 * Formato: RN-{YEAR}{PREFIX}{RANDOM}
 * Ejemplo: RN-2025INT89234
 */
export function generateTicketNumber(category: IncidentCategory): string {
  const year = new Date().getFullYear()
  const prefix = CATEGORY_PREFIXES[category] || "INC"
  const randomNumber = Math.floor(10000 + Math.random() * 90000) // 5 dígitos
  
  return `RN-${year}${prefix}${randomNumber}`
}

/**
 * Genera un código de cliente para nuevos clientes
 * Formato: RN-{YEAR}{RANDOM}
 * Ejemplo: RN-202589234567
 */
export function generateClientCode(): string {
  const year = new Date().getFullYear()
  const randomNumber = Math.floor(10000000 + Math.random() * 90000000) // 8 dígitos
  
  return `RN-${year}${randomNumber}`
}

/**
 * Obtiene la prioridad sugerida basada en la categoría
 */
export function getSuggestedPriority(category: IncidentCategory): "critical" | "high" | "medium" | "low" {
  const criticalCategories = [
    "Internet - Sin Conexión",
    "Internet - Corte General",
    "TV - Sin Señal",
    "Telefonía - Sin Tono",
    "Empresarial - Caída Enlace Dedicado",
  ]
  
  const highCategories = [
    "Internet - Intermitente",
    "Internet - Problemas con ONT/Router",
    "Telefonía - Llamadas Cortadas",
    "Empresarial - VPN Corporativa",
    "Empresarial - Enlace Punto a Punto",
  ]
  
  const lowCategories = [
    "Facturación",
    "Consulta Técnica",
  ]
  
  if (criticalCategories.includes(category)) return "critical"
  if (highCategories.includes(category)) return "high"
  if (lowCategories.includes(category)) return "low"
  
  return "medium"
}

/**
 * Obtiene el tipo de servicio basado en la categoría
 */
export function getServiceType(category: IncidentCategory): string {
  if (category.startsWith("Internet")) return "Internet"
  if (category.startsWith("TV")) return "Televisión Digital"
  if (category.startsWith("Telefonía")) return "Telefonía Fija"
  if (category.startsWith("Empresarial")) return "Servicios Empresariales"
  if (category === "Facturación") return "Facturación"
  return "Otros"
}

/**
 * Catálogo completo de categorías de incidencias
 */
export const INCIDENT_CATEGORIES = {
  internet: [
    { id: "Internet - Sin Conexión", label: "Sin Conexión a Internet", priority: "critical" },
    { id: "Internet - Intermitente", label: "Conexión Intermitente", priority: "high" },
    { id: "Internet - Lentitud", label: "Velocidad Lenta", priority: "medium" },
    { id: "Internet - Problemas WiFi", label: "Problemas con WiFi", priority: "medium" },
    { id: "Internet - Problemas con ONT/Router", label: "Problemas con Router/ONT", priority: "high" },
    { id: "Internet - Corte General", label: "Corte General de Zona", priority: "critical" },
  ],
  tv: [
    { id: "TV - Sin Señal", label: "Sin Señal de TV", priority: "critical" },
    { id: "TV - Canales Pixelados", label: "Canales Pixelados", priority: "medium" },
    { id: "TV - Problema con Decodificador", label: "Problema con Decodificador", priority: "high" },
    { id: "TV - Problemas HD/Premium", label: "Problemas HD/Premium", priority: "low" },
  ],
  telefonia: [
    { id: "Telefonía - Sin Tono", label: "Sin Tono de Marcación", priority: "critical" },
    { id: "Telefonía - Llamadas Cortadas", label: "Llamadas que se Cortan", priority: "high" },
    { id: "Telefonía - Eco o Ruido", label: "Eco o Ruido en Llamadas", priority: "medium" },
    { id: "Telefonía - No Registra Línea", label: "Línea No Registra", priority: "high" },
  ],
  empresarial: [
    { id: "Empresarial - Caída Enlace Dedicado", label: "Caída de Enlace Dedicado", priority: "critical" },
    { id: "Empresarial - Problemas IP Fija", label: "Problemas con IP Fija", priority: "high" },
    { id: "Empresarial - VPN Corporativa", label: "VPN Corporativa", priority: "high" },
    { id: "Empresarial - Enlace Punto a Punto", label: "Enlace Punto a Punto", priority: "high" },
  ],
  otros: [
    { id: "Facturación", label: "Consulta de Facturación", priority: "low" },
    { id: "Consulta Técnica", label: "Consulta Técnica General", priority: "low" },
    { id: "Otro", label: "Otro Problema", priority: "medium" },
  ],
}
