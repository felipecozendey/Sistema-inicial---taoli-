import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/layout/sidebar'
import { BottomNav } from '@/components/layout/bottom-nav'
import { FocusRadarToggle } from '@/components/focus-radar/focus-radar-toggle'
import { TourManager } from '@/components/tours/TourManager'

export default function Layout() {
  return (
    /* Fase D2: wash sutil no fundo do app (gradiente radial no matiz do
       tema) — dá o que "atrás" para o vidro da nav e dos overlays. A
       camada ::before é fixed, então não cria scroll duplo. */
    <div className="min-h-dvh app-wash">
      <Sidebar />
      <div className="md:pl-64 print:pl-0">
        <main className="p-4 md:p-8 pb-20 md:pb-8 print:p-0">
          <Outlet />
        </main>
      </div>
      <BottomNav />
      <FocusRadarToggle />
      {/* Motor de tutoriais do app do usuário */}
      <TourManager context="user" />
    </div>
  )
}
