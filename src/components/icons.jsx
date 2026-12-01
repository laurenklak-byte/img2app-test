// Icon set. Lucide icons where they match; a few custom glyphs drawn here.
import {
  Star,
  LayoutGrid,
  Compass,
  Sparkles,
  Bell,
  Brain,
  Activity,
  Layers,
  Settings,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Search,
  Plus,
  CircleHelp,
  Share2,
  Eye,
  RefreshCw,
  ZoomOut,
  CalendarDays,
  Copy,
  ClipboardList,
  Download,
  ArrowRightToLine,
  ArrowLeftToLine,
  EllipsisVertical,
  X,
  Folder,
  FolderOpen,
  Users,
  Tag,
  ExternalLink,
  Info,
  Check,
  List,
  Rocket,
  PanelLeft,
  Trash2,
  Monitor,
  LayoutDashboard,
  CircleAlert,
  FileJson,
  Link as LinkIcon,
  Table,
  Filter,
  MessageSquareMore,
  Gauge,
  ChartColumn,
  ChartLine,
  Type,
  Keyboard,
  ArrowLeft,
  Send,
  BookOpen,
  LifeBuoy,
  MessagesSquare,
  Menu,
  Database,
  ArrowDownWideNarrow,
  Maximize2,
  FileText,
  UserRound,
} from 'lucide-react'

const base = { strokeWidth: 1.75, absoluteStrokeWidth: false }

function wrap(Icon, defaults = {}) {
  const C = ({ size = 16, ...props }) => <Icon size={size} {...base} {...defaults} {...props} />
  return C
}

/** Two stacked squares with a plus: "Pages" */
function PagesGlyph({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="3" width="13" height="18" rx="2" />
      <path d="M7 8h5M7 12h5M7 16h3" />
      <path d="M19 9v6M16 12h6" />
    </svg>
  )
}

/** Person with downward arrow: "Drilldown" */
function DrilldownGlyph({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M12 8v6M9 10.5h6M10 14l-1.5 7M14 14l1.5 7M7 18h3M14 18h3" />
    </svg>
  )
}

/** Line chart with axes: "Testing & synthetics" */
function TestingGlyph({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 3v18h18" />
      <path d="M6 16l4-7 3 5 3-8 3 10" />
      <path d="M6 20v-1M10 20v-1M14 20v-1M18 20v-1" />
    </svg>
  )
}

/** Plug-ish link: "Connections" */
function ConnectionsGlyph({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 15.5l7-7M9 9.5l1.2-1.2a2.5 2.5 0 0 1 3.5 3.5L12.5 13M15 14.5l-1.2 1.2a2.5 2.5 0 0 1-3.5-3.5L11.5 11" />
    </svg>
  )
}

/** Brain outline used for "Machine learning" */
function MlGlyph({ size = 16, ...props }) {
  return <Brain size={size} {...base} {...props} />
}

/** People with share arrow: "Shared with me" */
function SharedGlyph({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="8" cy="8" r="3" />
      <path d="M2.5 20c.5-3.5 2.7-5.5 5.5-5.5s5 2 5.5 5.5" />
      <circle cx="16.5" cy="7" r="2.5" />
      <path d="M15 12.5c2.8-.4 5.3 1.5 6 4.5" />
      <path d="M18 20.5l3-2-3-2" />
    </svg>
  )
}

/** Sort-amount glyph */
function SortGlyph({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 4v16M2.5 6.5L5 4l2.5 2.5" />
      <path d="M11 6h10M11 10h8M11 14h6M11 18h4" />
    </svg>
  )
}

/** Outline / table of contents */
function OutlineGlyph({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 6h16M8 10h12M8 14h12M4 18h16" />
    </svg>
  )
}

/** Export: tray with down arrow */
function ExportGlyph({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
      <path d="M8 4h-.5A2.5 2.5 0 0 0 5 6.5V11M16 4h.5A2.5 2.5 0 0 1 19 6.5V11" />
      <path d="M12 4v10M8.5 10.5L12 14l3.5-3.5" />
    </svg>
  )
}

/** Workspace glyph: speech bubble frame with sparkle, two-tone */
function WorkspaceGlyph({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <defs>
        <linearGradient id="ws-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0745a" />
          <stop offset="1" stopColor="#b25ee8" />
        </linearGradient>
      </defs>
      <path d="M8 4H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2v3l3.5-3H19a2 2 0 0 0 2-2v-4" stroke="url(#ws-g)" />
      <path d="M17 3l.9 2.1L20 6l-2.1.9L17 9l-.9-2.1L14 6l2.1-.9z" stroke="#b25ee8" fill="#b25ee8" strokeWidth={1} />
      <path d="M9 11.5h.01M12 11.5h.01" stroke="#b25ee8" strokeWidth={2.4} />
    </svg>
  )
}

