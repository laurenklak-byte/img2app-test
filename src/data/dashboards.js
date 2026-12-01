// Folder + dashboard registry (mock "API" data).
import { HOUR, MINUTE } from '../lib/time.js'

export const FOLDERS = [
  { uid: 'assistant', title: 'Assistant Dashboards ✨', owner: 'Grafana Labs' },
  { uid: 'banking', title: 'banking', owner: 'Banking Team' },
  { uid: 'banking-fe-alerts', title: 'Banking Frontend O11y Alerts', owner: 'Frontend' },
  { uid: 'cloud-cost', title: 'Cloud Cost Management', owner: 'Platform' },
  { uid: 'databases', title: 'Databases', owner: 'Data Platform' },
  { uid: 'examples', title: 'Examples', owner: 'Grafana Labs' },
  { uid: 'k6', title: 'k6 Performance Testing', owner: 'SRE' },
  { uid: 'kubernetes', title: 'Kubernetes', owner: 'Platform' },
  { uid: 'logs-traces', title: 'Logs & Traces', owner: 'SRE' },
  { uid: 'synthetics', title: 'Synthetic Monitoring', owner: 'SRE' },
  { uid: 'weather', title: 'Weather Station', owner: 'Grafana Labs' },
]

export const VIRTUAL_FOLDERS = [
  { uid: '__shared', title: 'Shared with me', icon: 'shared' },
  { uid: '__team', title: 'My team folders', icon: 'team' },
  { uid: '__starred', title: 'Starred folders', icon: 'starFilled' },
]

// ---------------------------------------------------------------------------
// Panel builders

let autoId = 1
const t = (metric, legend, extra = {}) => ({ metric, legend, ...extra })

function stat(title, targets, o = {}) {
  return { type: 'stat', title, targets: [].concat(targets), w: 3, h: 5, ...o }
}
function ts(title, targets, o = {}) {
  return { type: 'timeseries', title, targets: [].concat(targets), w: 8, h: 8, ...o }
}
function gauge(title, target, o = {}) {
  return { type: 'gauge', title, targets: [target], w: 4, h: 6, ...o }
}
function bargauge(title, targets, o = {}) {
  return { type: 'bargauge', title, targets, w: 8, h: 6, ...o }
}
function table(title, targets, o = {}) {
  return { type: 'table', title, targets, w: 12, h: 8, ...o }
}
function text(content, o = {}) {
  return { type: 'text', title: '', content, w: 24, h: 3, transparent: false, ...o }
}

/** Packs panels into the 24-column grid in declaration order. */
function layout(panels) {
  let x = 0
  let y = 0
  let rowH = 0
  return panels.map((p) => {
    const w = p.w ?? 8
    const h = p.h ?? 8
    if (x + w > 24) {
      x = 0
      y += rowH
      rowH = 0
    }
    const placed = { id: autoId++, ...p, gridPos: p.gridPos ?? { x, y, w, h } }
    delete placed.w
    delete placed.h
    x += w
    rowH = Math.max(rowH, h)
    return placed
  })
}

const thresholdsGreenRed = (v) => [
  { value: null, color: 'green' },
  { value: v, color: 'red' },
]

// ---------------------------------------------------------------------------
// Dashboards

const bankingExecutive = {
  uid: 'banking-exec',
  title: 'Banking Executive Overview',
  folderUid: 'banking',
  tags: ['banking', 'executive', 'business'],
  owner: 'Banking Team',
  createdBy: 'banking-bot',
  created: '2026-09-14',
  updated: '2026-11-28',
  time: { from: 'now-6h', to: 'now' },
  refresh: '30s',
  panels: layout([
    text(
      '## 🏦 Grafana Bank — Executive Overview\n\nThe bank at a glance: money moved, growth, risk, and customer activity. All figures follow the dashboard time range.',
      { h: 3 },
    ),
    stat('Money Moved', t('bank_money_moved', 'Money moved'), {
      options: { reduce: 'total', colorMode: 'background-gradient', sparkline: { type: 'cumulative' } },
      fieldConfig: { unit: 'currencyUSD', decimals: 0, color: 'green' },
    }),
    stat('Success Rate', [t('bank_transfers_settled', 'settled'), t('bank_transfers_insufficient', 'insufficient_funds')], {
      options: { reduce: 'ratio', colorMode: 'background', sparklineRange: [0, 100] },
      fieldConfig: { unit: 'percent', decimals: 1, thresholds: [{ value: null, color: 'red' }, { value: 95, color: 'green' }] },
    }),
    stat('Loans Disbursed', t('bank_loans_disbursed', 'Loans disbursed'), {
      options: { reduce: 'total', colorMode: 'background-gradient', sparkline: { type: 'rolling', window: 20 * MINUTE } },
      fieldConfig: { unit: 'currencyUSD', decimals: 0, color: 'blue' },
    }),
    stat('Approval Rate', t('bank_loan_approval_rate', 'Approval rate'), {
      options: { reduce: 'mean', colorMode: 'background', sparklineRange: [0, 100] },
      fieldConfig: { unit: 'percent', decimals: 1, color: 'green' },
    }),
    stat('Fraud Detected', t('bank_fraud_detected', 'Fraud'), {
      options: { reduce: 'total', colorMode: 'background', graphMode: 'none' },
      fieldConfig: { unit: 'none', decimals: 0, thresholds: thresholdsGreenRed(1) },
    }),
    stat('Logins', t('bank_logins', 'Logins'), {
      options: { reduce: 'total', colorMode: 'background-gradient' },
      fieldConfig: { unit: 'short', decimals: 0, color: 'purple' },
    }),
    stat('Chats', t('bank_chats', 'Chats'), {
      options: { reduce: 'total', colorMode: 'background-gradient' },
      fieldConfig: { unit: 'short', decimals: 0, color: 'purple' },
    }),
    stat('Tickets', t('bank_support_tickets', 'Tickets'), {
      options: { reduce: 'total', colorMode: 'background-gradient' },
      fieldConfig: { unit: 'short', decimals: 0, color: 'blue' },
    }),
    ts('Money Moved ($/h)', t('bank_money_moved', 'Money moved', { color: 'green' }), {
      options: { legend: { show: false }, interpolation: 'smooth' },
      fieldConfig: { unit: 'currencyUSD', lineWidth: 1.5, fillOpacity: 0 },
    }),
    ts(
      'Transfers by Result',
      [t('bank_transfers_insufficient', 'insufficient_funds', { color: 'red', sample: 'point' }), t('bank_transfers_settled', 'settled', { color: 'green', sample: 'point' })],
      {
        options: { legend: { mode: 'list' }, drawStyle: 'bars', stacking: 'normal', axisLabel: 'per hour' },
        fieldConfig: { unit: 'none', fillOpacity: 100, lineWidth: 0 },
      },
    ),
    ts(
      'Customer Activity',
      [
        t('bank_logins', 'Logins', { color: 'green', fillOpacity: 12 }),
        t('bank_chats', 'Chats', { color: 'yellow' }),
        t('bank_support_tickets', 'Support tickets', { color: 'blue' }),
      ],
      {
        options: { legend: { mode: 'table', calcs: ['mean', 'max'] }, axisLabel: 'per hour' },
        fieldConfig: { unit: 'none', lineWidth: 1.5, fillOpacity: 0, gradientMode: 'opacity' },
      },
    ),
  ]),
}

