import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { useAppState } from '../../state/AppState.jsx'
import { DASHBOARDS, getFolder, dashboardUrl, getDashboard } from '../../data/dashboards.js'
import { NAV } from '../../data/nav.js'
import { Icons } from '../icons.jsx'
import { Modal, cx } from '../ui.jsx'

// ---------------------------------------------------------------------------
export function Toasts() {
  const { toasts, dismissToast } = useAppState()
  return createPortal(
    <div className="pointer-events-none fixed top-14 left-1/2 z-[1100] flex w-[420px] max-w-[calc(100vw-32px)] -translate-x-1/2 flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cx(
            'animate-toast pointer-events-auto flex items-start gap-3 rounded-md border px-3 py-2.5 shadow-[0_8px_24px_rgba(1,4,9,0.7)]',
            t.kind === 'error' ? 'border-[#e73f54]/50 bg-[#3b1219]' : t.kind === 'info' ? 'border-[#3d71d9]/50 bg-[#14213d]' : 'border-[#1b855e]/60 bg-[#0f2a20]',
          )}
        >
          <span className={cx('mt-0.5', t.kind === 'error' ? 'text-[#ff7389]' : t.kind === 'info' ? 'text-[#8ab8ff]' : 'text-[#6ccf8e]')}>
            {t.kind === 'error' ? <Icons.alertCircle size={18} /> : t.kind === 'info' ? <Icons.info size={18} /> : <Icons.check size={18} />}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-medium text-strong-text">{t.message}</div>
            {t.detail && <div className="mt-0.5 text-[13px] text-text">{t.detail}</div>}
          </div>
          <button type="button" aria-label="Dismiss" onClick={() => dismissToast(t.id)} className="text-muted hover:text-text">
            <Icons.times size={16} />
          </button>
        </div>
      ))}
    </div>,
    document.body,
  )
}

// ---------------------------------------------------------------------------
function flattenNav() {
  const out = []
  for (const n of NAV) {
    if (n.dynamic) continue
    out.push({ kind: 'page', title: n.text, url: n.url, location: 'Page', icon: n.icon })
    for (const c of n.children || []) out.push({ kind: 'page', title: c.text, url: c.url, location: n.text, icon: n.icon })
  }
  return out
}

