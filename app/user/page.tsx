"use client"

import { useState, useEffect } from "react"
import { UserIncidentSelector } from "@/components/user-incident-selector"
import { UserIncidentForm } from "@/components/user-incident-form"
import { UserIncidentsTracker } from "@/components/user-incidents-tracker"
import { useAuth } from "@/contexts/auth-context"
import { incidentService } from "@/lib/supabase"
import type { IncidentCategory } from "@/types/incident"
import { useRouter } from "next/navigation"

type UserPortalView = "selector" | "form" | "success" | "tracker"

export default function UserPortalPage() {
  const { user, profile, loading, refreshProfile } = useAuth()
  const router = useRouter()
  const [currentView, setCurrentView] = useState<UserPortalView>("selector")
  const [selectedType, setSelectedType] = useState<IncidentCategory | null>(null)
  const [profileRetryCount, setProfileRetryCount] = useState(0)

  // Verificar autenticación
  useEffect(() => {
    if (loading) return
    
    if (!user) {
      router.push('/login')
      return
    }
    
    // Si hay usuario pero no hay perfil, intentar recargar
    if (user && !profile && profileRetryCount < 3) {
      const timer = setTimeout(() => {
        console.log('[User Page] Retrying profile load...')
        refreshProfile()
        setProfileRetryCount(prev => prev + 1)
      }, 2000)
      return () => clearTimeout(timer)
    }
    
    if (profile?.role === 'admin') {
      router.push('/ti')
      return
    }
  }, [user, profile, loading, router, profileRetryCount, refreshProfile])

  const handleSelectType = (type: IncidentCategory) => {
    setSelectedType(type)
    setCurrentView("form")
  }

  const handleSubmitIncident = async (data: any) => {
    try {
      // Validar campos requeridos
      if (!data.title || !data.description || !data.clientCode || !data.serviceAddress || !data.reportedByPhone) {
        alert("Por favor completa todos los campos requeridos (marcados con *)")
        return
      }

      const incidentData: any = {
        title: data.title,
        description: data.description,
        category: selectedType || data.category || 'Otro',
        priority: data.priority || "medium",
        status: "open",
        reportedByEmail: data.reportedByEmail || null,
        reportedByPhone: data.reportedByPhone,
        clientType: data.clientType || 'residential',
        clientCode: data.clientCode,
        serviceAddress: data.serviceAddress,
      }

      // Solo agregar campos opcionales si existen
      if (data.impact) incidentData.impact = data.impact
      if (data.urgency) incidentData.urgency = data.urgency

      console.log('Enviando incidencia:', incidentData)
      const result = await incidentService.create(incidentData)
      console.log('Incidencia creada exitosamente:', result)
      
      setCurrentView("success")
      
      // Resetear después de 3 segundos
      setTimeout(() => {
        setCurrentView("selector")
        setSelectedType(null)
      }, 3000)
    } catch (error: any) {
      console.error("Error creating incident:", error)
      const errorMessage = error?.message || 'Error desconocido'
      alert(`Error al crear la incidencia: ${errorMessage}\n\nPor favor verifica que todos los campos estén completos e intenta de nuevo.`)
    }
  }

  const handleBack = () => {
    if (currentView === "form") {
      setCurrentView("selector")
      setSelectedType(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
        <div className="text-center">
          <div className="inline-block mb-4">
            <span className="text-4xl font-bold text-white">Red</span>
            <span className="text-4xl font-bold text-orange-500">Nova</span>
          </div>
          <div className="text-white text-xl">Cargando...</div>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  // Mientras carga el perfil
  if (!profile && profileRetryCount < 3) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
        <div className="text-center">
          <div className="inline-block mb-4">
            <span className="text-4xl font-bold text-white">Red</span>
            <span className="text-4xl font-bold text-orange-500">Nova</span>
          </div>
          <div className="text-white text-xl mb-2">Cargando perfil...</div>
          <div className="text-white/60 text-sm">Intento {profileRetryCount + 1} de 3</div>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
        <div className="text-center">
          <div className="inline-block mb-4">
            <span className="text-4xl font-bold text-white">Red</span>
            <span className="text-4xl font-bold text-orange-500">Nova</span>
          </div>
          <div className="text-white text-xl">Redirigiendo...</div>
        </div>
      </div>
    )
  }

  return (
    <div>
      {currentView === "selector" && (
        <UserIncidentSelector 
          onSelectType={handleSelectType} 
          onViewMyIncidents={() => setCurrentView("tracker")}
        />
      )}

      {currentView === "form" && selectedType && (
        <UserIncidentForm
          selectedType={selectedType}
          onSubmit={handleSubmitIncident}
          onBack={handleBack}
        />
      )}

      {currentView === "success" && (
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
          <div className="text-center">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold mb-4">¡Solicitud Enviada!</h2>
            <p className="text-lg text-muted-foreground mb-2">
              Tu incidente ha sido registrado correctamente
            </p>
            <p className="text-sm text-muted-foreground">
              Un agente de TI se pondrá en contacto contigo pronto
            </p>
          </div>
        </div>
      )}

      {currentView === "tracker" && (
        <UserIncidentsTracker 
          onBack={() => setCurrentView("selector")}
          onNewIncident={() => setCurrentView("selector")}
        />
      )}
    </div>
  )
}