const bankingTransfers = {
  uid: 'banking-transfers',
  title: 'Banking Transfers Deep Dive',
  folderUid: 'banking',
  tags: ['banking', 'transfers'],
  owner: 'Banking Team',
  createdBy: 'banking-bot',
  created: '2026-09-20',
  updated: '2026-11-25',
  time: { from: 'now-6h', to: 'now' },
  refresh: '30s',
  panels: layout([
    stat('Settled', t('bank_transfers_settled', 'settled'), { w: 4, h: 4, options: { reduce: 'total', colorMode: 'value' }, fieldConfig: { unit: 'short', decimals: 0, color: 'green' } }),
    stat('Insufficient funds', t('bank_transfers_insufficient', 'insufficient'), { w: 4, h: 4, options: { reduce: 'total', colorMode: 'value' }, fieldConfig: { unit: 'short', decimals: 0, color: 'red' } }),
    stat('Deposits', t('bank_deposits', 'Deposits'), { w: 4, h: 4, options: { reduce: 'total', colorMode: 'value', sparkline: { type: 'rolling', window: HOUR } }, fieldConfig: { unit: 'currencyUSD', decimals: 0, color: 'blue' } }),
    stat('Withdrawals', t('bank_withdrawals', 'Withdrawals'), { w: 4, h: 4, options: { reduce: 'total', colorMode: 'value', sparkline: { type: 'rolling', window: HOUR } }, fieldConfig: { unit: 'currencyUSD', decimals: 0, color: 'orange' } }),
    gauge('Card auth latency (p95)', t('bank_card_auth_latency', 'p95'), { w: 4, h: 4, fieldConfig: { unit: 'ms', min: 0, max: 600, thresholds: [{ value: null, color: 'green' }, { value: 250, color: 'yellow' }, { value: 400, color: 'red' }] } }),
    gauge('API error rate', t('bank_api_errors', 'errors'), { w: 4, h: 4, options: { reduce: 'mean' }, fieldConfig: { unit: 'reqps', decimals: 1, min: 0, max: 20, thresholds: [{ value: null, color: 'green' }, { value: 8, color: 'yellow' }, { value: 14, color: 'red' }] } }),
    ts('Transfer volume', [t('bank_transfers_settled', 'settled', { color: 'green' }), t('bank_transfers_insufficient', 'insufficient_funds', { color: 'red' })], { w: 12, options: { legend: { mode: 'list' }, axisLabel: 'per hour' }, fieldConfig: { fillOpacity: 15, gradientMode: 'opacity', lineWidth: 1 } }),
    ts('API throughput', [t('bank_api_requests', 'requests', { color: 'blue' })], { w: 12, options: { legend: { mode: 'list' } }, fieldConfig: { unit: 'reqps', fillOpacity: 20, gradientMode: 'opacity' } }),
    ts('Card authorization latency', [t('bank_card_auth_latency', 'p95', { color: 'yellow' })], { w: 12, options: { legend: { mode: 'table', calcs: ['mean', 'max', 'last'] } }, fieldConfig: { unit: 'ms' } }),
    bargauge('Money flow by channel', [t('bank_deposits', 'Deposits'), t('bank_withdrawals', 'Withdrawals'), t('bank_money_moved', 'Transfers')], { w: 12, h: 8, options: { reduce: 'total' }, fieldConfig: { unit: 'currencyUSD', decimals: 0, color: 'blue' } }),
  ]),
}

