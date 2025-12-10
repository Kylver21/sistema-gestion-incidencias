"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Wifi, 
  WifiOff,
  Radio,
  Router,
  Tv,
  Phone,
  Building2,
  CreditCard,
  HelpCircle,
  Signal,
  SignalHigh,
  SignalLow,
  ClipboardList,
  LogOut
} from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import type { IncidentCategory } from "@/types/incident"

type IncidentType = {
  id: IncidentCategory
  label: string
  icon: React.ReactNode
  description: string
  color: string
}

const incidentTypes: IncidentType[] = [
  // INTERNET
  {
    id: "Internet - Sin Conexión",
    label: "Sin Conexión a Internet",
    icon: <WifiOff className="w-8 h-8" />,
    description: "No hay conexión a Internet",
    color: "from-red-500 to-red-600"
  },
  {
    id: "Internet - Intermitente",
    label: "Internet Intermitente",
    icon: <SignalLow className="w-8 h-8" />,
    description: "La conexión se corta frecuentemente",
    color: "from-orange-500 to-orange-600"
  },
  {
    id: "Internet - Lentitud",
    label: "Internet Lento",
    icon: <Signal className="w-8 h-8" />,
    description: "Velocidad de Internet muy baja",
    color: "from-yellow-500 to-yellow-600"
  },
  {
    id: "Internet - Problemas WiFi",
    label: "Problemas con WiFi",
    icon: <Wifi className="w-8 h-8" />,
    description: "Cobertura WiFi deficiente o no conecta",
    color: "from-blue-500 to-blue-600"
  },
  {
    id: "Internet - Problemas con ONT/Router",
    label: "Problemas con Router/ONT",
    icon: <Router className="w-8 h-8" />,
    description: "Equipo ONT o Router con fallas",
    color: "from-indigo-500 to-indigo-600"
  },
  
  // TELEVISIÓN
  {
    id: "TV - Sin Señal",
    label: "TV Sin Señal",
    icon: <Tv className="w-8 h-8" />,
    description: "Televisión sin señal o pantalla negra",
    color: "from-purple-500 to-purple-600"
  },
  {
    id: "TV - Canales Pixelados",
    label: "Canales Pixelados",
    icon: <Radio className="w-8 h-8" />,
    description: "Imagen pixelada o con cortes",
    color: "from-pink-500 to-pink-600"
  },
  {
    id: "TV - Problema con Decodificador",
    label: "Problema con Decodificador",
    icon: <Tv className="w-8 h-8" />,
    description: "Decodificador o SmartCard no funciona",
    color: "from-violet-500 to-violet-600"
  },
  
  // TELEFONÍA
  {
    id: "Telefonía - Sin Tono",
    label: "Teléfono Sin Tono",
    icon: <Phone className="w-8 h-8" />,
    description: "No hay tono de marcación",
    color: "from-green-500 to-green-600"
  },
  {
    id: "Telefonía - Llamadas Cortadas",
    label: "Llamadas que se Cortan",
    icon: <Phone className="w-8 h-8" />,
    description: "Las llamadas se cortan constantemente",
    color: "from-teal-500 to-teal-600"
  },
  
  // EMPRESARIAL
  {
    id: "Empresarial - Caída Enlace Dedicado",
    label: "Enlace Dedicado Caído",
    icon: <Building2 className="w-8 h-8" />,
    description: "Enlace empresarial sin servicio",
    color: "from-cyan-500 to-cyan-600"
  },
  {
    id: "Empresarial - VPN Corporativa",
    label: "VPN Corporativa",
    icon: <SignalHigh className="w-8 h-8" />,
    description: "Problemas con VPN empresarial",
    color: "from-sky-500 to-sky-600"
  },
  
  // OTROS
  {
    id: "Facturación",
    label: "Consulta de Facturación",
    icon: <CreditCard className="w-8 h-8" />,
    description: "Dudas sobre facturación o pagos",
    color: "from-amber-500 to-amber-600"
  },
  {
    id: "Otro",
    label: "Otro Problema",
    icon: <HelpCircle className="w-8 h-8" />,
    description: "Otro tipo de problema técnico",
    color: "from-gray-500 to-gray-600"
  },
]

