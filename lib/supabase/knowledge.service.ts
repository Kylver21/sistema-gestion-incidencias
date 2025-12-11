import { supabase } from './client'

// Tipo para artículos de conocimiento
export type KnowledgeArticle = {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  created_by: string
  created_by_id?: string
  created_at: string
  updated_at: string
  views: number
  helpful: number
  is_published?: boolean
}

// Tipo para crear artículo
export type CreateKnowledgeArticle = {
  title: string
  content: string
  category: string
  tags: string[]
  created_by: string
  created_by_id?: string
}

// Tipo para actualizar artículo
export type UpdateKnowledgeArticle = Partial<CreateKnowledgeArticle> & {
  views?: number
  helpful?: number
}

/**
 * Obtener todos los artículos de la base de conocimiento
 */
export async function getKnowledgeArticles(): Promise<KnowledgeArticle[]> {
  const { data, error } = await supabase
    .from('knowledge_articles')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching knowledge articles:', error)
    return []
  }

  return data || []
}

/**
 * Obtener artículos por categoría
 */
export async function getArticlesByCategory(category: string): Promise<KnowledgeArticle[]> {
  const { data, error } = await supabase
    .from('knowledge_articles')
    .select('*')
    .eq('category', category)
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching articles by category:', error)
    return []
  }

  return data || []
}

/**
 * Buscar artículos por término
 */
export async function searchArticles(searchTerm: string): Promise<KnowledgeArticle[]> {
  const { data, error } = await supabase
    .from('knowledge_articles')
    .select('*')
    .eq('is_published', true)
    .or(`title.ilike.%${searchTerm}%,content.ilike.%${searchTerm}%`)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error searching articles:', error)
    return []
  }

  return data || []
}

/**
 * Obtener un artículo por ID
 */
export async function getArticleById(id: string): Promise<KnowledgeArticle | null> {
  const { data, error } = await supabase
    .from('knowledge_articles')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching article:', error)
    return null
  }

  return data
}

/**
 * Crear un nuevo artículo
 */
export async function createKnowledgeArticle(article: CreateKnowledgeArticle): Promise<KnowledgeArticle | null> {
  const { data, error } = await supabase
    .from('knowledge_articles')
    .insert([{
      title: article.title,
      content: article.content,
      category: article.category,
      tags: article.tags,
      created_by: article.created_by,
      created_by_id: article.created_by_id,
      views: 0,
      helpful: 0,
      is_published: true
    }])
    .select()
    .single()

  if (error) {
    console.error('Error creating article:', error)
    throw error
  }

  return data
}

/**
 * Actualizar un artículo existente
 */
export async function updateKnowledgeArticle(id: string, updates: UpdateKnowledgeArticle): Promise<KnowledgeArticle | null> {
  const { data, error } = await supabase
    .from('knowledge_articles')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating article:', error)
    throw error
  }

  return data
}

/**
 * Eliminar un artículo
 */
export async function deleteKnowledgeArticle(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('knowledge_articles')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting article:', error)
    return false
  }

  return true
}

/**
 * Incrementar vistas de un artículo
 */
export async function incrementArticleViews(id: string): Promise<void> {
  const { error } = await supabase.rpc('increment_article_views', { article_id: id })
  
  // Si la función RPC no existe, hacerlo manualmente
  if (error) {
    const article = await getArticleById(id)
    if (article) {
      await supabase
        .from('knowledge_articles')
        .update({ views: (article.views || 0) + 1 })
        .eq('id', id)
    }
  }
}

/**
 * Incrementar contador de útil
 */
export async function incrementArticleHelpful(id: string): Promise<number> {
  const article = await getArticleById(id)
  if (!article) return 0
  
  const newHelpful = (article.helpful || 0) + 1
  
  await supabase
    .from('knowledge_articles')
    .update({ helpful: newHelpful })
    .eq('id', id)
  
  return newHelpful
}

/**
 * Suscripción en tiempo real a cambios en artículos
 */
export function subscribeToKnowledgeArticles(callback: (articles: KnowledgeArticle[]) => void) {
  const subscription = supabase
    .channel('knowledge_articles_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'knowledge_articles'
      },
      async () => {
        // Recargar artículos cuando hay cambios
        const articles = await getKnowledgeArticles()
        callback(articles)
      }
    )
    .subscribe()

  return () => {
    subscription.unsubscribe()
  }
}