const bankingLoans = {
  uid: 'banking-loans',
  title: 'Loan Origination Funnel',
  folderUid: 'banking',
  tags: ['banking', 'loans'],
  owner: 'Banking Team',
  createdBy: 'mrivera',
  created: '2026-10-02',
  updated: '2026-11-21',
  time: { from: 'now-24h', to: 'now' },
  refresh: '1m',
  panels: layout([
    stat('Applications', t('bank_loan_applications', 'applications'), { w: 6, h: 4, options: { reduce: 'total', colorMode: 'background-gradient' }, fieldConfig: { unit: 'short', decimals: 0, color: 'blue' } }),
    stat('Approved', t('bank_loan_approved', 'approved'), { w: 6, h: 4, options: { reduce: 'total', colorMode: 'background-gradient' }, fieldConfig: { unit: 'short', decimals: 0, color: 'green' } }),
    stat('Rejected', t('bank_loan_rejected', 'rejected'), { w: 6, h: 4, options: { reduce: 'total', colorMode: 'background-gradient' }, fieldConfig: { unit: 'short', decimals: 0, color: 'red' } }),
    stat('Disbursed', t('bank_loans_disbursed', 'disbursed'), { w: 6, h: 4, options: { reduce: 'total', colorMode: 'background-gradient', sparkline: { type: 'rolling', window: HOUR } }, fieldConfig: { unit: 'currencyUSD', decimals: 0, color: 'purple' } }),
    ts('Applications vs decisions', [t('bank_loan_applications', 'applications', { color: 'blue' }), t('bank_loan_approved', 'approved', { color: 'green' }), t('bank_loan_rejected', 'rejected', { color: 'red' })], { w: 16, h: 9, options: { legend: { mode: 'table', calcs: ['mean', 'max'] }, drawStyle: 'bars', stacking: 'none', axisLabel: 'per hour' }, fieldConfig: { fillOpacity: 80 } }),
    gauge('Approval rate', t('bank_loan_approval_rate', 'approval'), { w: 8, h: 9, options: { reduce: 'mean' }, fieldConfig: { unit: 'percent', decimals: 1, min: 0, max: 100, thresholds: [{ value: null, color: 'red' }, { value: 35, color: 'yellow' }, { value: 45, color: 'green' }] } }),
  ]),
}

const bankingFraud = {
  uid: 'banking-fraud',
  title: 'Fraud & Risk Monitoring',
  folderUid: 'banking',
  tags: ['banking', 'fraud', 'risk'],
  owner: 'Banking Team',
  createdBy: 'risk-team',
  created: '2026-08-11',
  updated: '2026-11-30',
  time: { from: 'now-12h', to: 'now' },
  refresh: '30s',
  panels: layout([
    stat('Fraud detected', t('bank_fraud_detected', 'fraud'), { w: 6, h: 5, options: { reduce: 'total', colorMode: 'background', graphMode: 'none' }, fieldConfig: { decimals: 0, thresholds: thresholdsGreenRed(1) } }),
    stat('Chargebacks', t('bank_chargebacks', 'chargebacks'), { w: 6, h: 5, options: { reduce: 'total', colorMode: 'background' }, fieldConfig: { decimals: 0, thresholds: [{ value: null, color: 'green' }, { value: 10, color: 'yellow' }, { value: 25, color: 'red' }] } }),
    gauge('Avg fraud score', t('bank_fraud_score', 'score'), { w: 6, h: 5, options: { reduce: 'mean' }, fieldConfig: { decimals: 2, min: 0, max: 1, thresholds: [{ value: null, color: 'green' }, { value: 0.3, color: 'yellow' }, { value: 0.6, color: 'red' }] } }),
    gauge('Error rate', t('bank_api_errors', 'errors'), { w: 6, h: 5, options: { reduce: 'mean' }, fieldConfig: { unit: 'reqps', decimals: 1, min: 0, max: 20, thresholds: [{ value: null, color: 'green' }, { value: 8, color: 'yellow' }, { value: 14, color: 'red' }] } }),
    ts('Fraud score trend', t('bank_fraud_score', 'score', { color: 'orange' }), { w: 12, options: { legend: { show: false } }, fieldConfig: { fillOpacity: 18, gradientMode: 'opacity' } }),
    ts('Chargebacks per hour', t('bank_chargebacks', 'chargebacks', { color: 'red' }), { w: 12, options: { legend: { show: false }, drawStyle: 'bars' }, fieldConfig: { fillOpacity: 90 } }),
  ]),
}

const bankingSupport = {
  uid: 'banking-support',
  title: 'Customer Support Operations',
  folderUid: 'banking',
  tags: ['banking', 'support'],
  owner: 'Banking Team',
  createdBy: 'cx-ops',
  created: '2026-07-29',
  updated: '2026-11-19',
  time: { from: 'now-24h', to: 'now' },
  refresh: '1m',
  panels: layout([
    stat('Chats', t('bank_chats', 'chats'), { w: 6, h: 4, options: { reduce: 'total', colorMode: 'background-gradient' }, fieldConfig: { unit: 'short', decimals: 0, color: 'purple' } }),
    stat('Tickets', t('bank_support_tickets', 'tickets'), { w: 6, h: 4, options: { reduce: 'total', colorMode: 'background-gradient' }, fieldConfig: { unit: 'short', decimals: 0, color: 'blue' } }),
    stat('CSAT', t('bank_csat', 'csat'), { w: 6, h: 4, options: { reduce: 'mean', colorMode: 'value' }, fieldConfig: { decimals: 2, thresholds: [{ value: null, color: 'red' }, { value: 3.5, color: 'yellow' }, { value: 4.2, color: 'green' }] } }),
    stat('First response', t('bank_first_response', 'frt'), { w: 6, h: 4, options: { reduce: 'mean', colorMode: 'value' }, fieldConfig: { unit: 's', decimals: 1, thresholds: [{ value: null, color: 'green' }, { value: 120, color: 'yellow' }, { value: 300, color: 'red' }] } }),
    ts('Queue depth', t('bank_queue_depth', 'waiting', { color: 'yellow' }), { w: 12, options: { legend: { show: false }, interpolation: 'stepAfter' }, fieldConfig: { fillOpacity: 20, gradientMode: 'opacity' } }),
    ts('Contacts per hour', [t('bank_chats', 'Chats', { color: 'purple' }), t('bank_support_tickets', 'Tickets', { color: 'blue' })], { w: 12, options: { legend: { mode: 'list' }, axisLabel: 'per hour' } }),
  ]),
}

