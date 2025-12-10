"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ChevronLeft, AlertCircle, RefreshCw, Loader2 } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import type { IncidentCategory } from "@/types/incident"

type UserIncidentFormProps = {
  selectedType: IncidentCategory
  onSubmit: (data: any) => void
  onBack: () => void
}

// Función para generar código de cliente automático (solo si no tiene uno)
const generateClientCode = () => {
  const year = new Date().getFullYear()
  const randomNumber = Math.floor(1000 + Math.random() * 9000)
  return `RN-CL-${randomNumber}`
}

export function UserIncidentForm({ selectedType, onSubmit, onBack }: UserIncidentFormProps) {
  const { user, profile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    clientCode: "",
    serviceAddress: "",
    reportedByEmail: "",
    reportedByPhone: "",
  })

  // Auto-rellenar datos del perfil del usuario desde Supabase
  useEffect(() => {
    if (profile) {
      setFormData(prev => ({
        ...prev,
        clientCode: (profile as any).client_code || generateClientCode(),
        serviceAddress: (profile as any).service_address || "",
        reportedByEmail: profile.email || "",
        reportedByPhone: profile.phone || "",
      }))
      setLoading(false)
    } else if (user) {
      setFormData(prev => ({
        ...prev,
        reportedByEmail: user.email || "",
        clientCode: generateClientCode(),
      }))
      setLoading(false)
    } else {
      setLoading(false)
    }
  }, [profile, user])

  // Regenerar código si el campo está vacío
  const handleRegenerateCode = () => {
    setFormData({ ...formData, clientCode: generateClientCode() })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    onSubmit({
      ...formData,
      category: selectedType,
      clientType: (profile as any)?.client_type || "residential",
      priority: "medium", // La prioridad será calculada automáticamente por el backend según ITIL
      impact: "medium",   // Impacto por defecto
      urgency: "medium",  // Urgencia por defecto
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
          <p className="text-muted-foreground">Cargando datos del cliente...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
          >
            <ChevronLeft className="w-5 h-5" />
            Volver a selección de problema
          </button>
          
          <div className="text-center mb-4">
            <div className="inline-block mb-2">
              <span className="text-3xl font-bold text-blue-900 dark:text-white">Red</span>
              <span className="text-3xl font-bold text-orange-500">Nova</span>
            </div>
          </div>

          <Card className="p-4 bg-orange-50 dark:bg-orange-900/20 border-orange-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
              <div>
                <p className="font-semibold text-orange-900 dark:text-orange-100">
                  Tengo un problema con: {selectedType}
                </p>
                <p className="text-sm text-orange-700 dark:text-orange-200">
                  Servicio {(profile as any)?.client_type === 'business' ? 'Empresarial' : 'Residencial'}
                </p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-8 bg-white/90 dark:bg-gray-800/90 backdrop-blur">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* 1. Tipo de Cliente */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">1. Tipo de Cliente</h3>
              <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🏠</span>
                  <div>
                    <div className="font-medium">Residencial</div>
                    <div className="text-sm text-muted-foreground">Internet, TV y Telefonía para el hogar</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Información del Servicio */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">2. Información de Contacto</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="clientCode">
                    Código de Cliente / N° de Servicio <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      id="clientCode"
                      value={formData.clientCode}
                      onChange={(e) => setFormData({ ...formData, clientCode: e.target.value })}
                      placeholder="RN-202412345678"
                      required
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={handleRegenerateCode}
                      title="Generar nuevo código"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Código generado automáticamente. Si ya eres cliente, ingresa tu código del recibo.
                  </p>
                </div>

                <div>
                  <Label htmlFor="phone">
                    Número de Contacto <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.reportedByPhone}
                    onChange={(e) => setFormData({ ...formData, reportedByPhone: e.target.value })}
                    placeholder="+51 999 999 999"
                    required
                    className="mt-2"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="serviceAddress">
                  Dirección del Servicio <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="serviceAddress"
                  value={formData.serviceAddress}
                  onChange={(e) => setFormData({ ...formData, serviceAddress: e.target.value })}
                  placeholder="Ej: Av. Pacífico 456, Nuevo Chimbote"
                  required
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Dirección donde se encuentra el servicio con problemas
                </p>
              </div>

              <div>
                <Label htmlFor="email">Email (Opcional)</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.reportedByEmail}
                  onChange={(e) => setFormData({ ...formData, reportedByEmail: e.target.value })}
                  placeholder="usuario@ejemplo.com"
                  className="mt-2"
                />
              </div>
            </div>

            {/* 3. Detalles del Problema */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">3. Detalles del Problema</h3>
              
              <div>
                <Label htmlFor="title">
                  Título del Problema <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ej: Sin conexión a Internet desde hace 2 horas"
                  required
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="description">
                  Descripción Detallada <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe el problema con el mayor detalle posible. Incluye: &#10;- ¿Cuándo empezó el problema? &#10;- ¿Qué has intentado hacer? &#10;- ¿El problema afecta a todos los dispositivos? &#10;- ¿Hay luces encendidas en el router/ONT?"
                  required
                  rows={6}
                  className="mt-2"
                />
              </div>
            </div>



            {/* Botones de Acción */}
            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
              >
                Enviar Solicitud
              </Button>
            </div>
          </form>
        </Card>

        {/* Footer con información de soporte */}
        <Card className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200">
          <div className="text-center text-sm">
            <p className="font-semibold text-blue-900 dark:text-blue-100">
              📞 Soporte RedNova 24/7: (043) 123-4567
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Tiempo de respuesta estimado: 15-30 minutos según prioridad
            </p>
            <p className="text-sm text-muted-foreground italic mt-2">
              "Conectando tu mundo con velocidad real."
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
