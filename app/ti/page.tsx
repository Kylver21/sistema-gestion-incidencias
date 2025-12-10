"use client"

import { useState, useEffect } from "react"
import { Dashboard } from "@/components/dashboard"
import { IncidentForm } from "@/components/incident-form"
import { IncidentList } from "@/components/incident-list"
import { IncidentDetail } from "@/components/incident-detail"
import { ITHeader } from "@/components/it-header"
import { ITSidebar } from "@/components/it-sidebar"
import { UserManagement } from "@/components/user-management"
import { useAuth } from "@/contexts/auth-context"
import { incidentService } from "@/lib/supabase"
import type { Incident } from "@/types/incident"
import { useRouter } from "next/navigation"

export default function ITPortalPage() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [currentView, setCurrentView] = useState<"dashboard" | "new" | "list" | "detail" | "users">("dashboard")
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loadingIncidents, setLoadingIncidents] = useState(true)

  // Verificar autenticación y rol
  useEffect(() => {
    if (loading) return
    
    if (!user) {
      router.push('/login')
      return
    }
    
    if (profile && profile.role !== 'admin') {
      router.push('/user')
      return
    }
  }, [user, profile, loading, router])

  // Cargar incidencias desde Supabase
  useEffect(() => {
    if (user && profile?.role === 'admin') {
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
    }
  }, [user, profile])

  const loadIncidents = async () => {
    try {
      setLoadingIncidents(true)
      const data = await incidentService.getAll()
      setIncidents(data)
    } catch (error) {
      console.error("Error loading incidents:", error)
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

  if (loading || !user || !profile) {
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

  if (profile.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Acceso Denegado</h2>
          <p className="text-muted-foreground">No tienes permisos para acceder al panel de TI</p>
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
            </>
          )}
        </main>
      </div>
    </div>
  )
}