const feVitals = {
  uid: 'fe-web-vitals',
  title: 'Frontend Web Vitals',
  folderUid: 'banking-fe-alerts',
  tags: ['frontend', 'web-vitals', 'alerts'],
  owner: 'Frontend',
  createdBy: 'fe-o11y',
  created: '2026-06-02',
  updated: '2026-11-27',
  time: { from: 'now-3h', to: 'now' },
  refresh: '30s',
  panels: layout([
    gauge('LCP (p75)', t('fe_lcp', 'lcp'), { w: 6, h: 6, options: { reduce: 'mean' }, fieldConfig: { unit: 'ms', decimals: 0, min: 0, max: 5000, thresholds: [{ value: null, color: 'green' }, { value: 2500, color: 'yellow' }, { value: 4000, color: 'red' }] } }),
    gauge('INP (p75)', t('fe_inp', 'inp'), { w: 6, h: 6, options: { reduce: 'mean' }, fieldConfig: { unit: 'ms', decimals: 0, min: 0, max: 600, thresholds: [{ value: null, color: 'green' }, { value: 200, color: 'yellow' }, { value: 500, color: 'red' }] } }),
    gauge('CLS (p75)', t('fe_cls', 'cls'), { w: 6, h: 6, options: { reduce: 'mean' }, fieldConfig: { decimals: 3, min: 0, max: 0.3, thresholds: [{ value: null, color: 'green' }, { value: 0.1, color: 'yellow' }, { value: 0.25, color: 'red' }] } }),
    gauge('TTFB (p75)', t('fe_ttfb', 'ttfb'), { w: 6, h: 6, options: { reduce: 'mean' }, fieldConfig: { unit: 'ms', decimals: 0, min: 0, max: 1800, thresholds: [{ value: null, color: 'green' }, { value: 800, color: 'yellow' }, { value: 1800, color: 'red' }] } }),
    ts('Largest Contentful Paint', t('fe_lcp', 'p75', { color: 'blue' }), { w: 12, options: { legend: { show: false } }, fieldConfig: { unit: 'ms', fillOpacity: 15, gradientMode: 'opacity' } }),
    ts('Sessions & page views', [t('fe_sessions', 'sessions', { color: 'green' }), t('fe_page_views', 'page views', { color: 'purple', scale: 0.25 })], { w: 12, options: { legend: { mode: 'list' } }, fieldConfig: { unit: 'short' } }),
  ]),
}

const feErrors = {
  uid: 'fe-js-errors',
  title: 'JavaScript Errors & Sessions',
  folderUid: 'banking-fe-alerts',
  tags: ['frontend', 'errors', 'alerts'],
  owner: 'Frontend',
  createdBy: 'fe-o11y',
  created: '2026-06-09',
  updated: '2026-11-12',
  time: { from: 'now-6h', to: 'now' },
  refresh: '30s',
  panels: layout([
    stat('JS errors', t('fe_js_errors', 'errors'), { w: 8, h: 5, options: { reduce: 'total', colorMode: 'background-gradient' }, fieldConfig: { unit: 'short', decimals: 0, thresholds: [{ value: null, color: 'green' }, { value: 200, color: 'yellow' }, { value: 400, color: 'red' }] } }),
    stat('Sessions', t('fe_sessions', 'sessions'), { w: 8, h: 5, options: { reduce: 'mean', colorMode: 'background-gradient' }, fieldConfig: { unit: 'short', decimals: 0, color: 'blue' } }),
    stat('Page views / h', t('fe_page_views', 'views'), { w: 8, h: 5, options: { reduce: 'mean', colorMode: 'background-gradient' }, fieldConfig: { unit: 'short', decimals: 1, color: 'purple' } }),
    ts('Errors per hour', t('fe_js_errors', 'errors', { color: 'red' }), { w: 24, h: 8, options: { legend: { mode: 'table', calcs: ['mean', 'max', 'total'] }, drawStyle: 'bars' }, fieldConfig: { fillOpacity: 85 } }),
  ]),
}

const examplesTimeSeries = {
  uid: 'examples-timeseries',
  title: 'Time series graphs',
  folderUid: 'examples',
  tags: ['examples', 'demo', 'timeseries'],
  owner: 'Grafana Labs',
  createdBy: 'grafana',
  created: '2026-02-01',
  updated: '2026-10-30',
  time: { from: 'now-6h', to: 'now' },
  refresh: '',
  panels: layout([
    ts('Lines', [t('k8s_cpu', 'cpu', { color: 'green' }), t('k8s_mem', 'memory', { color: 'yellow' })], { w: 12, options: { legend: { mode: 'list' } }, fieldConfig: { unit: 'percent' } }),
    ts('Smooth area with gradient', [t('weather_temp', 'temperature', { color: 'orange' })], { w: 12, options: { legend: { show: false }, interpolation: 'smooth' }, fieldConfig: { unit: 'celsius', fillOpacity: 30, gradientMode: 'opacity', lineWidth: 2 } }),
    ts('Stacked bars', [t('loki_errors', 'errors', { color: 'red' }), t('fe_js_errors', 'js errors', { color: 'purple' })], { w: 12, options: { legend: { mode: 'list' }, drawStyle: 'bars', stacking: 'normal' }, fieldConfig: { fillOpacity: 90 } }),
    ts('Step line', [t('k6_vus', 'virtual users', { color: 'blue' })], { w: 12, options: { legend: { mode: 'table', calcs: ['min', 'mean', 'max'] }, interpolation: 'stepAfter' }, fieldConfig: { fillOpacity: 10, gradientMode: 'opacity' } }),
  ]),
}

