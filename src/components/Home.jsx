import React, { useState } from 'react'
import { Info, ExternalLink, Clock, Trophy, Star, ArrowRight } from 'lucide-react'
import { ShareViewing, RightRail } from './Layout.jsx'

const TABS = ['Grafana Cloud', 'Community Resources', 'Learning Journeys', 'Webinars and Videos', 'Support Forum', 'Upcoming Grafana Events']
const TAB_TEXT = {
  'Grafana Cloud': 'Grafana Cloud is a fully managed observability stack — metrics, logs, traces and dashboards — hosted for you.',
  'Community Resources': 'Browse community dashboards, plugins and answers from thousands of Grafana users.',
  'Learning Journeys': 'Step-by-step guided paths that take you from first dashboard to production observability.',
  'Webinars and Videos': 'On-demand sessions, product walkthroughs and conference talks.',
  'Support Forum': 'Ask questions and share what you have learned in the community forum.',
  'Upcoming Grafana Events': 'Meetups, workshops and conferences coming up near you and online.',
}
const CONTRIBUTORS = [
  ['lazerg', 100], ['jackeddisciple', 68], ['dhananjay6561', 56], ['jabercrombia', 41], ['mkarlsen', 33], ['ivanahuckova', 27], ['svennergr', 22], ['tonypowa', 15],
]

function Hero() {
  return (
    <div className="rounded-xl overflow-hidden relative min-h-[316px] border border-line" style={{ background: 'linear-gradient(100deg,#2f6fd6 0%,#7a4fcf 50%,#e8523a 100%)' }}>
      <div className="p-6 pl-12 relative z-10 max-w-[900px]">
        <div className="flex items-center gap-4 mb-5">
          <svg width="56" height="56" viewBox="0 0 32 32"><path d="M16 3l2.6 3.2 4-.9 1.4 3.9 4 1.3-.7 4.1 2.7 3.1-2.7 3.2.7 4.1-4 1.2-1.4 3.9-4-.9L16 29l-2.6-3.2-4 .9-1.4-3.9-4-1.2.7-4.1L2 13.5l2.7-3.1-.7-4.1 4-1.3 1.4-3.9 4 .9z" fill="#f58a2a" /><circle cx="16" cy="16" r="5.2" fill="#3b4fc9" /><circle cx="16" cy="16" r="3" fill="none" stroke="#f9a825" strokeWidth="2" /></svg>
          <h1 className="text-[40px] font-bold text-white leading-none">Welcome to Grafana Play</h1>
        </div>
        <p className="text-[16px] text-white mb-5">Play is a public sandbox for testing and learning Grafana that runs on Grafana Cloud.</p>
        <p className="text-[16px] text-white mb-6 max-w-[710px]">Find interactive demos, explore how Grafana works, and see what you can build, without logging in or signing up for an account.</p>
        <div className="flex flex-wrap gap-4">
          <a href="#/dashboards" className="h-[52px] px-7 rounded-full bg-[#ffb000] hover:bg-[#ffc233] text-[#1a1a1a] font-semibold text-[15px] inline-flex items-center gap-2 shadow-lg">Explore Interactive Guides <ArrowRight size={14} /></a>
          <a href="#/dashboards" className="h-[52px] px-7 rounded-full bg-[#ffb000] hover:bg-[#ffc233] text-[#1a1a1a] font-semibold text-[15px] inline-flex items-center gap-2 shadow-lg">Watch ObservabilityCON 2026 On-demand Sessions <ArrowRight size={14} /></a>
        </div>
      </div>
      <Mascot />
    </div>
  )
}

function Mascot() {
  return (
    <svg className="absolute right-[100px] top-[60px] hidden lg:block" width="190" height="190" viewBox="0 0 190 190" aria-hidden>
      <path d="M95 18c30-10 55 10 55 40 0 20 10 25 20 40 8 18-8 32-26 26-10 20-40 38-70 24-30-14-34-52-12-76 12-14 18-48 33-54z" fill="#f6c52b" />
      <path d="M120 22l14-12 6 18 16-4-4 16" fill="#f3892e" />
      <path d="M52 70c14-10 40-8 54 6l-8 10c-14-12-30-10-42 0z" fill="#3b46c9" />
      <rect x="58" y="62" width="58" height="22" rx="11" fill="#3340c7" />
      <path d="M66 74q6-6 12 0t12 0t12 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M30 105l60-14 14 62-62 14z" fill="#3a8dde" />
      <path d="M36 105l54-12 4 20-54 12z" fill="#fff" opacity=".9" />
    </svg>
  )
}

function Card({ title, icon, children, className = '' }) {
  return (
    <section className={`bg-panel/40 border border-line rounded-[3px] min-w-0 flex flex-col ${className}`}>
      {title && <header className="px-4 py-3 text-[18px] font-semibold text-white flex items-center gap-2">{icon}{title}</header>}
      {children}
    </section>
  )
}

