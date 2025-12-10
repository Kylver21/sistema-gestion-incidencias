// Tipos generados automáticamente por Supabase
// Se actualizarán cuando configures la base de datos

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      incidents: {
        Row: {
          id: string
          title: string
          description: string
          priority: string
          status: string
          category: string
          created_at: string
          updated_at: string | null
          assigned_to: string | null
          impact: string | null
          reported_by: string | null
          reported_by_email: string | null
          reported_by_phone: string | null
          location: string | null
          room_number: string | null
          resolution_notes: string | null
          resolved_at: string | null
        }
        Insert: {
          id?: string
          title: string
          description: string
          priority: string
          status?: string
          category: string
          created_at?: string
          updated_at?: string | null
          assigned_to?: string | null
          impact?: string | null
          reported_by?: string | null
          reported_by_email?: string | null
          reported_by_phone?: string | null
          location?: string | null
          room_number?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string
          priority?: string
          status?: string
          category?: string
          created_at?: string
          updated_at?: string | null
          assigned_to?: string | null
          impact?: string | null
          reported_by?: string | null
          reported_by_email?: string | null
          reported_by_phone?: string | null
          location?: string | null
          room_number?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
        }
      }
      incident_comments: {
        Row: {
          id: string
          incident_id: string
          user_id: string
          user_name: string
          comment: string
          created_at: string
          is_internal: boolean
        }
        Insert: {
          id?: string
          incident_id: string
          user_id: string
          user_name: string
          comment: string
          created_at?: string
          is_internal?: boolean
        }
        Update: {
          id?: string
          incident_id?: string
          user_id?: string
          user_name?: string
          comment?: string
          created_at?: string
          is_internal?: boolean
        }
      }
    }
  }
}
