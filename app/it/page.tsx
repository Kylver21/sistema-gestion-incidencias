"use client"

import { useState, useEffect } from "react"
import { Dashboard } from "@/components/dashboard"
import { IncidentForm } from "@/components/incident-form"
import { IncidentTypeSelector } from "@/components/incident-type-selector"
import { IncidentList } from "@/components/incident-list"
import { IncidentDetail } from "@/components/incident-detail"
import { ITHeader } from "@/components/it-header"
import { ITSidebar } from "@/components/it-sidebar"
import { LoginForm } from "@/components/login-form"
import { UserManagement } from "@/components/user-management"
import { Reports } from "@/components/reports"
import { KnowledgeBase } from "@/components/knowledge-base"
import { SettingsPanel } from "@/components/settings-panel"
import { useAuth } from "@/contexts/auth-context"
import { incidentService } from "@/lib/supabase"
import type { Incident } from "@/types/incident"
import { useRouter } from "next/navigation"

type ViewType = "dashboard" | "new" | "list" | "detail" | "users" | "reports" | "knowledge" | "settings"

export default function ITPortalPage() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [currentView, setCurrentView] = useState<ViewType>("dashboard")
  const [selectedIncidentType, setSelectedIncidentType] = useState<string | null>(null)
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loadingIncidents, setLoadingIncidents] = useState(true)

  // Verificar autenticación y rol
  useEffect(() => {
    if (loading) return
    
    if (!user) {
      console.log('❌ IT page: No user, redirecting to /')
      router.push('/')
      return
    }
    
    if (profile && profile.role !== 'admin') {
      console.log('⛔ IT page: Not admin, redirecting to /user')
      router.push('/user')
      return
    }
    
    if (profile?.role === 'admin') {
      console.log('✅ IT page: Admin access granted for', profile.email)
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
      setSelectedIncidentType(null)
    } catch (error) {
      console.error("Error creating incident:", error)
    }
  }

  const handleSelectIncidentType = (typeId: string, typeName: string) => {
    setSelectedIncidentType(typeName)
  }

  const handleCancelTypeSelection = () => {
    setCurrentView("dashboard")
    setSelectedIncidentType(null)
  }

  const handleSelectIncident = (incident: Incident) => {
    setSelectedIncident(incident)
    setCurrentView("detail")
  }

  const handleUpdateIncident = async (id: string, updates: Partial<Incident>) => {
    try {
      const updatedIncident = await incidentService.update(id, updates)
      setIncidents(incidents.map((inc) => 
        inc.id === id ? updatedIncident : inc
      ))
      setSelectedIncident(updatedIncident)
    } catch (error) {
      console.error("Error updating incident:", error)
    }
  }

  const handleCloseDetail = () => {
    setCurrentView("list")
    setSelectedIncident(null)
  }

  const handleBackToSelector = () => {
    setSelectedIncidentType(null)
  }

  if (loading || !user || !profile) {
    return <LoginForm onSuccess={() => {}} />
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

  return (
    <div className="flex h-screen bg-background">
      <ITSidebar currentView={currentView} onNavigate={setCurrentView} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <ITHeader onNavigate={setCurrentView} />
        
        <main className="flex-1 overflow-y-auto">
          {loadingIncidents ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-lg">Cargando incidencias...</div>
            </div>
          ) : (
            <>
              {currentView === "dashboard" && <Dashboard incidents={incidents} />}

              {currentView === "new" && !selectedIncidentType && (
                <IncidentTypeSelector 
                  onSelectType={handleSelectIncidentType} 
                  onCancel={handleCancelTypeSelection}
                />
              )}

              {currentView === "new" && selectedIncidentType && (
                <IncidentForm
                  onSubmit={handleNewIncident}
                  onBack={handleBackToSelector}
                  selectedType={selectedIncidentType}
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
