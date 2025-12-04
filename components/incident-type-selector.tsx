"use client"

import type React from "react"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Wifi, Phone, Server, Zap, Shield, Database, Cloud, AlertTriangle } from "lucide-react"

type IncidentType = {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  color: string
}

const INCIDENT_TYPES: IncidentType[] = [
  {
    id: "connectivity",
    name: "Red de Datos",
    description: "Problemas de conectividad y red",
    icon: <Wifi className="w-8 h-8" />,
    color: "bg-blue-50 border-blue-200 hover:bg-blue-100",
  },
  {
    id: "telephony",
    name: "Telefonía",
    description: "Problemas en servicios telefónicos",
    icon: <Phone className="w-8 h-8" />,
    color: "bg-green-50 border-green-200 hover:bg-green-100",
  },
  {
    id: "infrastructure",
    name: "Infraestructura",
    description: "Problemas de servidores y hardware",
    icon: <Server className="w-8 h-8" />,
    color: "bg-purple-50 border-purple-200 hover:bg-purple-100",
  },
  {
    id: "power",
    name: "Energía",
    description: "Problemas de suministro eléctrico",
    icon: <Zap className="w-8 h-8" />,
    color: "bg-yellow-50 border-yellow-200 hover:bg-yellow-100",
  },
  {
    id: "security",
    name: "Seguridad",
    description: "Incidentes de seguridad e intrusiones",
    icon: <Shield className="w-8 h-8" />,
    color: "bg-red-50 border-red-200 hover:bg-red-100",
  },
  {
    id: "database",
    name: "Base de Datos",
    description: "Problemas en bases de datos",
    icon: <Database className="w-8 h-8" />,
    color: "bg-indigo-50 border-indigo-200 hover:bg-indigo-100",
  },
  {
    id: "cloud",
    name: "Servicios en la Nube",
    description: "Problemas en servicios cloud",
    icon: <Cloud className="w-8 h-8" />,
    color: "bg-cyan-50 border-cyan-200 hover:bg-cyan-100",
  },
  {
    id: "other",
    name: "Otro",
    description: "Otros tipos de incidencias",
    icon: <AlertTriangle className="w-8 h-8" />,
    color: "bg-gray-50 border-gray-200 hover:bg-gray-100",
  },
]

type IncidentTypeSelectorProps = {
  onSelectType: (typeId: string, typeName: string) => void
  onCancel: () => void
}

export function IncidentTypeSelector({ onSelectType, onCancel }: IncidentTypeSelectorProps) {
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">Registrar Nueva Incidencia</h2>
        <p className="text-muted-foreground">Selecciona el tipo de incidencia que deseas reportar</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {INCIDENT_TYPES.map((type) => (
          <button
            key={type.id}
            onClick={() => onSelectType(type.id, type.name)}
            className="text-left transition-all duration-200 transform hover:scale-105"
          >
            <Card className={`p-6 h-full border-2 cursor-pointer transition-all ${type.color}`}>
              <div className="flex flex-col items-center text-center gap-3">
                <div className="text-foreground">{type.icon}</div>
                <h3 className="font-semibold text-sm">{type.name}</h3>
                <p className="text-xs text-muted-foreground">{type.description}</p>
              </div>
            </Card>
          </button>
        ))}
      </div>

      <div className="flex justify-end">
        <Button onClick={onCancel} variant="outline" className="bg-transparent">
          Cancelar
        </Button>
      </div>
    </div>
  )
}
