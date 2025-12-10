"use client"

import { useState, useMemo } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { 
  Search, Book, Plus, Edit, Trash2, Eye, Tag, Clock, User,
  ChevronRight, FileText, Lightbulb, AlertCircle, CheckCircle
} from "lucide-react"

// Tipos para la base de conocimiento
type KnowledgeArticle = {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  createdBy: string
  createdAt: string
  updatedAt: string
  views: number
  helpful: number
}

// Datos de ejemplo (en produccion vendrian de Supabase)
const SAMPLE_ARTICLES: KnowledgeArticle[] = [
  {
    id: "1",
    title: "Solucion: Internet lento en horario pico",
    content: `## Problema
El cliente reporta lentitud en la conexion durante horarios de alta demanda (19:00 - 23:00).

## Diagnostico
1. Verificar saturacion del nodo
2. Revisar el perfil de velocidad asignado
3. Comprobar estado del ONT

## Solucion
1. Si hay saturacion de nodo, escalar a Ingenieria de Red
2. Ajustar QoS si el cliente tiene plan premium
3. Si el ONT tiene mas de 3 anos, programar reemplazo

## Tiempo estimado: 15-30 minutos`,
    category: "Internet",
    tags: ["lentitud", "horario pico", "saturacion"],
    createdBy: "Admin TI",
    createdAt: "2025-11-15T10:00:00Z",
    updatedAt: "2025-12-01T14:30:00Z",
    views: 45,
    helpful: 12
  },
  {
    id: "2",
    title: "Procedimiento: Reinicio remoto de ONT",
    content: `## Requisitos
- Acceso al sistema de gestion NOC
- Codigo de cliente

## Pasos
1. Ingresar al portal NOC
2. Buscar cliente por codigo
3. Seleccionar "Gestion de Equipos"
4. Click en "Reinicio Remoto"
5. Esperar 3 minutos
6. Verificar reconexion

## Notas
- No realizar mas de 3 reinicios en 24 horas
- Si persiste el problema, programar visita tecnica`,
    category: "Internet",
    tags: ["ONT", "reinicio", "procedimiento"],
    createdBy: "Admin TI",
    createdAt: "2025-10-20T09:00:00Z",
    updatedAt: "2025-10-20T09:00:00Z",
    views: 128,
    helpful: 34
  },
  {
    id: "3",
    title: "Guia: Configuracion de decodificador HD",
    content: `## Equipos compatibles
- Decodificador ZTE ZXV10
- Decodificador Huawei EC6108

## Configuracion inicial
1. Conectar cable HDMI al TV
2. Conectar cable ethernet al router/ONT
3. Encender el equipo
4. Esperar sincronizacion (luz verde fija)

## Problemas comunes
- **Sin senal**: Verificar entrada HDMI en TV
- **Imagen pixelada**: Revisar cable ethernet
- **No carga canales**: Reiniciar decodificador`,
    category: "TV",
    tags: ["decodificador", "configuracion", "HDMI"],
    createdBy: "Soporte Nivel 2",
    createdAt: "2025-09-10T11:00:00Z",
    updatedAt: "2025-11-28T16:00:00Z",
    views: 89,
    helpful: 21
  },
  {
    id: "4",
    title: "Escalamiento: Problemas de telefonia empresarial",
    content: `## Criterios de escalamiento
- Cliente con SLA Premium
- Lineas troncales afectadas
- Mas de 5 lineas sin servicio

## Proceso
1. Documentar el problema detalladamente
2. Obtener logs del equipo central
3. Crear ticket en sistema NOC con prioridad Alta
4. Notificar al lider de turno
5. Contactar a Ingenieria de Voz

## Tiempos SLA
- Premium: 2 horas
- Estandar: 4 horas
- Basico: 8 horas`,
    category: "Telefonia",
    tags: ["escalamiento", "empresarial", "SLA"],
    createdBy: "Lider TI",
    createdAt: "2025-08-05T08:00:00Z",
    updatedAt: "2025-12-05T10:00:00Z",
    views: 67,
    helpful: 18
  }
]

const CATEGORIES = ["Todos", "Internet", "TV", "Telefonia", "Empresarial", "Procedimientos"]