export function SearchPalette() {
  const { paletteOpen, setPaletteOpen, recent } = useAppState()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const navigate = useNavigate()
  const listRef = useRef(null)

  useEffect(() => {
    const h = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [setPaletteOpen])

  const items = useMemo(() => {
    const dashes = DASHBOARDS.map((d) => ({ kind: 'dashboard', title: d.title, url: dashboardUrl(d), location: getFolder(d.folderUid)?.title ?? 'Dashboards', icon: 'dashboard', uid: d.uid }))
    const pages = flattenNav()
    const needle = q.trim().toLowerCase()
    if (!needle) {
      const rec = recent.map((uid) => getDashboard(uid)).filter(Boolean).map((d) => dashes.find((x) => x.uid === d.uid))
      return [
        { section: 'Recent dashboards', items: rec.slice(0, 5) },
        { section: 'Pages', items: pages.slice(0, 8) },
      ]
    }
    const match = (i) => i.title.toLowerCase().includes(needle) || i.location.toLowerCase().includes(needle)
    return [
      { section: 'Dashboards', items: dashes.filter(match).slice(0, 8) },
      { section: 'Pages', items: pages.filter(match).slice(0, 6) },
    ]
  }, [q, recent])

  const flat = items.flatMap((s) => s.items)

  useEffect(() => setSel(0), [q])

  if (!paletteOpen) return null
  const close = () => {
    setPaletteOpen(false)
    setQ('')
  }
  const go = (item) => {
    if (!item) return
    navigate(item.url)
    close()
  }

  let idx = -1
  return createPortal(
    <div className="fixed inset-0 z-[950] flex justify-center bg-black/60 pt-[12vh]" onMouseDown={close}>
      <div
        role="dialog"
        aria-label="Search"
        className="animate-fade-in flex max-h-[70vh] w-[640px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-lg border border-weak bg-elevated shadow-[0_16px_48px_rgba(1,4,9,0.85)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-weak px-4 py-3">
          <Icons.search size={18} className="text-muted" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') close()
              else if (e.key === 'ArrowDown') {
                e.preventDefault()
                setSel((s) => Math.min(flat.length - 1, s + 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setSel((s) => Math.max(0, s - 1))
              } else if (e.key === 'Enter') go(flat[sel])
            }}
            placeholder="Search or jump to..."
            className="flex-1 bg-transparent text-[15px] text-strong-text outline-none placeholder:text-disabled"
          />
          <kbd className="rounded border border-medium px-1.5 py-0.5 text-[11px] text-muted">esc</kbd>
        </div>
        <div ref={listRef} className="scrollbar-thin overflow-auto py-2">
          {flat.length === 0 && <div className="px-4 py-8 text-center text-[14px] text-muted">No results found</div>}
          {items.map(
            (s) =>
              s.items.length > 0 && (
                <div key={s.section} className="mb-1">
                  <div className="px-4 pt-2 pb-1 text-[12px] font-medium tracking-wide text-muted uppercase">{s.section}</div>
                  {s.items.map((it) => {
                    idx++
                    const my = idx
                    const C = Icons[it.icon] || Icons.dashboard
                    return (
                      <button
                        key={it.url + it.title}
                        type="button"
                        onMouseEnter={() => setSel(my)}
                        onClick={() => go(it)}
                        className={cx('flex w-full items-center gap-3 px-4 py-2 text-left', sel === my ? 'bg-hover' : '')}
                      >
                        <C size={16} className="text-muted" />
                        <span className="flex-1 truncate text-[14px] text-text">{it.title}</span>
                        <span className="truncate text-[12px] text-muted">{it.location}</span>
                      </button>
                    )
                  })}
                </div>
              ),
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

// ---------------------------------------------------------------------------
const SUGGESTIONS = ['Summarize the Banking Executive Overview', 'Which dashboards show Kubernetes data?', 'How do I change the time range?']

function answerFor(question) {
  const q = question.toLowerCase()
  if (q.includes('time range') || q.includes('time picker')) {
    return 'Open the time picker in the dashboard toolbar (the clock button). Pick a quick range such as "Last 24 hours", or type expressions like now-2d / now in the From and To fields and press "Apply time range". You can also drag across any time series panel to zoom in.'
  }
  if (q.includes('bank') || q.includes('executive') || q.includes('summar')) {
    return 'The Banking Executive Overview tracks money moved, transfer success rate, loans disbursed, approval rate, fraud detections and customer activity (logins, chats, tickets). Every stat follows the dashboard time range, so switching from 6h to 24h scales the totals.'
  }
  const hits = DASHBOARDS.filter((d) => q.split(/\W+/).some((w) => w.length > 2 && (d.title.toLowerCase().includes(w) || d.tags.some((t) => t.includes(w)))))
  if (hits.length) return `I found ${hits.length} matching dashboard${hits.length > 1 ? 's' : ''}: ${hits.map((d) => d.title).join(', ')}.`
  return "I can help you find dashboards, explain panels or suggest queries. Try asking about a dashboard by name, or about a topic such as 'kubernetes' or 'latency'."
}

export function ChatDrawer() {
  const { chatOpen, setChatOpen } = useAppState()
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Hi! I can help you explore the dashboards in this sandbox. What would you like to know?' }])
  const [input, setInput] = useState('')
  const endRef = useRef(null)
  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages])
  if (!chatOpen) return null
  const send = (text) => {
    const t = text.trim()
    if (!t) return
    setMessages((m) => [...m, { role: 'user', text: t }, { role: 'assistant', text: answerFor(t) }])
    setInput('')
  }
  return createPortal(
    <aside className="animate-fade-in fixed top-[45px] right-0 bottom-0 z-[600] flex w-[380px] max-w-full flex-col border-l border-weak bg-elevated shadow-[-8px_0_32px_rgba(1,4,9,0.6)]" aria-label="Assistant chat">
      <div className="flex items-center justify-between border-b border-weak px-4 py-3">
        <div className="flex items-center gap-2 text-[14px] font-medium text-strong-text">
          <Icons.chatSparkle size={18} /> Assistant
        </div>
        <button type="button" aria-label="Close chat" onClick={() => setChatOpen(false)} className="text-muted hover:text-text">
          <Icons.times size={18} />
        </button>
      </div>
      <div className="scrollbar-thin flex-1 space-y-3 overflow-auto p-4">
        {messages.map((m, i) => (
          <div key={i} className={cx('max-w-[88%] rounded-lg px-3 py-2 text-[14px] leading-relaxed', m.role === 'user' ? 'ml-auto bg-[#1f3a6e] text-strong-text' : 'bg-panel text-text')}>
            {m.text}
          </div>
        ))}
        {messages.length === 1 && (
          <div className="flex flex-col gap-2 pt-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => send(s)} className="rounded-md border border-medium px-3 py-2 text-left text-[13px] text-text hover:bg-hover">
                {s}
              </button>
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>
      <form
        className="flex items-center gap-2 border-t border-weak p-3"
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about your dashboards"
          className="h-9 flex-1 rounded-md border border-medium bg-panel px-3 text-[14px] text-text outline-none placeholder:text-disabled focus:border-[#b6632a]"
        />
        <button type="submit" aria-label="Send" className="flex h-9 w-9 items-center justify-center rounded-md bg-[#ccd1d8] text-[#111217] hover:bg-white">
          <Icons.send size={16} />
        </button>
      </form>
    </aside>,
    document.body,
  )
}

// ---------------------------------------------------------------------------
const SHORTCUTS = [
  ['Global', [['⌘/Ctrl + k', 'Open search'], ['?', 'Show all keyboard shortcuts'], ['Esc', 'Exit panel view / kiosk mode, close dialogs']]],
  ['Dashboard', [['t ←', 'Shift time range back'], ['t →', 'Shift time range forward'], ['t z', 'Zoom out time range'], ['d r', 'Refresh all panels'], ['d k', 'Toggle kiosk mode'], ['d s', 'Star / unstar dashboard']]],
  ['Panels', [['v', 'Toggle panel view (hovered panel)'], ['i', 'Inspect hovered panel'], ['Drag on graph', 'Zoom into a time range']]],
]

export function ShortcutsModal() {
  const { shortcutsOpen, setShortcutsOpen } = useAppState()
  useEffect(() => {
    const h = (e) => {
      if (e.key === '?' && !/input|textarea/i.test(e.target.tagName)) setShortcutsOpen(true)
    }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [setShortcutsOpen])
  if (!shortcutsOpen) return null
  return (
    <Modal title="Keyboard shortcuts" onClose={() => setShortcutsOpen(false)} width={560}>
      <div className="space-y-5">
        {SHORTCUTS.map(([group, rows]) => (
          <section key={group}>
            <h3 className="mb-2 text-[14px] font-medium text-strong-text">{group}</h3>
            <table className="w-full text-[14px]">
              <tbody>
                {rows.map(([k, d]) => (
                  <tr key={k} className="border-b border-weak last:border-0">
                    <td className="w-40 py-1.5">
                      <kbd className="rounded border border-medium bg-panel px-1.5 py-0.5 font-mono text-[12px] text-text">{k}</kbd>
                    </td>
                    <td className="py-1.5 text-text">{d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </Modal>
  )
}
