import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo, Mascot } from '../Brand.jsx'
import { AvatarGlyph, Icons } from '../icons.jsx'
import { Modal, Button, cx } from '../ui.jsx'
import { getDashboard, dashboardUrl } from '../../data/dashboards.js'
import { rand3 } from '../../lib/random.js'

// ---------------------------------------------------------------------------
export function WelcomePanel({ width }) {
  const navigate = useNavigate()
  const compact = width < 900
  return (
    <div className="h-full p-[8px]">
      <div
        className="relative flex h-full overflow-hidden rounded-[12px]"
        style={{ background: 'linear-gradient(112deg, #3473bf 0%, #5266c4 22%, #6c5dc8 40%, #8752c5 57%, #b25096 72%, #e0544f 86%, #f7552d 100%)' }}
      >
        <div className={cx('relative z-10 flex min-w-0 flex-1 flex-col justify-center', compact ? 'px-6 py-5' : 'pr-6 pl-[48px]')}>
          <div className="flex items-center gap-[18px]">
            <Logo size={compact ? 40 : 60} />
            <h1 className={cx('leading-tight font-bold tracking-[-0.01em] text-white', compact ? 'text-[26px]' : 'text-[40px]')}>Welcome to Grafana Play</h1>
          </div>
          <p className="mt-[16px] text-[15px] leading-[26px] text-white">Play is a public sandbox for testing and learning Grafana that runs on Grafana Cloud.</p>
          <p className="mt-[18px] max-w-[706px] text-[15px] leading-[26px] text-white">
            Find interactive demos, explore how Grafana works, and see what you can build, without logging in or signing up for an account.
          </p>
          <div className={cx('flex flex-wrap gap-[16px]', compact ? 'mt-5' : 'mt-[40px]')}>
            <button
              type="button"
              onClick={() => navigate('/section/dashboards/library-panels')}
              className="h-[50px] rounded-full bg-[#ffb302] px-[32px] text-[14.5px] font-bold text-[#1d1a10] shadow-[0_2px_8px_rgba(0,0,0,0.18)] transition-transform hover:-translate-y-px hover:bg-[#ffbf26]"
            >
              Explore Interactive Guides →
            </button>
            <a
              href="https://grafana.com/events/observabilitycon/"
              target="_blank"
              rel="noreferrer"
              className="flex h-[50px] items-center rounded-full bg-[#ffb302] px-[32px] text-[14.5px] font-bold text-[#1d1a10] shadow-[0_2px_8px_rgba(0,0,0,0.18)] transition-transform hover:-translate-y-px hover:bg-[#ffbf26]"
            >
              Watch ObservabilityCON 2026 On-demand Sessions →
            </a>
          </div>
        </div>
        {!compact && (
          <div className="flex shrink-0 items-center pr-[110px]">
            <Mascot width={190} />
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
const LINKS = [
  ['Grafana Cloud', 'https://grafana.com/products/cloud/'],
  ['Community Resources', 'https://grafana.com/community/'],
  ['Learning Journeys', 'https://grafana.com/docs/learning-journeys/'],
  ['Webinars and Videos', 'https://grafana.com/videos/'],
  ['Support Forum', 'https://community.grafana.com/'],
  ['Upcoming Grafana Events', 'https://grafana.com/events/'],
]

export function LinkTabsPanel() {
  return (
    <div className="flex h-full flex-col px-[8px]">
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-wrap items-center justify-center">
          {LINKS.map(([label, href], i) => (
            <div key={label} className="flex items-center">
              {i > 0 && <span className="h-[38px] w-px bg-[#5f6163]" aria-hidden="true" />}
              <a href={href} target="_blank" rel="noreferrer" className="px-[20px] text-[14px] font-bold whitespace-nowrap text-white transition-colors hover:text-[#ffb302]">
                {label}
              </a>
            </div>
          ))}
        </div>
      </div>
      <div className="mx-[0px] mb-[26px] h-[3px] bg-[#e78d4e]" />
    </div>
  )
}

// ---------------------------------------------------------------------------
function CardShell({ icon, title, children }) {
  return (
    <div className="scrollbar-thin h-full overflow-y-auto pr-[10px] pl-[8px]">
      <div className="overflow-hidden rounded-[4px]">
        <div className="bg-[#0e162a] px-[18px] py-[12px]">
          <h2 className="text-[16px] leading-[23px] font-bold text-white">
            <span className="mr-1">{icon}</span>
            {title}
          </h2>
        </div>
        <div className="bg-[#1f2a39] px-[18px] py-[20px]">{children}</div>
      </div>
    </div>
  )
}

export function FeaturedContributorPanel() {
  return (
    <CardShell icon="🌟" title="Featured Grafana Contributor">
      <div className="flex items-start gap-[16px]">
        <div
          className="flex h-[80px] w-[80px] shrink-0 items-center justify-center rounded-full border-2 border-[#3a4a63] text-[26px] font-bold text-white"
          style={{ background: 'radial-gradient(circle at 35% 30%, #6c7fa3, #2b3650 70%)' }}
          aria-label="Contributor avatar"
        >
          CD
        </div>
        <div className="min-w-0 pt-[2px]">
          <div className="text-[15px] leading-[24px] font-bold text-white">Christos Diamantis</div>
          <div className="mt-[3px] text-[14px] leading-[20px] text-[#9eabbb]">Observability Solutions Architect at ADAPTERA</div>
        </div>
      </div>
      <p className="mt-[22px] text-[14px] leading-[22px] text-white">
        <a href="https://community.grafana.com/" target="_blank" rel="noreferrer" className="text-[#5ab8ee] underline">
          Christos
        </a>{' '}
        is an Observability Architect at Adaptera and an active contributor to the Grafana community.
      </p>
      <p className="mt-[14px] text-[14px] leading-[22px] text-white">
        Every month we spotlight a community member who helps others get more out of Grafana. Know someone who deserves the spotlight? Nominate them in the{' '}
        <a href="https://community.grafana.com/" target="_blank" rel="noreferrer" className="text-[#5ab8ee] underline">
          community forums
        </a>
        .
      </p>
    </CardShell>
  )
}

// ---------------------------------------------------------------------------
function QuestThumbnail() {
  return (
    <div className="relative h-[170px] w-full overflow-hidden rounded-[3px] border border-[#2a2f36] bg-[#040608]">
      <div className="absolute top-[6px] right-[26%] left-[26%] flex h-[5px] gap-1">
        <span className="w-8 rounded-sm bg-[#2b3038]" />
        <span className="flex-1" />
        <span className="w-6 rounded-sm bg-[#2b3038]" />
        <span className="w-6 rounded-sm bg-[#2b3038]" />
      </div>
      <div className="absolute top-[16px] right-[26%] left-[26%] h-[8px] rounded-sm bg-[#14181d]" />
      <div className="absolute top-[30px] right-[25%] bottom-[14px] left-[25%] rounded-[3px] border-2 border-[#3fbf5a] bg-[#0a0f0b] p-[6px]">
        <div className="flex justify-center gap-1 text-[9px]">
          <span>🕹️</span>
          <span>👾</span>
          <span>⚪</span>
        </div>
        <div className="mt-[2px] text-center text-[6px] font-bold text-[#3fbf5a]">Responsibility can wait</div>
        <div className="mx-auto mt-[4px] h-[22px] w-[88%] rounded-[2px] border border-[#cfd3d8] bg-[#0d1210]" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="mx-auto mt-[4px] flex h-[11px] w-[88%] items-center gap-1 rounded-[2px] border border-[#2a3a2c] px-1">
            <span className="h-[5px] w-[5px] rounded-[1px] bg-[#3fbf5a]" />
            <span className="h-[3px] w-1/2 rounded bg-[#5b6b5d]" />
          </div>
        ))}
        <div className="mt-[5px] ml-[6%] flex gap-1">
          <span className="h-[6px] w-[14px] rounded-sm border border-[#3fbf5a]" />
          <span className="h-[6px] w-[18px] rounded-sm border border-[#3fbf5a]" />
        </div>
      </div>
      <div className="absolute right-[25%] bottom-[3px] left-[25%] h-[7px] rounded-sm border border-[#2a3a2c]" />
    </div>
  )
}

const QUEST = {
  start: {
    text: 'You wake up in a dark observability lab. Three doors glow in front of you. Which one do you open?',
    choices: [
      ['💰 The vault door that hums with transactions', 'business'],
      ['🛠️ The rattling server-room door', 'infra'],
      ['🌐 The door covered in browser tabs', 'frontend'],
    ],
  },
  business: {
    text: 'Gold coins stream across a giant screen. A banker asks: do you care about the big picture, or the details of each transfer?',
    choices: [
      ['📈 The big picture', 'end:banking-exec'],
      ['🔍 Every single transfer', 'end:banking-transfers'],
      ['🕵️ Something smells fishy…', 'end:banking-fraud'],
    ],
  },
  infra: {
    text: 'Fans roar. Racks blink. A pod restarts somewhere in the dark. What do you check first?',
    choices: [
      ['☸️ The cluster', 'end:k8s-cluster'],
      ['🗄️ The databases', 'end:mysql-overview'],
      ['⚡ Hit it with load', 'end:k6-results'],
    ],
  },
  frontend: {
    text: 'Pixels shimmer. A user somewhere waits for a page to load. What do you investigate?',
    choices: [
      ['⏱️ Page speed', 'end:fe-web-vitals'],
      ['🐞 Errors in the console', 'end:fe-js-errors'],
      ['🌍 Is it up everywhere?', 'end:sm-summary'],
    ],
  },
}

function QuestModal({ onClose }) {
  const [node, setNode] = useState('start')
  const navigate = useNavigate()
  const endUid = node.startsWith('end:') ? node.slice(4) : null
  const dash = endUid ? getDashboard(endUid) : null
  return (
    <Modal title="🗺️ Dashboard Quest" onClose={onClose} width={560}>
      {dash ? (
        <div className="space-y-4">
          <p className="text-[14px] leading-relaxed text-text">
            Quest complete! The dashboard you were looking for is <strong className="text-strong-text">{dash.title}</strong>.
          </p>
          <div className="flex gap-2">
            <Button variant="primary" onClick={() => (onClose(), navigate(dashboardUrl(dash)))}>
              Open dashboard
            </Button>
            <Button onClick={() => setNode('start')}>Play again</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-[14px] leading-relaxed text-text">{QUEST[node].text}</p>
          <div className="flex flex-col gap-2">
            {QUEST[node].choices.map(([label, next]) => (
              <button key={label} type="button" onClick={() => setNode(next)} className="rounded-md border border-[#2d6b3a] bg-[#0b130d] px-3 py-2.5 text-left text-[14px] text-[#9fe0ad] transition-colors hover:bg-[#13221a]">
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  )
}

export function VizOfMonthPanel({ width }) {
  const [quest, setQuest] = useState(false)
  const narrow = width < 520
  return (
    <CardShell icon="🏆" title="Visualization of the Month">
      <div className={cx('flex gap-[22px]', narrow && 'flex-col')}>
        <button type="button" onClick={() => setQuest(true)} className="block w-full max-w-[300px] shrink-0 self-start transition-opacity hover:opacity-90" aria-label="Play Dashboard Quest">
          <QuestThumbnail />
        </button>
        <div className="min-w-0">
          <button type="button" onClick={() => setQuest(true)} className="text-left text-[20px] leading-[24px] font-medium text-[#5ab8ee] underline hover:text-[#7cc8f5]">
            Dashboard Quest: A Grafana Dashboard Adventure Game
          </button>
          <p className="mt-[16px] text-[14px] leading-[22px] text-white">A choose-your-own-adventure game for finding Grafana dashboards.</p>
          <p className="mt-[12px] text-[14px] leading-[22px] text-[#c9d1dc]">Answer a few questions and the quest will lead you to the dashboard that fits what you want to explore.</p>
          <button type="button" onClick={() => setQuest(true)} className="mt-[14px] inline-flex h-8 items-center gap-2 rounded-md bg-[#3fbf5a] px-3 text-[14px] font-medium text-[#04210c] hover:bg-[#55d06f]">
            ▶ Start the quest
          </button>
        </div>
      </div>
      {quest && <QuestModal onClose={() => setQuest(false)} />}
    </CardShell>
  )
}

// ---------------------------------------------------------------------------
const CONTRIBUTORS = ['lazerg', 'jackeddisciple', 'dhananjay6561', 'jabercrombia', 'obs-otter', 'panelwright', 'query-quokka', 'tracefinch', 'dash-dynamo', 'metricmole', 'lokilark', 'alert-albatross']
const BASE_PRS = [18, 12, 10, 8, 7, 6, 6, 5, 4, 4, 3, 3]

export function ContributorsPanel({ width }) {
  const [userSort, setSort] = useState(null)
  const sort = userSort || { key: 'prs', dir: 'desc' }
  const rows = useMemo(() => {
    const r = CONTRIBUTORS.map((name, i) => ({ name, prs: BASE_PRS[i] + (i > 3 ? Math.floor(rand3(9, i, 3) * 2) : 0) }))
    r.sort((a, b) => {
      const d = sort.key === 'name' ? a.name.localeCompare(b.name) : a.prs - b.prs
      return sort.dir === 'asc' ? d : -d
    })
    return r
  }, [sort.key, sort.dir])
  const max = Math.max(...rows.map((r) => r.prs))
  const toggle = (key) => setSort((s) => {
    const cur = s || { key: 'prs', dir: 'desc' }
    return { key, dir: cur.key === key && cur.dir === 'desc' ? 'asc' : 'desc' }
  })
  const avatarCol = 50
  const nameCol = Math.max(100, Math.round((width - avatarCol) * 0.4))
  return (
    <div className="scrollbar-thin h-full overflow-y-auto">
      <table className="w-full table-fixed border-collapse text-[14px]">
        <colgroup>
          <col style={{ width: avatarCol }} />
          <col style={{ width: nameCol }} />
          <col />
        </colgroup>
        <thead className="sticky top-0 z-10 bg-[#181b1f]">
          <tr className="h-[34px] text-left">
            <th className="border-r border-b border-weak" />
            <th className="border-r border-b border-weak px-[6px] font-medium text-strong-text">
              <button type="button" onClick={() => toggle('name')} className="inline-flex items-center gap-1 hover:text-white">
                Contributor {userSort && sort.key === 'name' && (sort.dir === 'desc' ? <Icons.chevronDown size={14} /> : <Icons.chevronUp size={14} />)}
              </button>
            </th>
            <th className="border-b border-weak px-[8px] font-medium text-strong-text">
              <button type="button" onClick={() => toggle('prs')} className="inline-flex items-center gap-1 hover:text-white">
                Merged PRs {userSort && sort.key === 'prs' && (sort.dir === 'desc' ? <Icons.chevronDown size={14} /> : <Icons.chevronUp size={14} />)}
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const frac = r.prs / max
            return (
              <tr key={r.name} className="group h-[42px] border-b border-weak hover:bg-hover/30">
                <td className="border-r border-weak text-center">
                  <span className="inline-flex align-middle">
                    <AvatarGlyph size={20} />
                  </span>
                </td>
                <td className="truncate border-r border-weak px-[6px]">
                  <a href={`https://github.com/${r.name}`} target="_blank" rel="noreferrer" className="text-[#769ece] hover:underline">
                    {r.name}
                  </a>
                </td>
                <td className="px-[8px]">
                  <div className="relative h-[29px] w-full overflow-hidden rounded-[3px] bg-[#212329]" title={`${r.prs} merged PRs`}>
                    <div
                      className="absolute top-0 bottom-0 left-0 rounded-[3px]"
                      style={{
                        width: `${frac * 100}%`,
                        backgroundImage: 'linear-gradient(90deg, #03bc4e 0%, #05b85a 30%, #10a583 46%, #2675f7 64%, #2675f7 100%)',
                        backgroundSize: `${100 / frac}% 100%`,
                      }}
                    />
                    <span className="absolute top-0 right-2 bottom-0 flex items-center text-[13px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">{r.prs}</span>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export { Link }
