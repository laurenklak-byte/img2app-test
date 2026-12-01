import { Outlet, useSearchParams } from 'react-router-dom'
import TopBar from './TopBar.jsx'
import MegaMenu from './MegaMenu.jsx'
import { Toasts, SearchPalette, ChatDrawer, ShortcutsModal } from './Overlays.jsx'
import { useAppState } from '../../state/AppState.jsx'

export default function AppLayout() {
  const { menuOpen, menuDocked } = useAppState()
  const [params] = useSearchParams()
  const kiosk = params.has('kiosk')
  return (
    <div className="flex h-full flex-col bg-canvas">
      {!kiosk && <TopBar />}
      <div className="flex min-h-0 flex-1">
        {!kiosk && menuOpen && menuDocked && <MegaMenu />}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Outlet />
        </main>
      </div>
      {!kiosk && menuOpen && !menuDocked && <MegaMenu overlay />}
      <Toasts />
      <SearchPalette />
      <ChatDrawer />
      <ShortcutsModal />
    </div>
  )
}

/** Rounded, bordered page surface that sits next to the mega menu. */
export function PageSurface({ children, className = '', scroll = true }) {
  return (
    <div className={`flex min-h-0 flex-1 flex-col rounded-tl-[8px] border-t border-l border-weak bg-page ${scroll ? 'scrollbar-thin overflow-auto' : 'overflow-hidden'} ${className}`}>
      {children}
    </div>
  )
}
