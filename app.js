// MetricH - app.js
// Frontend logic: query webhook, render KPIs, charts, tables, and history

// const WEBHOOK_URL = "https://hahernan.app.n8n.cloud/webhook/metrich-produccion";
const WEBHOOK_URL = "https://hahernan.app.n8n.cloud/webhook-test/metrich-produccion";

// const WEBHOOK_URL = "https://hahernan.app.n8n.cloud/webhook/26c1bbdf-d007-4784-a830-ad3ddaeb8a3d";
// const WEBHOOK_URL = "https://hahernan.app.n8n.cloud/webhook-test/26c1bbdf-d007-4784-a830-ad3ddaeb8a3d";

// Utilities
const fmt = {
  int(n) { if (n == null || isNaN(n)) return "—"; return Number(n).toLocaleString('es-ES'); },
  dec(n, d = 2) { if (n == null || isNaN(n)) return "—"; return Number(n).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }); },
  pct(n, d = 1) { if (n == null || isNaN(n)) return "—"; return `${(Number(n) * 100).toFixed(d)}%`; },
  date(s) { if (!s) return "—"; const dt = new Date(s); return isNaN(dt) ? s : dt.toLocaleDateString('es-ES'); }
};

// DOM refs
const els = {
  form: document.getElementById('query-form'),
  input: document.getElementById('query-input'),
  submit: document.getElementById('query-submit'),
  status: document.getElementById('status-msg'),
  loading: document.getElementById('loading-bar'),
  kpis: document.getElementById('kpi-cards'),
  kpi: {
    alcance: document.getElementById('kpi-alcance'),
    likes: document.getElementById('kpi-likes'),
    comentarios: document.getElementById('kpi-comentarios'),
    engagement: document.getElementById('kpi-engagement')
  },
  chartsSection: document.getElementById('charts-section'),
  tablesSection: document.getElementById('tables-section'),
  tResumen: document.querySelector('#table-resumen tbody'),
  tDetalle: document.querySelector('#table-detalle tbody'),
  historyList: document.getElementById('history-list'),
  clearHistory: document.getElementById('clear-history'),
  debugCard: document.getElementById('debug-card'),
  debugLocal: document.getElementById('debug-local'),
  debugRemote: document.getElementById('debug-remote'),
  debugToggle: document.getElementById('toggle-debug'),
};

// State
let charts = { alcanceTipo: null, evolucion: null };
let history = [];

function setStatus(message, kind = 'ok') {
  if (!els.status) return;
  els.status.hidden = !message;
  els.status.textContent = message || '';
  els.status.className = `status-msg ${kind}`;
}

function setLoading(isLoading) {
  if (!els.loading) return;
  els.loading.hidden = !isLoading;
  els.submit.disabled = isLoading;
}

// Debug helpers
function showDebug(localObj, remoteObj) {
  if (!els.debugCard) return;
  els.debugCard.hidden = false;
  if (els.debugLocal) {
    els.debugLocal.textContent = safeStringify(localObj, 2);
  }
  if (els.debugRemote) {
    els.debugRemote.textContent = safeStringify(remoteObj, 2);
  }
}

function safeStringify(obj, spaces = 2) {
  try { return JSON.stringify(obj, null, spaces); } catch { return String(obj); }
}

function saveHistory(query) {
  const key = 'metrich_history_v1';
  history = [query, ...history.filter(q => q !== query)].slice(0, 8);
  localStorage.setItem(key, JSON.stringify(history));
  renderHistory();
}

function loadHistory() {
  const key = 'metrich_history_v1';
  try {
    history = JSON.parse(localStorage.getItem(key)) || [];
  } catch { history = []; }
  renderHistory();
}

function renderHistory() {
  els.historyList.innerHTML = '';
  history.forEach((q, idx) => {
    const item = document.createElement('div');
    item.className = 'history-item';
    const btn = document.createElement('button');
    btn.textContent = q;
    btn.title = 'Volver a consultar';
    btn.addEventListener('click', () => {
      els.input.value = q;
      els.input.focus();
      submitQuery(q);
    });
    const del = document.createElement('button');
    del.setAttribute('aria-label', `Eliminar consulta ${idx+1}`);
    del.innerHTML = '✕';
    del.addEventListener('click', () => {
      history = history.filter(x => x !== q);
      localStorage.setItem('metrich_history_v1', JSON.stringify(history));
      renderHistory();
    });
    item.append(btn, del);
    els.historyList.appendChild(item);
  });
}

// Suggestions handler
function wireSuggestions() {
  document.querySelectorAll('.chip[data-suggest]').forEach(chip => {
    chip.addEventListener('click', () => {
      const text = chip.getAttribute('data-suggest');
      els.input.value = text;
      els.input.focus();
    });
  });
}