const examplesStats = {
  uid: 'examples-stats',
  title: 'Stat & gauge showcase',
  folderUid: 'examples',
  tags: ['examples', 'demo', 'stat'],
  owner: 'Grafana Labs',
  createdBy: 'grafana',
  created: '2026-02-01',
  updated: '2026-10-30',
  time: { from: 'now-1h', to: 'now' },
  refresh: '10s',
  panels: layout([
    stat('Requests', t('bank_api_requests', 'req'), { w: 6, h: 5, options: { reduce: 'mean', colorMode: 'background-gradient' }, fieldConfig: { unit: 'reqps', decimals: 0, color: 'blue' } }),
    stat('Errors', t('bank_api_errors', 'err'), { w: 6, h: 5, options: { reduce: 'mean', colorMode: 'background' }, fieldConfig: { unit: 'reqps', decimals: 2, thresholds: [{ value: null, color: 'green' }, { value: 5, color: 'red' }] } }),
    stat('CPU', t('k8s_cpu', 'cpu'), { w: 6, h: 5, options: { reduce: 'last', colorMode: 'value' }, fieldConfig: { unit: 'percent', decimals: 1, thresholds: [{ value: null, color: 'green' }, { value: 70, color: 'yellow' }, { value: 90, color: 'red' }] } }),
    stat('Memory', t('k8s_mem', 'mem'), { w: 6, h: 5, options: { reduce: 'last', colorMode: 'none' }, fieldConfig: { unit: 'percent', decimals: 1, color: 'purple' } }),
    gauge('CPU', t('k8s_cpu', 'cpu'), { w: 8, h: 7, options: { reduce: 'last' }, fieldConfig: { unit: 'percent', decimals: 1, min: 0, max: 100, thresholds: [{ value: null, color: 'green' }, { value: 70, color: 'yellow' }, { value: 90, color: 'red' }] } }),
    gauge('Disk', t('node_disk_used', 'disk'), { w: 8, h: 7, options: { reduce: 'last' }, fieldConfig: { unit: 'percent', decimals: 1, min: 0, max: 100, thresholds: [{ value: null, color: 'green' }, { value: 80, color: 'yellow' }, { value: 90, color: 'red' }] } }),
    bargauge('Service latency', [t('tempo_latency', 'checkout'), t('sm_latency', 'search'), t('k6_p95', 'payments'), t('fe_inp', 'web')], { w: 8, h: 7, options: { reduce: 'mean' }, fieldConfig: { unit: 'ms', decimals: 0, min: 0, max: 500, thresholds: [{ value: null, color: 'green' }, { value: 200, color: 'yellow' }, { value: 300, color: 'red' }] } }),
  ]),
}

const dbOverview = (uid, title, tags, createdBy) => ({
  uid,
  title,
  folderUid: 'databases',
  tags: ['database', ...tags],
  owner: 'Data Platform',
  createdBy,
  created: '2026-04-18',
  updated: '2026-11-08',
  time: { from: 'now-3h', to: 'now' },
  refresh: '1m',
  panels: layout([
    stat('Queries / s', t('db_qps', 'qps'), { w: 6, h: 4, options: { reduce: 'mean', colorMode: 'value' }, fieldConfig: { unit: 'ops', decimals: 0, color: 'blue' } }),
    stat('Connections', t('db_connections', 'conns'), { w: 6, h: 4, options: { reduce: 'last', colorMode: 'value' }, fieldConfig: { decimals: 0, thresholds: [{ value: null, color: 'green' }, { value: 180, color: 'yellow' }, { value: 200, color: 'red' }] } }),
    stat('Cache hit ratio', t('db_cache_hit', 'hit'), { w: 6, h: 4, options: { reduce: 'mean', colorMode: 'value' }, fieldConfig: { unit: 'percent', decimals: 2, thresholds: [{ value: null, color: 'red' }, { value: 95, color: 'green' }] } }),
    stat('Replication lag', t('db_replication_lag', 'lag'), { w: 6, h: 4, options: { reduce: 'max', colorMode: 'value' }, fieldConfig: { unit: 's', decimals: 2, thresholds: [{ value: null, color: 'green' }, { value: 1, color: 'yellow' }, { value: 3, color: 'red' }] } }),
    ts('Throughput', t('db_qps', 'queries', { color: 'blue' }), { w: 12, options: { legend: { show: false } }, fieldConfig: { unit: 'ops', fillOpacity: 15, gradientMode: 'opacity' } }),
    ts('Slow queries', t('db_slow_queries', 'slow', { color: 'orange' }), { w: 12, options: { legend: { show: false }, drawStyle: 'bars', axisLabel: 'per hour' }, fieldConfig: { fillOpacity: 90 } }),
  ]),
})