/** Two-tone AI sparkles used by the Chat button */
function ChatSparkleGlyph({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...props}>
      <defs>
        <linearGradient id="cs-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff8a5c" />
          <stop offset="0.55" stopColor="#d65ce0" />
          <stop offset="1" stopColor="#9a5cf5" />
        </linearGradient>
      </defs>
      <path d="M13.5 6l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4L7.5 12l4.4-1.6z" fill="url(#cs-g)" />
      <path d="M6 2.5l.7 1.8 1.8.7-1.8.7L6 7.5l-.7-1.8-1.8-.7 1.8-.7z" fill="#ff9c5c" />
    </svg>
  )
}

/** Dock / undock glyph shown at the bottom of the mega menu */
function DockGlyph({ size = 16, ...props }) {
  return <PanelLeft size={size} {...base} {...props} />
}

/** Small "user avatar" used in tables when no image is available */
export function AvatarGlyph({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20">
      <rect width="20" height="20" rx="5" fill="#cfe3f5" />
      <path d="M6 7.5a4.2 4.2 0 0 1 7.6-1.2M14 12.5a4.2 4.2 0 0 1-7.6 1.2" stroke="#4a7fb4" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M13.9 3.8l-.3 2.7-2.6-.5M6.1 16.2l.3-2.7 2.6.5" stroke="#4a7fb4" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export const Icons = {
  star: wrap(Star),
  starFilled: wrap(Star, { fill: 'currentColor' }),
  dashboards: wrap(LayoutGrid),
  pages: PagesGlyph,
  explore: wrap(Compass),
  drilldown: DrilldownGlyph,
  ai: wrap(Sparkles),
  alerts: wrap(Bell),
  ml: MlGlyph,
  testing: TestingGlyph,
  observability: wrap(Activity),
  connections: ConnectionsGlyph,
  apps: wrap(Layers),
  admin: wrap(Settings),
  chevronDown: wrap(ChevronDown),
  chevronRight: wrap(ChevronRight),
  chevronUp: wrap(ChevronUp),
  angleDoubleLeft: wrap(ChevronsLeft),
  angleDoubleRight: wrap(ChevronsRight),
  clock: wrap(Clock),
  search: wrap(Search),
  plus: wrap(Plus),
  help: wrap(CircleHelp),
  share: wrap(Share2),
  eye: wrap(Eye),
  sync: wrap(RefreshCw),
  zoomOut: wrap(ZoomOut),
  calendar: wrap(CalendarDays),
  copy: wrap(Copy),
  paste: wrap(ClipboardList),
  download: wrap(Download),
  export: ExportGlyph,
  outline: OutlineGlyph,
  collapseRight: wrap(ArrowRightToLine),
  expandLeft: wrap(ArrowLeftToLine),
  menuVertical: wrap(EllipsisVertical),
  times: wrap(X),
  folder: wrap(Folder),
  folderOpen: wrap(FolderOpen),
  team: wrap(Users),
  shared: SharedGlyph,
  tag: wrap(Tag),
  external: wrap(ExternalLink),
  info: wrap(Info),
  check: wrap(Check),
  list: wrap(List),
  rocket: wrap(Rocket),
  dock: DockGlyph,
  trash: wrap(Trash2),
  kiosk: wrap(Monitor),
  dashboard: wrap(LayoutDashboard),
  alertCircle: wrap(CircleAlert),
  json: wrap(FileJson),
  link: wrap(LinkIcon),
  table: wrap(Table),
  filter: wrap(Filter),
  chat: wrap(MessageSquareMore),
  gauge: wrap(Gauge),
  barChart: wrap(ChartColumn),
  lineChart: wrap(ChartLine),
  text: wrap(Type),
  keyboard: wrap(Keyboard),
  arrowLeft: wrap(ArrowLeft),
  send: wrap(Send),
  book: wrap(BookOpen),
  support: wrap(LifeBuoy),
  community: wrap(MessagesSquare),
  bars: wrap(Menu),
  database: wrap(Database),
  sort: SortGlyph,
  sortDesc: wrap(ArrowDownWideNarrow),
  maximize: wrap(Maximize2),
  file: wrap(FileText),
  user: wrap(UserRound),
  workspace: WorkspaceGlyph,
  chatSparkle: ChatSparkleGlyph,
}

export function Icon({ name, ...props }) {
  const C = Icons[name] || Icons.dashboard
  return <C {...props} />
}