export default function Home() {
  const [tab, setTab] = useState(0)
  return (
    <div className="flex gap-2 p-4 pt-2">
      <div className="flex-1 min-w-0">
        <div className="flex justify-end mb-3 pr-1"><ShareViewing /></div>
        <div className="border border-line rounded-xl p-2 mb-6"><Hero /></div>
        <div className="px-2">
          <ul className="flex flex-wrap justify-center mb-3 border-b-2 border-accent/80 pb-0">
            {TABS.map((t, i) => (
              <li key={t} className={`${i > 0 ? 'border-l border-line' : ''}`}>
                <button onClick={() => setTab(i)} className={`px-5 py-4 font-semibold text-[14px] hover:text-accent ${tab === i ? 'text-white' : 'text-fg'}`}>{t}</button>
              </li>
            ))}
          </ul>
          <p className="text-center text-dim mb-6 min-h-[20px]">{TAB_TEXT[TABS[tab]]}</p>
          <div className="grid gap-4 grid-cols-1 xl:grid-cols-[290px_1fr_340px] items-start">
            <Card title="Featured Grafana Contributor" icon={<Star size={18} className="text-[#fade2a]" fill="#fade2a" />}>
              <div className="bg-panel m-2 mt-0 p-4 rounded">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#c9a46a] to-[#4a3a2a] flex items-center justify-center text-2xl font-bold text-white border border-line shrink-0">CD</div>
                  <div><div className="font-semibold text-white text-[16px] leading-tight">Christos Diamantis</div><div className="text-dim text-[12px] mt-1">Observability Solutions Architect at ADAPTERA</div></div>
                </div>
                <p className="text-[13.5px] leading-relaxed"><a className="text-link underline" href="#/dashboards">Christos</a> is an Observability Architect at Adaptera and an active contributor to the Grafana open-source community, with dashboards and plugin fixes used by thousands of teams.</p>
              </div>
            </Card>
            <Card title="Visualization of the Month" icon={<Trophy size={18} className="text-[#fade2a]" />}>
              <div className="bg-panel m-2 mt-0 p-4 rounded flex gap-4">
                <div className="w-[230px] h-[170px] shrink-0 bg-black border border-line rounded flex items-center justify-center">
                  <div className="w-[120px] h-[130px] border-2 border-[#3fa34d] p-2 text-[5px] text-[#73bf69] flex flex-col gap-1">
                    <div className="text-center">Responsibility can wait</div>
                    <div className="border border-[#3fa34d] flex-1 p-1">Your boss has locked you in. Everything is on fire.</div>
                    {[0, 1, 2].map((i) => <div key={i} className="h-2 bg-[#3fa34d]/70" />)}
                  </div>
                </div>
                <div className="min-w-0">
                  <a href="#/d/banking-executive-overview" className="text-link underline text-[19px] font-medium leading-snug block mb-3">Dashboard Quest: A Grafana Dashboard Adventure Game</a>
                  <p className="text-[13.5px]">A choose-your-own-adventure game for finding Grafana dashboards.</p>
                </div>
              </div>
            </Card>
            <section className="bg-panel border border-line rounded-[3px]">
              <header className="h-9 px-3 flex items-center gap-2 text-[14px] font-medium text-white">
                <Trophy size={14} className="text-[#fade2a]" /><span className="truncate">Top Community Contributors</span>
                <Info size={13} className="text-dim ml-1" /><ExternalLink size={13} className="text-dim" />
                <span className="ml-auto flex items-center gap-1 text-link text-[13px] whitespace-nowrap"><Clock size={13} />Last 30 days</span>
              </header>
              <div className="max-h-[250px] overflow-y-auto">
                <table className="w-full text-[13.5px]">
                  <thead className="sticky top-0 bg-[#1f2128]"><tr><th className="text-left px-4 py-2 font-medium pl-14">Contributor</th><th className="text-left px-3 py-2 font-medium">Merged PRs</th></tr></thead>
                  <tbody>
                    {CONTRIBUTORS.map(([n, pct], i) => (
                      <tr key={n} className="border-t border-line">
                        <td className="px-3 py-2"><span className="inline-block w-5 h-5 rounded-full bg-[#4a90d9] align-middle mr-3" />{n}</td>
                        <td className="px-3 w-[170px]">
                          <div className="h-7 bg-[#2a2d33] rounded-sm"><div className="h-full rounded-sm" style={{ width: `${pct}%`, background: `linear-gradient(90deg,#1f9a3a,${i === 0 ? '#3274d9' : '#73bf69'})` }} /></div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </div>
      <RightRail />
    </div>
  )
}