const k8sCluster = {
  uid: 'k8s-cluster',
  title: 'Kubernetes Cluster Overview',
  folderUid: 'kubernetes',
  tags: ['kubernetes', 'infrastructure'],
  owner: 'Platform',
  createdBy: 'platform-bot',
  created: '2026-03-05',
  updated: '2026-11-26',
  time: { from: 'now-6h', to: 'now' },
  refresh: '30s',
  panels: layout([
    gauge('Cluster CPU', t('k8s_cpu', 'cpu'), { w: 6, h: 6, options: { reduce: 'last' }, fieldConfig: { unit: 'percent', decimals: 1, min: 0, max: 100, thresholds: [{ value: null, color: 'green' }, { value: 75, color: 'yellow' }, { value: 90, color: 'red' }] } }),
    gauge('Cluster memory', t('k8s_mem', 'mem'), { w: 6, h: 6, options: { reduce: 'last' }, fieldConfig: { unit: 'percent', decimals: 1, min: 0, max: 100, thresholds: [{ value: null, color: 'green' }, { value: 75, color: 'yellow' }, { value: 90, color: 'red' }] } }),
    stat('Running pods', t('k8s_pods', 'pods'), { w: 6, h: 6, options: { reduce: 'last', colorMode: 'background-gradient' }, fieldConfig: { decimals: 0, color: 'blue' } }),
    stat('Container restarts', t('k8s_restarts', 'restarts'), { w: 6, h: 6, options: { reduce: 'total', colorMode: 'background' }, fieldConfig: { decimals: 0, thresholds: [{ value: null, color: 'green' }, { value: 10, color: 'yellow' }, { value: 30, color: 'red' }] } }),
    ts('CPU & memory utilisation', [t('k8s_cpu', 'cpu', { color: 'green' }), t('k8s_mem', 'memory', { color: 'blue' })], { w: 12, options: { legend: { mode: 'table', calcs: ['mean', 'max'] } }, fieldConfig: { unit: 'percent', fillOpacity: 10, gradientMode: 'opacity' } }),
    ts('Network I/O', [t('k8s_net_rx', 'receive', { color: 'green' }), t('k8s_net_tx', 'transmit', { color: 'yellow' })], { w: 12, options: { legend: { mode: 'list' } }, fieldConfig: { unit: 'Bps' } }),
    ts('Node load (1m)', t('node_load1', 'load1', { color: 'purple' }), { w: 24, h: 7, options: { legend: { show: false } } }),
  ]),
}

const k6Results = {
  uid: 'k6-results',
  title: 'k6 Load Test Results',
  folderUid: 'k6',
  tags: ['k6', 'performance', 'load-testing'],
  owner: 'SRE',
  createdBy: 'k6-cloud',
  created: '2026-05-12',
  updated: '2026-11-14',
  time: { from: 'now-1h', to: 'now' },
  refresh: '10s',
  panels: layout([
    stat('Virtual users', t('k6_vus', 'vus'), { w: 6, h: 4, options: { reduce: 'last', colorMode: 'value' }, fieldConfig: { decimals: 0, color: 'blue' } }),
    stat('Requests / s', t('k6_http_reqs', 'reqs'), { w: 6, h: 4, options: { reduce: 'mean', colorMode: 'value' }, fieldConfig: { unit: 'reqps', decimals: 0, color: 'green' } }),
    stat('p95 response time', t('k6_p95', 'p95'), { w: 6, h: 4, options: { reduce: 'mean', colorMode: 'value' }, fieldConfig: { unit: 'ms', decimals: 0, thresholds: [{ value: null, color: 'green' }, { value: 400, color: 'red' }] } }),
    stat('Failed requests', t('k6_failed', 'failed'), { w: 6, h: 4, options: { reduce: 'mean', colorMode: 'value' }, fieldConfig: { unit: 'percent', decimals: 2, thresholds: [{ value: null, color: 'green' }, { value: 1, color: 'yellow' }, { value: 5, color: 'red' }] } }),
    ts('VUs vs throughput', [t('k6_vus', 'vus', { color: 'blue' }), t('k6_http_reqs', 'req/s (÷10)', { color: 'green', scale: 0.1 })], { w: 24, h: 9, options: { legend: { mode: 'list' } } }),
    ts('Response time p95', t('k6_p95', 'p95', { color: 'yellow' }), { w: 24, h: 8, options: { legend: { mode: 'table', calcs: ['min', 'mean', 'max'] } }, fieldConfig: { unit: 'ms', fillOpacity: 12, gradientMode: 'opacity' } }),
  ]),
}

const synthetics = {
  uid: 'sm-summary',
  title: 'HTTP Checks Summary',
  folderUid: 'synthetics',
  tags: ['synthetics', 'uptime'],
  owner: 'SRE',
  createdBy: 'synthetic-monitoring',
  created: '2026-01-22',
  updated: '2026-11-29',
  time: { from: 'now-24h', to: 'now' },
  refresh: '1m',
  panels: layout([
    stat('Uptime', t('sm_uptime', 'uptime'), { w: 8, h: 5, options: { reduce: 'mean', colorMode: 'background' }, fieldConfig: { unit: 'percent', decimals: 3, thresholds: [{ value: null, color: 'red' }, { value: 99.5, color: 'yellow' }, { value: 99.9, color: 'green' }] } }),
    stat('Avg latency', t('sm_latency', 'latency'), { w: 8, h: 5, options: { reduce: 'mean', colorMode: 'background-gradient' }, fieldConfig: { unit: 'ms', decimals: 0, color: 'blue' } }),
    gauge('Reachability', t('sm_uptime', 'reach'), { w: 8, h: 5, options: { reduce: 'min' }, fieldConfig: { unit: 'percent', decimals: 2, min: 95, max: 100, thresholds: [{ value: null, color: 'red' }, { value: 99, color: 'yellow' }, { value: 99.8, color: 'green' }] } }),
    ts('Latency by probe', [t('sm_latency', 'Atlanta', { color: 'green' }), t('tempo_latency', 'Frankfurt', { color: 'yellow', scale: 2.6 }), t('fe_inp', 'Singapore', { color: 'blue', scale: 1.7 })], { w: 24, h: 9, options: { legend: { mode: 'table', calcs: ['mean', 'max'] } }, fieldConfig: { unit: 'ms' } }),
  ]),
}