// Fetch webhook
async function callWebhook(query, signal) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const res = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json().catch(() => ({}));
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

// Renderers
function renderKPIs(payload) {
  // Try to derive top-level KPIs from either resumen or explicit fields
  const resumen = toArray(payload?.resumen_tipo);
  const detalle = toArray(payload?.post_detalle);

  const totalAlcance = sum(resumen.map(r => num(r.total_alcance))) || sum(detalle.map(r => num(r.Alcance)));
  const totalLikes = sum(resumen.map(r => num(r.total_likes))) || sum(detalle.map(r => num(r.Likes)));
  const totalComentarios = sum(resumen.map(r => num(r.total_comentarios))) || sum(detalle.map(r => num(r.Comentarios)));
  const totalEngagement = sum(resumen.map(r => num(r.total_engagement))) || sum(detalle.map(r => num(r.Engagement)));

  els.kpi.alcance.textContent = fmt.int(totalAlcance);
  els.kpi.likes.textContent = fmt.int(totalLikes);
  els.kpi.comentarios.textContent = fmt.int(totalComentarios);
  els.kpi.engagement.textContent = fmt.int(totalEngagement);

  els.kpis.hidden = false;
}

function renderResumenTable(rows) {
  els.tResumen.innerHTML = '';
  rows.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${esc(r.tipo)}</td>
      <td>${fmt.int(r.count)}</td>
      <td>${fmt.int(r.total_alcance)}</td>
      <td>${fmt.int(r.total_likes)}</td>
      <td>${fmt.int(r.total_comentarios)}</td>
      <td>${fmt.int(r.total_shares)}</td>
      <td>${fmt.int(r.total_engagement)}</td>
      <td>${fmt.int(r.avg_alcance)}</td>
      <td>${fmt.int(r.avg_likes)}</td>
      <td>${fmt.int(r.avg_comentarios)}</td>
      <td>${fmt.int(r.avg_shares)}</td>
      <td>${fmt.int(r.avg_engagement)}</td>
      <td>${esc(r.fecha_reporte || '')}</td>
    `;
    els.tResumen.appendChild(tr);
  });
}

function renderDetalleTable(rows) {
  els.tDetalle.innerHTML = '';
  rows.forEach(r => {
    const tr = document.createElement('tr');
    const link = r.Link || r.link || '';
    const linkHtml = link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Abrir</a>` : '—';
    tr.innerHTML = `
      <td>${fmt.date(r.Fecha || r.fecha)}</td>
      <td>${esc(r.Tipo || r.tipo || '')}</td>
      <td>${fmt.int(r.Alcance || r.alcance)}</td>
      <td>${fmt.int(r.Likes || r.likes)}</td>
      <td>${fmt.int(r.Comentarios || r.comentarios)}</td>
      <td>${fmt.int(r.Shares || r.shares)}</td>
      <td>${fmt.int(r.Engagement || r.engagement)}</td>
      <td>${linkHtml}</td>
      <td>${esc(r.ID || r.id || '')}</td>
    `;
    els.tDetalle.appendChild(tr);
  });
}

function ensureCharts() {
  const ctxBar = document.getElementById('chart-alcance-tipo');
  const ctxLine = document.getElementById('chart-evolucion');
  if (charts.alcanceTipo) charts.alcanceTipo.destroy();
  if (charts.evolucion) charts.evolucion.destroy();
  charts.alcanceTipo = new Chart(ctxBar, { type: 'bar', data: { labels: [], datasets: [{ label: 'Alcance', data: [], backgroundColor: '#2f7af8' }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { ticks: { callback: v => v.toLocaleString('es-ES') }}}}});
  charts.evolucion = new Chart(ctxLine, { type: 'line', data: { labels: [], datasets: [{ label: 'Alcance', data: [], borderColor: '#2f7af8', backgroundColor: 'rgba(47,122,248,0.25)', fill: true, tension: 0.35 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { ticks: { callback: v => v.toLocaleString('es-ES') }}}}});
}

function renderCharts(payload) {
  const resumen = toArray(payload?.resumen_tipo);
  const detalle = toArray(payload?.post_detalle);

  // Bar: alcance por tipo (from resumen)
  const labelsBar = resumen.map(r => r.tipo || r.Tipo || '—');
  const dataBar = resumen.map(r => num(r.total_alcance || r.totalAlcance));
  charts.alcanceTipo.data.labels = labelsBar;
  charts.alcanceTipo.data.datasets[0].data = dataBar;
  charts.alcanceTipo.update();

  // Line: evolucion temporal (from detalle by date)
  const byDate = groupSum(detalle, x => (x.Fecha || x.fecha || '').slice(0, 10), x => num(x.Alcance || x.alcance));
  const dates = Object.keys(byDate).sort();
  const vals = dates.map(d => byDate[d]);
  charts.evolucion.data.labels = dates.map(d => fmt.date(d));
  charts.evolucion.data.datasets[0].data = vals;
  charts.evolucion.update();

  document.getElementById('charts-section').hidden = false;
}

function renderTables(payload) {
  const resumen = toArray(payload?.resumen_tipo);
  const detalle = toArray(payload?.post_detalle);
  renderResumenTable(resumen);
  renderDetalleTable(detalle);
  document.getElementById('tables-section').hidden = !(resumen.length || detalle.length);
}

// Helpers
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c])); }
function toArray(v) { if (!v) return []; return Array.isArray(v) ? v : [v]; }
function num(x) { const n = Number(String(x).replace(/[^0-9.-]/g, '')); return isNaN(n) ? 0 : n; }
function sum(arr) { return arr.reduce((a,b)=>a+b,0); }
function groupSum(arr, keyFn, valFn) { return arr.reduce((acc, item) => { const k = keyFn(item) || '—'; acc[k] = (acc[k]||0) + (valFn(item)||0); return acc; }, {}); }

