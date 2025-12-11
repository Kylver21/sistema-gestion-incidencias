"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Clock, CheckCircle, AlertCircle, User, Star, 
  ArrowLeft, RefreshCw, MessageCircle, Phone, Mail,
  Loader2, UserCheck, Wrench
} from "lucide-react"
import { incidentService } from "@/lib/supabase"
import { useAuth } from "@/contexts/auth-context"
import type { Incident } from "@/types/incident"

interface UserIncidentsTrackerProps {
  onBack: () => void
  onNewIncident: () => void
}

export function UserIncidentsTracker({ onBack, onNewIncident }: UserIncidentsTrackerProps) {
  const { user, profile } = useAuth()
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [incidentsLoaded, setIncidentsLoaded] = useState(false)
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)
  const [showRatingModal, setShowRatingModal] = useState(false)
  const [rating, setRating] = useState(0)
  const [ratingComment, setRatingComment] = useState("")
  const [submittingRating, setSubmittingRating] = useState(false)

  useEffect(() => {
    if (!user?.email || incidentsLoaded) return
    
    loadMyIncidents()
    
    // Suscribirse a cambios en tiempo real
    const subscription = incidentService.subscribeToChanges((updatedIncident) => {
      // Solo actualizar si es una incidencia del usuario actual
      if (updatedIncident.reportedByEmail === user.email) {
        setIncidents(prev => {
          const exists = prev.find(i => i.id === updatedIncident.id)
          if (exists) {
            return prev.map(i => i.id === updatedIncident.id ? updatedIncident : i)
          }
          return [updatedIncident, ...prev]
        })
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [user, incidentsLoaded])

  const loadMyIncidents = async () => {
    if (!user?.email) return
    try {
      setLoading(true)
      const allIncidents = await incidentService.getAll()
      // Filtrar solo las incidencias del usuario actual
      const myIncidents = allIncidents.filter(
        inc => inc.reportedByEmail === user.email
      )
      setIncidents(myIncidents)
      setIncidentsLoaded(true)
    } catch (error) {
      console.error("Error loading incidents:", error)
      setIncidentsLoaded(true) // Marcar como cargado para no reintentar
    } finally {
      setLoading(false)
    }
  }

  const getStatusInfo = (status: string) => {
    const statusMap: Record<string, { label: string; color: string; icon: any; message: string }> = {
      'open': { 
        label: 'Abierta', 
        color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
        icon: Clock,
        message: 'Tu incidencia esta en cola de espera. Pronto sera asignada a un tecnico.'
      },
      'in-progress': { 
        label: 'En Atencion', 
        color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
        icon: Wrench,
        message: 'Un tecnico esta trabajando en tu incidencia. Te contactara pronto.'
      },
      'resolved': { 
        label: 'Resuelta', 
        color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
        icon: CheckCircle,
        message: 'Tu incidencia ha sido resuelta. Por favor califica el servicio recibido.'
      },
      'closed': { 
        label: 'Cerrada', 
        color: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400',
        icon: CheckCircle,
        message: 'Esta incidencia ha sido cerrada.'
      }
    }
    return statusMap[status] || statusMap['open']
  }

  const handleSubmitRating = async () => {
    if (!selectedIncident || rating === 0) return
    
    try {
      setSubmittingRating(true)
      // Guardar calificacion en la incidencia
      await incidentService.update(selectedIncident.id, {
        rating: rating,
        ratingComment: ratingComment,
        ratedAt: new Date().toISOString()
      } as any)
      
      // Actualizar estado local
      setIncidents(incidents.map(inc => 
        inc.id === selectedIncident.id 
          ? { ...inc, rating, ratingComment } as any 
          : inc
      ))
      
      setShowRatingModal(false)
      setSelectedIncident(null)
      setRating(0)
      setRatingComment("")
      alert("Gracias por tu calificacion!")
    } catch (error) {
      console.error("Error submitting rating:", error)
      alert("Error al enviar calificacion")
    } finally {
      setSubmittingRating(false)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Refrescar manualmente (botón)
  const handleManualRefresh = async () => {
    if (!user?.email) return
    try {
      setLoading(true)
      const allIncidents = await incidentService.getAll()
      const myIncidents = allIncidents.filter(
        inc => inc.reportedByEmail === user.email
      )
      setIncidents(myIncidents)
    } catch (error) {
      console.error("Error refreshing incidents:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-2 text-white hover:text-orange-400 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Volver</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-white">Red</span>
            <span className="text-2xl font-bold text-orange-500">Nova</span>
          </div>
          <Button 
            onClick={handleManualRefresh}
            variant="ghost" 
            size="icon"
            className="text-white hover:bg-white/10"
            disabled={loading}
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">Mis Incidencias</h1>
            <p className="text-blue-200">Seguimiento de tus reportes</p>
          </div>
          <Button onClick={onNewIncident} className="bg-orange-500 hover:bg-orange-600">
            Nueva Incidencia
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
            <span className="text-white ml-3">Cargando tus incidencias...</span>
          </div>
        ) : incidents.length === 0 ? (
          <Card className="p-12 text-center bg-white/10 backdrop-blur border-white/20">
            <AlertCircle className="w-16 h-16 text-blue-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No tienes incidencias</h3>
            <p className="text-blue-200 mb-6">Aun no has reportado ninguna incidencia</p>
            <Button onClick={onNewIncident} className="bg-orange-500 hover:bg-orange-600">
              Reportar Incidencia
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {incidents.map(incident => {
              const statusInfo = getStatusInfo(incident.status)
              const StatusIcon = statusInfo.icon
              const hasRating = (incident as any).rating > 0
              
              return (
                <Card 
                  key={incident.id} 
                  className="bg-white/10 backdrop-blur border-white/20 overflow-hidden hover:bg-white/15 transition-colors"
                >
                  {/* Status Banner - Para incidencias asignadas */}
                  {incident.status === 'in-progress' && incident.assignedTo && (
                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-4 py-2 flex items-center gap-2">
                      <UserCheck className="w-5 h-5 text-white" />
                      <span className="text-white font-medium">
                        Asignado a: {incident.assignedTo}
                      </span>
                      <span className="text-green-100 text-sm ml-auto">
                        Ya estan trabajando en tu caso
                      </span>
                    </div>
                  )}

                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {incident.ticket_number && (
                            <span className="text-xs font-mono text-orange-400 bg-orange-500/20 px-2 py-0.5 rounded">
                              {incident.ticket_number}
                            </span>
                          )}
                          <span className={`text-xs font-medium px-2 py-0.5 rounded ${statusInfo.color}`}>
                            {statusInfo.label}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-white">{incident.title}</h3>
                        <p className="text-sm text-blue-200 mt-1">{incident.category}</p>
                      </div>
                      <StatusIcon className={`w-8 h-8 ${
                        incident.status === 'resolved' ? 'text-green-400' :
                        incident.status === 'in-progress' ? 'text-blue-400' :
                        'text-yellow-400'
                      }`} />
                    </div>

                    {/* Mensaje de estado */}
                    <div className="bg-white/5 rounded-lg p-3 mb-3">
                      <p className="text-sm text-blue-100">
                        <AlertCircle className="w-4 h-4 inline mr-2" />
                        {statusInfo.message}
                      </p>
                    </div>

                    {/* Info del tecnico asignado */}
                    {incident.assignedTo && (
                      <div className="flex items-center gap-3 bg-blue-500/20 rounded-lg p-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                          {incident.assignedTo.split(' ').map(n => n[0]).join('').substring(0, 2)}
                        </div>
                        <div>
                          <p className="text-sm text-blue-100">Tecnico asignado</p>
                          <p className="text-white font-medium">{incident.assignedTo}</p>
                        </div>
                        <div className="ml-auto flex gap-2">
                          <Button size="sm" variant="ghost" className="text-blue-200 hover:text-white hover:bg-white/10">
                            <Phone className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-blue-200 hover:text-white hover:bg-white/10">
                            <MessageCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Fecha y acciones */}
                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <span className="text-xs text-blue-300">
                        <Clock className="w-3 h-3 inline mr-1" />
                        Creado: {formatDate(incident.createdAt)}
                      </span>
                      
                      {/* Boton de calificar para incidencias resueltas */}
                      {incident.status === 'resolved' && !hasRating && (
                        <Button 
                          size="sm"
                          onClick={() => {
                            setSelectedIncident(incident)
                            setShowRatingModal(true)
                          }}
                          className="bg-yellow-500 hover:bg-yellow-600 text-black"
                        >
                          <Star className="w-4 h-4 mr-1" />
                          Calificar Servicio
                        </Button>
                      )}
                      
                      {/* Mostrar calificacion si ya existe */}
                      {hasRating && (
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map(star => (
                            <Star 
                              key={star} 
                              className={`w-4 h-4 ${
                                star <= (incident as any).rating 
                                  ? 'text-yellow-400 fill-yellow-400' 
                                  : 'text-gray-500'
                              }`} 
                            />
                          ))}
                          <span className="text-xs text-blue-300 ml-2">Tu calificacion</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </main>

      {/* Modal de Calificacion */}
      {showRatingModal && selectedIncident && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md bg-white dark:bg-gray-900 p-6">
            <h2 className="text-xl font-bold mb-2">Califica el Servicio</h2>
            <p className="text-muted-foreground text-sm mb-6">
              Tu opinion nos ayuda a mejorar. Califica la atencion recibida en la incidencia:
              <span className="block font-medium text-foreground mt-1">
                {selectedIncident.title}
              </span>
            </p>

            {/* Estrellas interactivas */}
            <div className="flex justify-center gap-2 mb-6">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star 
                    className={`w-10 h-10 ${
                      star <= rating 
                        ? 'text-yellow-400 fill-yellow-400' 
                        : 'text-gray-300 dark:text-gray-600'
                    }`} 
                  />
                </button>
              ))}
            </div>

            {/* Texto descriptivo del rating */}
            <div className="text-center mb-4">
              {rating === 1 && <span className="text-red-500">Muy malo</span>}
              {rating === 2 && <span className="text-orange-500">Malo</span>}
              {rating === 3 && <span className="text-yellow-500">Regular</span>}
              {rating === 4 && <span className="text-lime-500">Bueno</span>}
              {rating === 5 && <span className="text-green-500">Excelente</span>}
            </div>

            {/* Comentario opcional */}
            <textarea
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              placeholder="Comentario adicional (opcional)"
              className="w-full p-3 border rounded-lg resize-none h-24 bg-background"
            />

            {/* Botones */}
            <div className="flex gap-3 mt-4">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => {
                  setShowRatingModal(false)
                  setSelectedIncident(null)
                  setRating(0)
                  setRatingComment("")
                }}
              >
                Cancelar
              </Button>
              <Button 
                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black"
                onClick={handleSubmitRating}
                disabled={rating === 0 || submittingRating}
              >
                {submittingRating ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Star className="w-4 h-4 mr-2" />
                )}
                Enviar Calificacion
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