const logsOverview = {
  uid: 'loki-overview',
  title: 'Logs Volume Overview',
  folderUid: 'logs-traces',
  tags: ['loki', 'logs'],
  owner: 'SRE',
  createdBy: 'sre-oncall',
  created: '2026-03-30',
  updated: '2026-11-17',
  time: { from: 'now-6h', to: 'now' },
  refresh: '30s',
  panels: layout([
    stat('Log lines / min', t('loki_lines', 'lines'), { w: 12, h: 5, options: { reduce: 'mean', colorMode: 'background-gradient' }, fieldConfig: { unit: 'short', decimals: 1, color: 'blue' } }),
    stat('Error lines', t('loki_errors', 'errors'), { w: 12, h: 5, options: { reduce: 'total', colorMode: 'background-gradient' }, fieldConfig: { unit: 'short', decimals: 0, color: 'red' } }),
    ts('Log volume by level', [t('loki_errors', 'error', { color: 'red', scale: 20 }), t('loki_lines', 'info', { color: 'green' })], { w: 24, h: 9, options: { legend: { mode: 'list' }, drawStyle: 'bars', stacking: 'normal' }, fieldConfig: { fillOpacity: 90 } }),
  ]),
}

const tracesOverview = {
  uid: 'tempo-overview',
  title: 'Service Traces Overview',
  folderUid: 'logs-traces',
  tags: ['tempo', 'traces'],
  owner: 'SRE',
  createdBy: 'sre-oncall',
  created: '2026-04-02',
  updated: '2026-11-03',
  time: { from: 'now-1h', to: 'now' },
  refresh: '30s',
  panels: layout([
    ts('Spans per second', t('tempo_spans', 'spans', { color: 'purple' }), { w: 12, options: { legend: { show: false } }, fieldConfig: { unit: 'short', fillOpacity: 20, gradientMode: 'opacity' } }),
    ts('Request latency', t('tempo_latency', 'p99', { color: 'orange' }), { w: 12, options: { legend: { show: false } }, fieldConfig: { unit: 'ms' } }),
    table('Slowest operations', [t('tempo_latency', 'POST /api/checkout'), t('sm_latency', 'GET /api/search', { scale: 0.6 }), t('k6_p95', 'POST /api/payments', { scale: 0.5 }), t('fe_inp', 'GET /api/accounts', { scale: 0.4 }), t('bank_card_auth_latency', 'POST /api/cards/auth', { scale: 0.7 })], { w: 24, h: 8, options: { calcs: ['mean', 'max', 'last'] }, fieldConfig: { unit: 'ms', decimals: 1 } }),
  ]),
}

const costDash = {
  uid: 'cloud-cost',
  title: 'Cloud Cost Overview',
  folderUid: 'cloud-cost',
  tags: ['cost', 'finops'],
  owner: 'Platform',
  createdBy: 'finops',
  created: '2026-05-01',
  updated: '2026-11-01',
  time: { from: 'now-7d', to: 'now' },
  refresh: '',
  panels: layout([
    stat('Spend (7 day run rate)', t('cost_daily', 'spend'), { w: 8, h: 5, options: { reduce: 'mean', colorMode: 'background-gradient' }, fieldConfig: { unit: 'currencyUSD', decimals: 1, color: 'purple' } }),
    stat('Projected monthly', t('cost_daily', 'monthly', { scale: 30 }), { w: 8, h: 5, options: { reduce: 'mean', colorMode: 'background-gradient' }, fieldConfig: { unit: 'currencyUSD', decimals: 1, color: 'blue' } }),
    gauge('Budget used', t('node_disk_used', 'budget'), { w: 8, h: 5, options: { reduce: 'last' }, fieldConfig: { unit: 'percent', decimals: 0, min: 0, max: 100, thresholds: [{ value: null, color: 'green' }, { value: 80, color: 'yellow' }, { value: 95, color: 'red' }] } }),
    ts('Daily spend', t('cost_daily', 'spend', { color: 'purple' }), { w: 24, h: 9, options: { legend: { show: false }, interpolation: 'smooth' }, fieldConfig: { unit: 'currencyUSD', fillOpacity: 20, gradientMode: 'opacity' } }),
  ]),
}

const weatherDash = {
  uid: 'weather-station',
  title: 'Weather Station',
  folderUid: 'weather',
  tags: ['weather', 'iot', 'demo'],
  owner: 'Grafana Labs',
  createdBy: 'grafana',
  created: '2026-01-10',
  updated: '2026-09-12',
  time: { from: 'now-2d', to: 'now' },
  refresh: '5m',
  panels: layout([
    stat('Current temperature', t('weather_temp', 'temp'), { w: 8, h: 6, options: { reduce: 'last', colorMode: 'background-gradient' }, fieldConfig: { unit: 'celsius', decimals: 1, thresholds: [{ value: null, color: 'blue' }, { value: 18, color: 'green' }, { value: 28, color: 'orange' }] } }),
    ts('Temperature', t('weather_temp', 'temperature', { color: 'orange' }), { w: 16, h: 6, options: { legend: { show: false }, interpolation: 'smooth' }, fieldConfig: { unit: 'celsius', fillOpacity: 25, gradientMode: 'opacity', lineWidth: 2 } }),
  ]),
}

