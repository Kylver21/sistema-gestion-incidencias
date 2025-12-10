# Guía de Migración de Base de Datos

## Error: "Could not find the 'client_code' column"

Este error ocurre porque la tabla `incidents` en Supabase no tiene las columnas necesarias para manejar información de clientes.

## Solución: Ejecutar la migración

### Opción 1: Desde el Dashboard de Supabase (Recomendado)

1. Ve a tu proyecto en [Supabase Dashboard](https://app.supabase.com)
2. Navega a **SQL Editor** en el menú lateral
3. Haz clic en **New Query**
4. Copia y pega el contenido del archivo `supabase/migration-add-client-fields.sql`
5. Haz clic en **Run** para ejecutar la migración

### Opción 2: Usando Supabase CLI

```bash
# Asegúrate de tener Supabase CLI instalado
supabase db push
```

### Opción 3: Copiar el SQL directamente

Copia este SQL y ejecútalo en el SQL Editor de Supabase:

```sql
-- Agregar columnas faltantes a la tabla incidents
ALTER TABLE public.incidents 
ADD COLUMN IF NOT EXISTS ticket_number TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS urgency TEXT,
ADD COLUMN IF NOT EXISTS client_type TEXT,
ADD COLUMN IF NOT EXISTS client_code TEXT,
ADD COLUMN IF NOT EXISTS service_address TEXT;

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_incidents_client_code ON public.incidents(client_code);
CREATE INDEX IF NOT EXISTS idx_incidents_ticket_number ON public.incidents(ticket_number);
```

## Verificación

Después de ejecutar la migración, intenta enviar el formulario nuevamente. El error debería desaparecer.

## Columnas agregadas:

- `ticket_number`: Número único de ticket
- `urgency`: Nivel de urgencia  
- `client_type`: Tipo de cliente (residential, business, enterprise)
- `client_code`: Código del cliente (ej: RN-202412345678)
- `service_address`: Dirección del servicio