// Normalize payloads from webhook: accept object or [object], and some common wrappers
function normalizePayload(data) {
  // If response is an array with one element, unwrap it
  let obj = Array.isArray(data) ? (data[0] ?? {}) : (data || {});
  // Some nodes might wrap under { output: {..} } or { data: {..} }
  if (obj && typeof obj === 'object') {
    if (obj.output && typeof obj.output === 'object') obj = obj.output;
    if (obj.data && typeof obj.data === 'object') obj = obj.data;
    // n8n function/execute style: { context, item: { json: {...} }, params }
    if (obj.item && typeof obj.item === 'object' && typeof obj.item.json === 'object') {
      obj = obj.item.json;
    }
  }
  // Ensure arrays exist
  const resumen = toArray(obj.resumen_tipo);
  const detalle = toArray(obj.post_detalle);
  return { resumen_tipo: resumen, post_detalle: detalle };
}

async function submitQuery(q) {
  const query = (q ?? els.input.value ?? '').trim();
  if (!query) return;
  setStatus('Consultando…', 'ok');
  setLoading(true);
  try {
    // Always show a static local sample for validation
    const localSample = [ { my_field_1: 'value', my_field_2: 1 } ];
    const data = await callWebhook(query);
    showDebug(localSample, data);

    const payload = normalizePayload(data);
    // Basic schema detection
    const resumen = toArray(payload?.resumen_tipo);
    const detalle = toArray(payload?.post_detalle);

    if (!resumen.length && !detalle.length) {
      setStatus('No se encontraron datos para la consulta. Ajusta tu pregunta e inténtalo de nuevo.', 'warn');
    } else {
      setStatus('Consulta completada', 'ok');
    }

    if (resumen.length || detalle.length) {
      ensureCharts();
      renderKPIs(payload);
      renderCharts(payload);
      renderTables(payload);
    }
    saveHistory(query);
  } catch (err) {
    console.error(err);
    // Show error in debug panel as well
    const localSample = [ { my_field_1: 'value', my_field_2: 1 } ];
    showDebug(localSample, { error: String(err && err.message || err), name: err && err.name });
    setStatus('Error al consultar el servicio. Verifica tu conexión o inténtalo más tarde.', 'err');
  } finally {
    setLoading(false);
  }
}

function wireForm() {
  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    submitQuery();
  });
}

function wireHistoryClear() {
  els.clearHistory.addEventListener('click', () => {
    if (confirm('¿Borrar historial de consultas?')) {
      history = [];
      localStorage.setItem('metrich_history_v1', JSON.stringify(history));
      renderHistory();
    }
  });
}

function init() {
  document.getElementById('year').textContent = new Date().getFullYear();
  wireForm();
  wireSuggestions();
  wireHistoryClear();
  if (els.debugToggle && els.debugCard) {
    els.debugToggle.addEventListener('click', () => {
      const hidden = els.debugCard.getAttribute('data-collapsed') === 'true';
      els.debugCard.setAttribute('data-collapsed', hidden ? 'false' : 'true');
      // Toggle visibility of body
      const body = els.debugCard.querySelector('.card-body');
      if (body) body.style.display = hidden ? '' : 'none';
      els.debugToggle.textContent = hidden ? 'Ocultar' : 'Mostrar';
    });
    // Start visible and expanded on first load
    els.debugCard.hidden = false;
    els.debugCard.setAttribute('data-collapsed', 'false');
  }
  loadHistory();
}

document.addEventListener('DOMContentLoaded', init);