const assistantHealth = {
  uid: 'assistant-service-health',
  title: 'Service health summary',
  folderUid: 'assistant',
  tags: ['ai', 'generated', 'slo'],
  owner: 'Grafana Labs',
  createdBy: 'assistant',
  created: '2026-11-20',
  updated: '2026-11-30',
  time: { from: 'now-6h', to: 'now' },
  refresh: '1m',
  panels: layout([
    text('### ✨ Generated by Grafana Assistant\nA quick health summary for the checkout service: throughput, latency and errors in one place.', { h: 3 }),
    stat('Throughput', t('bank_api_requests', 'req/s'), { w: 8, h: 5, options: { reduce: 'mean', colorMode: 'background-gradient' }, fieldConfig: { unit: 'reqps', decimals: 0, color: 'blue' } }),
    stat('p95 latency', t('tempo_latency', 'p95'), { w: 8, h: 5, options: { reduce: 'mean', colorMode: 'background-gradient' }, fieldConfig: { unit: 'ms', decimals: 0, color: 'purple' } }),
    stat('Errors', t('bank_api_errors', 'errors'), { w: 8, h: 5, options: { reduce: 'mean', colorMode: 'background' }, fieldConfig: { unit: 'reqps', decimals: 2, thresholds: [{ value: null, color: 'green' }, { value: 5, color: 'red' }] } }),
    ts('Requests vs errors', [t('bank_api_requests', 'requests', { color: 'green' }), t('bank_api_errors', 'errors ×100', { color: 'red', scale: 100 })], { w: 24, h: 8, options: { legend: { mode: 'list' } } }),
  ]),
}

const assistantLlm = {
  uid: 'assistant-llm-usage',
  title: 'LLM usage & latency',
  folderUid: 'assistant',
  tags: ['ai', 'generated', 'llm'],
  owner: 'Grafana Labs',
  createdBy: 'assistant',
  created: '2026-11-22',
  updated: '2026-11-29',
  time: { from: 'now-24h', to: 'now' },
  refresh: '5m',
  panels: layout([
    ts('Tokens per hour', t('ai_tokens', 'tokens', { color: 'purple' }), { w: 12, options: { legend: { show: false }, drawStyle: 'bars' }, fieldConfig: { unit: 'short', fillOpacity: 80 } }),
    ts('Completion latency', t('ai_latency', 'p50', { color: 'yellow' }), { w: 12, options: { legend: { show: false } }, fieldConfig: { unit: 'ms' } }),
  ]),
}

// The home dashboard is made of custom HTML-like panels.
const playHome = {
  uid: 'grafana-play-home',
  title: 'Grafana Play Home',
  folderUid: 'examples',
  tags: ['home', 'examples'],
  owner: 'Grafana Labs',
  createdBy: 'grafana',
  created: '2025-11-01',
  updated: '2026-11-30',
  time: { from: 'now-6h', to: 'now' },
  refresh: '',
  hideTimePicker: true,
  panels: [
    { id: 1, type: 'welcome', title: '', gridPos: { x: 0, y: 0, w: 24, h: 9 } },
    { id: 2, type: 'linktabs', title: '', transparent: true, gridPos: { x: 0, y: 9, w: 24, h: 3 } },
    { id: 3, type: 'featured', title: 'Featured Grafana Contributor', transparent: true, gridPos: { x: 0, y: 12, w: 6, h: 12 } },
    { id: 4, type: 'vizmonth', title: 'Visualization of the Month', transparent: true, gridPos: { x: 6, y: 12, w: 11, h: 12 } },
    {
      id: 5,
      type: 'contributors',
      title: '🏆 Top Community Contributors',
      description: 'Community members with the most merged pull requests across Grafana open source repositories.',
      links: [{ title: 'Contributor leaderboard', url: 'https://github.com/grafana/grafana/graphs/contributors' }],
      timeFrom: '30d',
      gridPos: { x: 17, y: 12, w: 7, h: 12 },
    },
    { id: 6, type: 'dashlist', title: '📊 Explore demo dashboards', options: { mode: 'featured' }, gridPos: { x: 0, y: 24, w: 12, h: 9 } },
    { id: 7, type: 'dashlist', title: '🕘 Recently viewed', options: { mode: 'recent' }, gridPos: { x: 12, y: 24, w: 12, h: 9 } },
  ],
}

export const DASHBOARDS = [
  playHome,
  bankingExecutive,
  bankingTransfers,
  bankingLoans,
  bankingFraud,
  bankingSupport,
  feVitals,
  feErrors,
  examplesTimeSeries,
  examplesStats,
  dbOverview('mysql-overview', 'MySQL Overview', ['mysql'], 'dba'),
  dbOverview('postgres-overview', 'PostgreSQL Overview', ['postgres'], 'dba'),
  k8sCluster,
  k6Results,
  synthetics,
  logsOverview,
  tracesOverview,
  costDash,
  weatherDash,
  assistantHealth,
  assistantLlm,
]

export const HOME_UID = 'grafana-play-home'

export const FEATURED_UIDS = ['banking-exec', 'k8s-cluster', 'fe-web-vitals', 'k6-results', 'mysql-overview', 'sm-summary', 'examples-timeseries', 'weather-station']

export function getDashboard(uid) {
  return DASHBOARDS.find((d) => d.uid === uid)
}

export function getFolder(uid) {
  return FOLDERS.find((f) => f.uid === uid)
}

export function dashboardUrl(d) {
  if (d.uid === HOME_UID) return '/'
  return `/d/${d.uid}/${slugify(d.title)}`
}

export function folderUrl(f) {
  return `/dashboards/f/${f.uid}/${slugify(f.title)}`
}

export function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function allTags() {
  const counts = new Map()
  for (const d of DASHBOARDS) for (const tg of d.tags) counts.set(tg, (counts.get(tg) || 0) + 1)
  return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([term, count]) => ({ term, count }))
}

export function allOwners() {
  return [...new Set(DASHBOARDS.map((d) => d.owner))].sort()
}

export { MINUTE }