type UserIncidentSelectorProps = {
  onSelectType: (type: IncidentCategory) => void
  onBack?: () => void
  onViewMyIncidents?: () => void
}

export function UserIncidentSelector({ onSelectType, onBack, onViewMyIncidents }: UserIncidentSelectorProps) {
  const { profile, signOut } = useAuth()
  const [selectedType, setSelectedType] = useState<IncidentCategory | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const handleTypeClick = (type: IncidentCategory) => {
    setSelectedType(type)
  }

  const handleContinue = () => {
    if (selectedType) {
      onSelectType(selectedType)
    }
  }

  const filteredTypes = incidentTypes.filter(type =>
    type.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    type.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-6xl mx-auto">

        {/* Header con menu de usuario */}
        <div className="flex items-center justify-between mb-6 pt-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-blue-900 dark:text-white">Red</span>
            <span className="text-2xl font-bold text-orange-500">Nova</span>
          </div>
          <div className="flex items-center gap-3">
            {onViewMyIncidents && (
              <Button 
                variant="outline" 
                onClick={onViewMyIncidents}
                className="bg-white/80 hover:bg-white"
              >
                <ClipboardList className="w-4 h-4 mr-2" />
                Mis Incidencias
              </Button>
            )}
            <div className="flex items-center gap-2 bg-white/80 rounded-lg px-3 py-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
                {profile?.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2) || 'U'}
              </div>
              <span className="text-sm font-medium hidden sm:block">{profile?.full_name || 'Usuario'}</span>
            </div>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => signOut()}
              className="hover:bg-red-100 text-red-600"
              title="Cerrar sesion"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Titulo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Solicitud de Soporte Tecnico</h1>
          <p className="text-muted-foreground">
            Tengo un problema con: <span className="font-semibold text-orange-600">{selectedType || "Sin especificar"}</span>
          </p>
        </div>

        {/* Resumen de Solicitud */}
        <Card className="mb-6 p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur">
          <h2 className="text-lg font-semibold mb-4">Resumen de Solicitud</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-2">Tipo de Problema</label>
              <Input
                value={selectedType || "Sin especificar"}
                disabled
                className="bg-muted"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Búsqueda Rápida</label>
              <Input
                placeholder="Buscar tipo de problema..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <Button 
            className="w-full bg-orange-500 hover:bg-orange-600 text-white"
            onClick={handleContinue}
            disabled={!selectedType}
          >
            Continuar con la Solicitud
          </Button>
        </Card>

        {/* Grid de Tipos de Incidencias */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
          {filteredTypes.map((type) => (
            <Card
              key={type.id}
              className={`p-6 cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 ${
                selectedType === type.id
                  ? "ring-2 ring-orange-600 bg-orange-50 dark:bg-orange-900/20"
                  : "bg-white/80 dark:bg-gray-800/80 hover:bg-blue-50 dark:hover:bg-gray-700"
              }`}
              onClick={() => handleTypeClick(type.id)}
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <div className={`${selectedType === type.id ? "text-orange-600" : "text-gray-700 dark:text-gray-300"}`}>
                  {type.icon}
                </div>
                <h3 className="font-medium text-sm leading-tight">{type.label}</h3>
              </div>
            </Card>
          ))}
        </div>

        {/* Información de Soporte */}
        <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200">
          <div className="text-center space-y-1">
            <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
              🔵 Estado de RedNova: Operativo | Soporte 24/7
            </p>
            <p className="text-xs text-muted-foreground">
              Tiempo estimado de atención: 15-30 minutos | Nuevo Chimbote, Perú
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