export function KnowledgeBase() {
  const [articles, setArticles] = useState<KnowledgeArticle[]>(SAMPLE_ARTICLES)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("Todos")
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [newArticle, setNewArticle] = useState({
    title: "",
    content: "",
    category: "Internet",
    tags: ""
  })

  const filteredArticles = useMemo(() => {
    return articles.filter(article => {
      const matchesSearch = 
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      
      const matchesCategory = selectedCategory === "Todos" || article.category === selectedCategory
      
      return matchesSearch && matchesCategory
    })
  }, [articles, searchTerm, selectedCategory])

  const handleCreateArticle = () => {
    if (!newArticle.title || !newArticle.content) return
    
    const article: KnowledgeArticle = {
      id: Date.now().toString(),
      title: newArticle.title,
      content: newArticle.content,
      category: newArticle.category,
      tags: newArticle.tags.split(",").map(t => t.trim()).filter(Boolean),
      createdBy: "Admin TI",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      views: 0,
      helpful: 0
    }
    
    setArticles([article, ...articles])
    setNewArticle({ title: "", content: "", category: "Internet", tags: "" })
    setIsCreating(false)
  }

  const handleDeleteArticle = (id: string) => {
    if (confirm("¿Estas seguro de eliminar este articulo?")) {
      setArticles(articles.filter(a => a.id !== id))
      if (selectedArticle?.id === id) setSelectedArticle(null)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Book className="w-6 h-6" /> Base de Conocimiento
          </h1>
          <p className="text-muted-foreground">
            Gestion del Conocimiento ITIL - Soluciones y procedimientos documentados
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" /> Nuevo Articulo
        </Button>
      </div>

      {/* Estadisticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <FileText className="w-8 h-8 text-blue-500" />
          <div>
            <p className="text-2xl font-bold">{articles.length}</p>
            <p className="text-sm text-muted-foreground">Articulos</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <Eye className="w-8 h-8 text-purple-500" />
          <div>
            <p className="text-2xl font-bold">{articles.reduce((acc, a) => acc + a.views, 0)}</p>
            <p className="text-sm text-muted-foreground">Visualizaciones</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <CheckCircle className="w-8 h-8 text-green-500" />
          <div>
            <p className="text-2xl font-bold">{articles.reduce((acc, a) => acc + a.helpful, 0)}</p>
            <p className="text-sm text-muted-foreground">Utiles</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <Lightbulb className="w-8 h-8 text-amber-500" />
          <div>
            <p className="text-2xl font-bold">{CATEGORIES.length - 1}</p>
            <p className="text-sm text-muted-foreground">Categorias</p>
          </div>
        </Card>
      </div>

      {/* Busqueda y Filtros */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar articulos, tags, soluciones..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(cat => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Modal de creacion */}
      {isCreating && (
        <Card className="p-6 border-2 border-blue-200 dark:border-blue-800">
          <h3 className="text-lg font-semibold mb-4">Crear Nuevo Articulo</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Titulo</label>
              <Input
                value={newArticle.title}
                onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
                placeholder="Ej: Solucion para problema X"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Categoria</label>
              <select
                value={newArticle.category}
                onChange={(e) => setNewArticle({ ...newArticle, category: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg bg-background"
              >
                {CATEGORIES.filter(c => c !== "Todos").map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Contenido (Markdown)</label>
              <Textarea
                value={newArticle.content}
                onChange={(e) => setNewArticle({ ...newArticle, content: e.target.value })}
                placeholder="## Problema&#10;Descripcion...&#10;&#10;## Solucion&#10;Pasos..."
                rows={10}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tags (separados por coma)</label>
              <Input
                value={newArticle.tags}
                onChange={(e) => setNewArticle({ ...newArticle, tags: e.target.value })}
                placeholder="internet, lentitud, router"
              />
            </div>
            <div className="flex gap-3">
              <Button onClick={handleCreateArticle} className="bg-blue-600 hover:bg-blue-700">
                Guardar Articulo
              </Button>
              <Button variant="outline" onClick={() => setIsCreating(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Lista de articulos y detalle */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista */}
        <div className="lg:col-span-1 space-y-3">
          <p className="text-sm text-muted-foreground">
            {filteredArticles.length} articulo(s) encontrado(s)
          </p>
          {filteredArticles.map(article => (
            <Card
              key={article.id}
              onClick={() => setSelectedArticle(article)}
              className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                selectedArticle?.id === article.id ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
                    {article.category}
                  </span>
                  <h4 className="font-medium mt-2 line-clamp-2">{article.title}</h4>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" /> {article.views}
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> {article.helpful}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>
          ))}
        </div>

        {/* Detalle */}
        <div className="lg:col-span-2">
          {selectedArticle ? (
            <Card className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="text-sm px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
                    {selectedArticle.category}
                  </span>
                  <h2 className="text-xl font-bold mt-2">{selectedArticle.title}</h2>
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" /> {selectedArticle.createdBy}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" /> {new Date(selectedArticle.updatedAt).toLocaleDateString('es-PE')}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteArticle(selectedArticle.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="flex gap-2 mb-4">
                {selectedArticle.tags.map(tag => (
                  <span key={tag} className="text-xs px-2 py-1 bg-muted rounded-full flex items-center gap-1">
                    <Tag className="w-3 h-3" /> {tag}
                  </span>
                ))}
              </div>

              <div className="prose dark:prose-invert max-w-none">
                <pre className="whitespace-pre-wrap bg-muted/50 p-4 rounded-lg text-sm">
                  {selectedArticle.content}
                </pre>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t">
                <Button variant="outline" size="sm">
                  <CheckCircle className="w-4 h-4 mr-1" /> Util ({selectedArticle.helpful})
                </Button>
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-1" /> Editar
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-12 text-center">
              <Book className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">Selecciona un articulo para ver su contenido</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
