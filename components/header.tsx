export function Header() {
  return (
    <header className="bg-primary text-primary-foreground border-b border-border px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-accent rounded flex items-center justify-center font-bold">R</div>
        <h1 className="text-xl font-bold">RedNova IMS</h1>
      </div>
      <div className="text-sm text-primary-foreground/80">Sistema de Gestión de Incidencias</div>
    </header>
  )
}
