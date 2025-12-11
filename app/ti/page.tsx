"use client"

import { useState, useEffect } from "react"
import { Dashboard } from "@/components/dashboard"
import { IncidentForm } from "@/components/incident-form"
import { IncidentList } from "@/components/incident-list"
import { IncidentDetail } from "@/components/incident-detail"
import { ITHeader } from "@/components/it-header"
import { ITSidebar } from "@/components/it-sidebar"
import { UserManagement } from "@/components/user-management"
import { Reports } from "@/components/reports"
import { KnowledgeBase } from "@/components/knowledge-base"
import { SettingsPanel } from "@/components/settings-panel"
import { useAuth } from "@/contexts/auth-context"
import { incidentService } from "@/lib/supabase"
import type { Incident } from "@/types/incident"
import { useRouter } from "next/navigation"

export default function ITPortalPage() {
  const { user, profile, loading, refreshProfile } = useAuth()
  const router = useRouter()
  const [currentView, setCurrentView] = useState<"dashboard" | "new" | "list" | "detail" | "users" | "reports" | "knowledge" | "settings">("dashboard")
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loadingIncidents, setLoadingIncidents] = useState(true)
  const [profileRetryCount, setProfileRetryCount] = useState(0)
  const [incidentsLoaded, setIncidentsLoaded] = useState(false)

  // Verificar autenticación y rol
  useEffect(() => {
    if (loading) return
    
    if (!user) {
      router.push('/login')
      return
    }
    
    // Si hay usuario pero no hay perfil, intentar recargar (máximo 3 veces)
    if (user && !profile && profileRetryCount < 3) {
      const timer = setTimeout(() => {
        console.log('[TI Page] Retrying profile load...')
        refreshProfile()
        setProfileRetryCount(prev => prev + 1)
      }, 2000)
      return () => clearTimeout(timer)
    }
    
    // Si el perfil cargó pero no es admin, redirigir
    if (profile && profile.role !== 'admin') {
      router.push('/user')
      return
    }
  }, [user, profile, loading, router, profileRetryCount, refreshProfile])

  // Cargar incidencias desde Supabase
  useEffect(() => {
    if (user && profile?.role === 'admin' && !incidentsLoaded) {
      loadIncidents()
      
      // Suscribirse a cambios en tiempo real
      const subscription = incidentService.subscribeToChanges((incident) => {
        setIncidents(prev => {
          const exists = prev.find(i => i.id === incident.id)
          if (exists) {
            return prev.map(i => i.id === incident.id ? incident : i)
          }
          return [incident, ...prev]
        })
      })

      return () => {
        subscription.unsubscribe()
      }
    } else if (!user || profile?.role !== 'admin') {
      // Si no hay perfil de admin, no mostrar cargando
      setLoadingIncidents(false)
    }
  }, [user, profile, incidentsLoaded])

  const loadIncidents = async () => {
    try {
      setLoadingIncidents(true)
      console.log('[TI Page] Loading incidents...')
      
      const data = await incidentService.getAll()
      
      console.log(`[TI Page] Loaded ${data.length} incidents`)
      setIncidents(data)
      setIncidentsLoaded(true)
    } catch (error) {
      console.error("[TI Page] Error loading incidents:", error)
      // Aún así permitir que la página se muestre
      setIncidents([])
      setIncidentsLoaded(true) // Marcar como cargado para no reintentar
    } finally {
      setLoadingIncidents(false)
    }
  }

  const handleNewIncident = async (incidentData: any) => {
    try {
      const newIncident = await incidentService.create({
        ...incidentData,
        status: "open" as const,
      })
      setIncidents([newIncident, ...incidents])
      setCurrentView("dashboard")
    } catch (error) {
      console.error("Error creating incident:", error)
    }
  }

  const handleBackToList = () => {
    setCurrentView("dashboard")
  }

  const handleSelectIncident = (incident: Incident) => {
    setSelectedIncident(incident)
    setCurrentView("detail")
  }

  const handleUpdateIncident = async (id: string, updates: Partial<Incident>) => {
    try {
      // Actualizar estado local inmediatamente
      setIncidents(prev => prev.map((inc) => 
        inc.id === id ? { ...inc, ...updates } : inc
      ))
      
      // Actualizar incidencia seleccionada si es la misma
      if (selectedIncident && selectedIncident.id === id) {
        setSelectedIncident({ ...selectedIncident, ...updates })
      }
    } catch (error) {
      console.error("Error updating incident:", error)
    }
  }

  const handleCloseDetail = () => {
    setCurrentView("list")
    setSelectedIncident(null)
  }

  // Solo mostrar loading mientras está cargando auth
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

  // Si no hay usuario, el useEffect ya redirige a login
  if (!user) {
    return null
  }

  // Si hay usuario pero no hay perfil aún, mostrar cargando (con reintentos)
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

  // Si no hay perfil después de reintentos o no es admin
  if (!profile || profile.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
        <div className="text-center bg-white/10 backdrop-blur-sm p-8 rounded-lg">
          <h2 className="text-2xl font-bold mb-4 text-white">Acceso Denegado</h2>
          <p className="text-white/70 mb-4">
            {!profile 
              ? "No se pudo cargar tu perfil. Por favor, contacta al administrador."
              : "No tienes permisos para acceder al panel de TI"
            }
          </p>
          <button 
            onClick={() => router.push('/login')}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Volver al Login
          </button>
        </div>
      </div>
    )
  }

  // Calcular contadores para el sidebar
  const incidentCounts = {
    open: incidents.filter(i => i.status === 'open').length,
    critical: incidents.filter(i => i.priority === 'critical').length,
  }

  return (
    <div className="flex h-screen bg-background">
      <ITSidebar 
        currentView={currentView} 
        onNavigate={setCurrentView} 
        incidentCounts={incidentCounts}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <ITHeader />
        
        <main className="flex-1 overflow-y-auto">
          {loadingIncidents ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-lg">Cargando incidencias...</div>
            </div>
          ) : (
            <>
              {currentView === "dashboard" && <Dashboard incidents={incidents} />}

              {currentView === "new" && (
                <IncidentForm
                  onSubmit={handleNewIncident}
                  onBack={handleBackToList}
                />
              )}

              {currentView === "list" && (
                <IncidentList incidents={incidents} onSelectIncident={handleSelectIncident} />
              )}

              {currentView === "detail" && selectedIncident && (
                <IncidentDetail
                  incident={selectedIncident}
                  onUpdate={handleUpdateIncident}
                  onClose={handleCloseDetail}
                />
              )}

              {currentView === "users" && (
                <div className="p-6">
                  <UserManagement onClose={() => setCurrentView("dashboard")} />
                </div>
              )}

              {currentView === "reports" && (
                <Reports incidents={incidents} />
              )}

              {currentView === "knowledge" && (
                <KnowledgeBase />
              )}

              {currentView === "settings" && (
                <SettingsPanel />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
