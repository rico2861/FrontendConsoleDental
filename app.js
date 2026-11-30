// ═══ DENTAL — Console SaaS (frontend admin, responsive) ═══════════════
const $app = document.getElementById('app')
const ATOK = () => localStorage.getItem('dl_admin') || ''
// Cache persistant : la dernière vue s'affiche instantanément au retour, puis se rafraîchit.
const LS = {
  get: k => { try { return JSON.parse(localStorage.getItem('dlc_' + k)) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem('dlc_' + k, JSON.stringify(v)) } catch {} },
  del: k => { try { localStorage.removeItem('dlc_' + k) } catch {} }
}
const api = async (p, body, method) => {
  const h = { 'Content-Type': 'application/json' }
  if (ATOK()) h.Authorization = 'Bearer ' + ATOK()
  const r = await fetch((window.DL_API || '') + '/admin/api' + p, { method: method || (body ? 'POST' : 'GET'), credentials: 'include', headers: h, body: body ? JSON.stringify(body) : undefined })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) {
    if (r.status === 401 && p !== '/login' && p !== '/bootstrap') { localStorage.removeItem('dl_admin'); ME = null; renderLoginCard('Session expirée, reconnectez-vous.') }
    throw Object.assign(new Error(j.error || 'Erreur'), { status: r.status, code: j.code })
  }
  if (method || body) { CACHE.clinics = null; CACHE.overview = null; LS.del('clinics'); LS.del('overview') }  // invalidation après mutation
  return j
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const toast = (m, bad) => { const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = m; document.getElementById('toast').appendChild(t); setTimeout(() => t.remove(), 3200) }
const money = (n, c = 'HTG') => (n == null ? '—' : new Intl.NumberFormat('fr-FR').format(n) + ' ' + c)
const D = s => s ? new Date(s).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
const DT = s => s ? D(s) + ' ' + new Date(s).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '—'
const payMethodL = m => ({ moncash: 'MonCash', nowpayments: 'Crypto', virement: 'Virement', free: 'Offert', trial: 'Essai' }[m] || m || '—')
const rel = s => { if (!s) return ''; const d = (Date.now() - new Date(s)) / 1000; if (d < 60) return 'à l\'instant'; if (d < 3600) return Math.floor(d / 60) + ' min'; if (d < 86400) return Math.floor(d / 3600) + ' h'; return Math.floor(d / 86400) + ' j' }
const daysTo = s => Math.ceil((new Date(s) - Date.now()) / 86400000)
const STAT = { trial: ['Essai', 'b-trial'], active: ['Actif', 'b-active'], grace: ['Grâce', 'b-grace'], expired: ['Expiré', 'b-expired'], suspended: ['Suspendu', 'b-suspended'], none: ['—', 'b-none'],
  confirmed: ['Confirmé', 'b-active'], pending: ['En attente', 'b-grace'], rejected: ['Rejeté', 'b-expired'], failed: ['Échoué', 'b-expired'] }
const payBadge = s => badge(s)                                   // statut paiement direct
const txCell = p => `<code>${esc(p.ref || '—')}</code>${p.moncash_transaction_id ? `<div class="faint" style="font-size:11px">MonCash&nbsp;${esc(p.moncash_transaction_id)}</div>` : p.reference && p.method !== 'moncash' ? `<div class="faint" style="font-size:11px">${esc(p.reference)}</div>` : ''}`
const badge = s => { const [l, c] = STAT[s] || [s, 'b-none']; return `<span class="badge ${c}">${l}</span>` }
const IC = {
  overview: '<path d="M3 13h8V3H3zM13 21h8V3h-8zM3 21h8v-6H3z"/>', clinics: '<path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-3M9 9v.01M9 13v.01M9 17v.01"/>',
  pay: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>', backup: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/>',
  journal: '<path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/>', logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
}
const svg = k => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`

let ME = null

// ─── Connexion ───────────────────────────────────────────────────────────────
function loginView(msg) {
  renderLoginCard(msg)
  // Première mise en route : aucun admin → formulaire d'amorçage (code à usage unique).
  api('/state').then(s => { if (s && s.needs_bootstrap) renderBootstrapCard() }).catch(() => {})
}
function pwEye(inId, eyeId) {
  document.getElementById(eyeId).onclick = () => {
    const i = document.getElementById(inId), show = i.type === 'password'
    i.type = show ? 'text' : 'password'; document.getElementById(eyeId).textContent = show ? 'Masquer' : 'Afficher'; i.focus()
  }
}
function renderLoginCard(msg) {
  $app.innerHTML = `<div class="login"><div class="login-card">
    <div class="mark">D</div>
    <h2 style="margin:16px 0 2px;font-size:20px;letter-spacing:-.4px">Console Dental Assist</h2>
    <p class="muted" style="margin:0 0 6px;font-size:13.5px">Administration des abonnements</p>
    <div id="le" class="err" style="display:${msg ? 'block' : 'none'}">${esc(msg || '')}</div>
    <div class="field"><label>E-mail</label><input id="lm" type="email" autocomplete="username"></div>
    <div class="field"><label>Mot de passe</label>
      <div class="pw-wrap"><input id="lp" type="password" autocomplete="current-password"><button type="button" class="pw-eye" id="lp-eye">Afficher</button></div></div>
    <button class="btn block" id="lb" style="margin-top:6px">Se connecter</button>
  </div></div>`
  const go = async () => {
    const b = document.getElementById('lb'); b.disabled = true
    try { const r = await api('/login', { email: lm.value.trim(), password: lp.value }); if (r.token) localStorage.setItem('dl_admin', r.token); location.hash = '#/'; start() }
    catch (e) { const le = document.getElementById('le'); le.textContent = e.message; le.style.display = 'block'; b.disabled = false }
  }
  lb.onclick = go
  lp.onkeydown = e => { if (e.key === 'Enter') go() }
  lm.onkeydown = e => { if (e.key === 'Enter') go() }
  pwEye('lp', 'lp-eye')
}
function renderBootstrapCard() {
  $app.innerHTML = `<div class="login"><div class="login-card">
    <div class="mark">D</div>
    <h2 style="margin:16px 0 2px;font-size:20px;letter-spacing:-.4px">Créer l'administrateur</h2>
    <p class="muted" style="margin:0 0 6px;font-size:13.5px">Première mise en route — saisissez le code affiché dans les logs du serveur (BOOT-…).</p>
    <div id="be" class="err" style="display:none"></div>
    <div class="field"><label>E-mail</label><input id="bm" type="email" autocomplete="username" placeholder="admin@dentalassist.ht"></div>
    <div class="field"><label>Mot de passe (10 caractères min.)</label>
      <div class="pw-wrap"><input id="bp" type="password" autocomplete="new-password"><button type="button" class="pw-eye" id="bp-eye">Afficher</button></div></div>
    <div class="field"><label>Code d'amorçage</label><input id="bt" placeholder="BOOT-…"></div>
    <button class="btn block" id="bb" style="margin-top:6px">Créer et se connecter</button>
    <p class="muted" style="font-size:12.5px;margin-top:12px">Déjà un compte ? <a href="#" id="b-back">Se connecter</a></p>
  </div></div>`
  const go = async () => {
    const b = document.getElementById('bb'); b.disabled = true
    try { const r = await api('/bootstrap', { email: bm.value.trim(), password: bp.value, token: bt.value.trim() }); if (r.token) localStorage.setItem('dl_admin', r.token); location.hash = '#/'; start() }
    catch (e) { const be = document.getElementById('be'); be.textContent = e.message; be.style.display = 'block'; b.disabled = false }
  }
  bb.onclick = go
  bt.onkeydown = e => { if (e.key === 'Enter') go() }
  pwEye('bp', 'bp-eye')
  document.getElementById('b-back').onclick = e => { e.preventDefault(); renderLoginCard() }
}

// ─── Coquille ────────────────────────────────────────────────────────────────
const NAV = [['/', 'overview', 'Vue globale'], ['/clinics', 'clinics', 'Cliniques'], ['/payments', 'pay', 'Paiements'], ['/backups', 'backup', 'Sauvegardes'], ['/journal', 'journal', 'Journal'], ['/settings', 'settings', 'Paramètres']]
function shell(active, body) {
  const links = NAV.map(([h, ic, l]) => `<a href="#${h}" class="${active === h ? 'on' : ''}">${svg(ic)}<span>${l}</span></a>`).join('')
  $app.innerHTML = `<div class="shell">
    <nav class="rail"><div class="brand"><span class="mark" style="width:28px;height:28px;font-size:14px;border-radius:8px">D</span><span>Dental Assist</span></div>
      ${links}<div class="spacer"></div><a href="#" id="logout">${svg('logout')}<span>Déconnexion</span></a>
      <div class="who">${esc(ME?.email || '')}</div></nav>
    <main class="main"><div class="topbar"><span class="mark">D</span> Console Dental Assist</div><div id="view">${body}</div></main></div>`
  document.getElementById('logout').onclick = async e => { e.preventDefault(); try { await api('/logout', {}) } catch {} localStorage.removeItem('dl_admin'); ME = null; location.hash = ''; start() }
}
const h = (title, sub, actions = '') => `<div class="page-h"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="actions">${actions}</div></div>`

// ─── Vue globale ─────────────────────────────────────────────────────────────
const CACHE = { overview: LS.get('overview'), clinics: LS.get('clinics') }
const mlab = m => new Date(m + '-01T00:00:00').toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '')
const alertRow = (dot, ti, me, href) => `<a class="row" href="${href || '#'}" style="text-decoration:none;color:inherit"><span class="dot" style="background:${dot}"></span><div class="gro"><div class="ti">${ti}</div><div class="me">${me}</div></div></a>`
function bars(data, color, fmt) {
  const max = Math.max(1, ...data.map(d => d.v))
  return `<div class="chart">${data.map(d => `<div class="bcol"><div class="bwrap"><div class="bar" style="height:${Math.round(d.v / max * 100)}%;background:${color}"><span class="btip">${fmt(d.v)}</span></div></div><div class="blab">${d.k}</div></div>`).join('')}</div>`
}
function renderOverview(o) {
  const c = o.counts
  const totalRev = (o.revenue || []).reduce((s, r) => s + r.t, 0)
  const rsA = o.revenueSeries || [], ssA = o.signupsSeries || []
  const curRev = rsA.length ? rsA[rsA.length - 1].t : 0, prevRev = rsA.length > 1 ? rsA[rsA.length - 2].t : 0
  const trend = (cur, prev) => {
    if (prev === 0) return cur > 0 ? `<span class="trend up">nouveau</span>` : ''
    const p = Math.round((cur - prev) / prev * 100), s = p > 0 ? 'up' : p < 0 ? 'down' : 'flat'
    return `<span class="trend ${s}">${p > 0 ? '+' : ''}${p}%</span>`
  }
  const kpi = (lab, val, sub, { cls = '', tr = '' } = {}) => `<div class="kpi ${cls}"><div class="lab">${lab}</div><div class="val tnum">${val}</div><div class="sub">${sub || ''} ${tr}</div></div>`
  const alerts = []
  o.pendingPayments.forEach(p => alerts.push(alertRow('var(--warn)', `Virement à confirmer — ${esc(p.clinic_name)}`, `${money(p.amount, p.currency)} · ${p.plan === '1y' ? '1 an' : '1 mois'} · ${rel(p.created_at)}`, '#/payments')))
  o.expiringSoon.forEach(c2 => alerts.push(alertRow('var(--trial)', `Expire bientôt — ${esc(c2.name)}`, `dans ${daysTo(c2.period_end)} j (${D(c2.period_end)})`, `#/clinic/${c2.id}`)))
  o.seatsFull.forEach(s => alerts.push(alertRow('var(--bad)', `Sièges pleins — ${esc(s.name)}`, `${s.hosts_used}/${s.seats} postes`, `#/clinic/${s.id}`)))
  const feed = o.recentEvents.slice(0, 20).map(e => `<div class="row"><span class="dot" style="background:${evColor(e.type)}"></span><div class="gro"><div class="ti">${evLabel(e.type)} <small>${esc(e.clinic_name || '')}</small></div><div class="me">${rel(e.created_at)}</div></div></div>`).join('') || '<div class="empty">Aucune activité</div>'
  const seg = [['active', c.active, 'var(--ok)', 'Actifs'], ['trial', c.trial, 'var(--trial)', 'Essais'], ['grace', c.grace, 'var(--warn)', 'Grâce'], ['expired', c.expired, 'var(--bad)', 'Expirés'], ['suspended', c.suspended, 'var(--faint)', 'Suspendus']]
  const segTotal = Math.max(1, seg.reduce((s, x) => s + (x[1] || 0), 0))
  const statusBar = `<div class="segbar">${seg.map(([k, n, col]) => (n ? `<span style="width:${n / segTotal * 100}%;background:${col}" title="${k}: ${n}"></span>` : '')).join('')}</div>
    <div class="segleg">${seg.map(([k, n, col, l]) => `<span><i style="background:${col}"></i>${l} <b>${n || 0}</b></span>`).join('')}</div>`
  return h('Vue globale', 'Tout ce qui transite sur la plateforme, en temps réel') + `
    <div class="grid k4 mb">
      ${kpi('Clients actifs', c.active || 0, `sur ${c.total} clinique(s)`, { cls: 'accent' })}
      ${kpi('Revenu ce mois', money(o.revenueMonth || 0, o.currency), 'vs mois dernier', { tr: trend(curRev, prevRev) })}
      ${kpi('Revenu cumulé', money(totalRev, o.currency), 'confirmé')}
      ${kpi('Revenu mensuel (MRR)', money(o.mrr, o.currency), `conversion ${o.conversion || 0}%`)}
    </div>
    <div class="grid k2 mb">
      <div class="card"><div class="sect-h"><h3>Revenus — 6 mois</h3><span class="count">${money(o.revenueMonth || 0, o.currency)} ce mois</span></div>${bars((o.revenueSeries || []).map(r => ({ k: mlab(r.m), v: r.t })), 'var(--accent)', v => money(v, o.currency))}</div>
      <div class="card"><div class="sect-h"><h3>Nouveaux clients — 6 mois</h3><span class="count">${(o.signupsSeries || []).reduce((s, r) => s + r.n, 0)} au total</span></div>${bars((o.signupsSeries || []).map(r => ({ k: mlab(r.m), v: r.n })), 'var(--trial)', v => v + (v > 1 ? ' clients' : ' client'))}</div>
    </div>
    <div class="card mb"><div class="sect-h"><h3>Répartition des cliniques</h3><span class="count">${c.total}</span></div>${statusBar}</div>
    <div class="grid k2b">
      <div class="card"><div class="sect-h"><h3>À traiter</h3><span class="count">${alerts.length}</span></div><div class="list">${alerts.join('') || '<div class="empty">Rien à signaler</div>'}</div></div>
      <div class="card"><div class="sect-h"><h3>Activité récente</h3><span class="count">${o.recentEvents.length}</span></div><div class="list scroll">${feed}</div></div>
    </div>`
}
function skelOverview() { return h('Vue globale', 'Chargement…') + `<div class="grid k4 mb">${'<div class="kpi skel-b"></div>'.repeat(4)}</div><div class="grid k2 mb">${'<div class="card skel-b" style="height:180px"></div>'.repeat(2)}</div><div class="card skel-b" style="height:150px"></div>` }
async function overview() {
  shell('/', CACHE.overview ? renderOverview(CACHE.overview) : skelOverview())
  try { const o = await api('/overview'); CACHE.overview = o; LS.set('overview', o); shell('/', renderOverview(o)) } catch (e) { err(e) }
}
const evColor = t => /revoke|suspend|reject|fail/.test(t) ? 'var(--bad)' : /payment_conf|renew|activation|reinstate|free_granted|access_granted/.test(t) ? 'var(--ok)' : /payment_created|backup/.test(t) ? 'var(--warn)' : 'var(--faint)'
const evLabel = t => ({ clinic_created: 'Nouvelle clinique', activation: 'Poste activé', check: 'Contrôle en ligne', renew: 'Clé renouvelée', payment_created: 'Paiement enregistré', payment_confirmed: 'Paiement confirmé', payment_rejected: 'Paiement rejeté', revoke: 'Licence révoquée', suspend: 'Clinique suspendue', reinstate: 'Clinique réactivée', access_granted: 'Accès accordé', free_granted: 'Plan gratuit accordé', backup: 'Sauvegarde', updated: 'Mise à jour' }[t] || t)

// ─── Cliniques ───────────────────────────────────────────────────────────────
function renderClinics(rows) {
  const body = rows.map(c => {
    const st = c.status === 'suspended' ? 'suspended' : c.effective
    return `<tr class="click" data-go="#/clinic/${c.id}"><td><b>${esc(c.name)}</b><div class="faint" style="font-size:12px">${esc(c.email)}</div></td>
      <td>${badge(st)}</td><td>${c.plan === '1y' ? '1 an' : c.plan === '1m' ? '1 mois' : c.plan || '—'}</td>
      <td class="num tnum">${c.hosts_used || 0}/${c.seats || 0}</td>
      <td class="tnum">${c.period_end ? D(c.period_end) : '—'}</td>
      <td class="tnum">${c.last_backup ? rel(c.last_backup) : '<span class="faint">jamais</span>'}</td></tr>`
  }).join('') || '<tr><td colspan="6" class="empty">Aucune clinique</td></tr>'
  shell('/clinics', h('Cliniques', `${rows.length} abonné(s)`, `<button class="btn" id="newc">+ Nouvelle clinique</button>`) + `
    <div class="card ov-table"><table class="tbl"><thead><tr><th>Clinique</th><th>Statut</th><th>Formule</th><th>Postes</th><th>Fin d’abonnement</th><th>Dernière sauvegarde</th></tr></thead><tbody>${body}</tbody></table></div>`)
  document.getElementById('newc').onclick = newClinicModal
  $app.querySelectorAll('[data-go]').forEach(tr => tr.onclick = () => location.hash = tr.dataset.go)
}
function skelList() { return h('Cliniques', 'Chargement…') + `<div class="card skel-b" style="height:280px"></div>` }
async function clinics() {
  if (CACHE.clinics) renderClinics(CACHE.clinics); else shell('/clinics', skelList())
  try { const rows = await api('/clinics'); CACHE.clinics = rows; LS.set('clinics', rows); renderClinics(rows) } catch (e) { err(e) }
}

// ─── Fiche clinique ──────────────────────────────────────────────────────────
let TAB = 'hosts'
async function clinicDetail(id) {
  shell('/clinics', '<div class="muted">Chargement…</div>')
  const d = await api('/clinics/' + id)
  const c = d.clinic, st = c.status === 'suspended' ? 'suspended' : d.effective
  const color = c.brand_color || '#0f766e'
  const chip = (l, v) => `<span class="chip">${l} <b>${v}</b></span>`
  const suspended = c.status === 'suspended'
  const head = `<div class="detail-h">
      <div class="avatar" style="background:${esc(color)}">${esc((c.display_name || c.name || 'D')[0])}</div>
      <div><h1>${esc(c.display_name || c.name)}</h1>
        <div class="chips">${badge(st)} ${chip('ID', `<code>${c.id}</code>`)} ${chip('Code', `<code>${esc(c.activation_code || '—')}</code> <button class="copy" data-copy="${esc(c.activation_code || '')}">copier</button>`)}
          ${chip('Formule', d.subscription ? (d.subscription.plan === '1y' ? '1 an' : d.subscription.plan === '1m' ? '1 mois' : 'essai') : '—')}
          ${chip('Postes', `${d.hosts.filter(x => x.status === 'active').length}/${d.subscription?.seats || 0}`)}
          ${chip('Échéance', D(d.subscription?.period_end))}</div>
        <div class="muted" style="font-size:12.5px;margin-top:7px">${[c.email, c.phone, c.city, c.address].filter(Boolean).map(esc).join('  ·  ') || 'Aucune coordonnée'}</div></div>
      <div class="actions">
        <button class="btn" id="a-pay">Enregistrer un paiement</button>
        <button class="btn sec" id="a-grant">Donner accès</button>
        <button class="btn sec" id="a-free">Plan gratuit</button>
        <button class="btn sec" id="a-key">Générer une clé</button>
        <button class="btn sec" id="a-brand">Personnaliser</button>
        <button class="btn sec" id="a-rpw">Réinit. mot de passe</button>
        ${suspended ? '<button class="btn sec" id="a-reinstate">Réactiver</button>' : '<button class="btn danger" id="a-suspend">Suspendre</button>'}
      </div></div>`
  const tabBtn = (k, l, n) => `<button class="${TAB === k ? 'on' : ''}" data-tab="${k}">${l}${n != null ? ` (${n})` : ''}</button>`
  const tabs = `<div class="tabs">${tabBtn('hosts', 'Postes', d.hosts.length)}${tabBtn('licenses', 'Licences', d.licenses.length)}${tabBtn('payments', 'Paiements', d.payments.length)}${tabBtn('backups', 'Sauvegardes', d.backups.length)}${tabBtn('events', 'Journal', d.events.length)}</div>`
  shell('/clinics', `<a href="#/clinics" class="muted" style="text-decoration:none;font-size:13px">Retour aux cliniques</a>` + head + tabs + `<div class="card ov-table" id="tabc">${tabContent(d)}</div>`)

  $app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { TAB = b.dataset.tab; $app.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === b)); document.getElementById('tabc').innerHTML = tabContent(d) })
  wireCopy()
  document.getElementById('a-pay').onclick = () => payModal(c)
  document.getElementById('a-grant').onclick = () => grantModal(c)
  document.getElementById('a-free').onclick = () => freeModal(c)
  document.getElementById('a-key').onclick = () => keyModal(c)
  document.getElementById('a-brand').onclick = () => brandModal(c, d.subscription)
  document.getElementById('a-rpw').onclick = async () => { if (!confirm('Réinitialiser le mot de passe du compte clinique ?')) return; const r = await api(`/clinics/${c.id}/reset-password`, {}); showSecret('Nouveau mot de passe du compte clinique (' + esc(r.email) + ')', r.password) }
  document.getElementById('a-suspend') && (document.getElementById('a-suspend').onclick = () => suspendModal(c))
  document.getElementById('a-reinstate') && (document.getElementById('a-reinstate').onclick = async () => { await api(`/clinics/${c.id}/reinstate`, {}); toast('Clinique réactivée'); clinicDetail(id) })
  // actions dans les onglets
  $app.addEventListener('click', async e => {
    const rv = e.target.closest('[data-revoke]'); if (rv) { if (!confirm('Révoquer cette licence ? Le poste sera bloqué à son prochain contrôle en ligne.')) return; await api(`/licenses/${rv.dataset.revoke}/revoke`, { reason: 'révoquée depuis la console' }); toast('Licence révoquée'); clinicDetail(id) }
    const cf = e.target.closest('[data-confirm]'); if (cf) { await api(`/payments/${cf.dataset.confirm}/confirm`, {}); toast('Paiement confirmé, abonnement prolongé'); clinicDetail(id) }
    const rj = e.target.closest('[data-reject]'); if (rj) { await api(`/payments/${rj.dataset.reject}/reject`, {}); toast('Paiement rejeté'); clinicDetail(id) }
    const vf = e.target.closest('[data-verify]'); if (vf) { const r = await api(`/payments/${vf.dataset.verify}/verify-moncash`, {}); toast(r.status === 'confirmed' ? 'Confirmé' : 'En attente côté MonCash'); clinicDetail(id) }
  }, { once: true })
}
function tabContent(d) {
  const T = { hosts, licenses: lics, payments: pays, backups: baks, events: evs }
  return T[TAB](d)
}
const hosts = d => d.hosts.length ? table(['Poste', 'Empreinte', 'Version', 'Statut', 'Dernier contact'],
  d.hosts.map(x => [esc(x.hostname || '—'), `<code>${esc(x.fingerprint.slice(0, 12))}</code>`, esc(x.app_version || '—'), x.status === 'active' ? badge('active') : badge('revoked'), x.last_seen_at ? rel(x.last_seen_at) : '<span class="faint">jamais</span>'])) : empty('Aucun poste activé')
const lics = d => d.licenses.length ? table(['Licence', 'Formule', 'Émise', 'Expire', 'État', ''],
  d.licenses.map(l => [`<code>${l.lid.slice(0, 8)}</code>`, l.plan === '1y' ? '1 an' : l.plan === '1m' ? '1 mois' : 'essai', D(l.issued_at), D(l.expires_at), l.revoked ? badge('revoked') : badge('active'), l.revoked ? '' : `<button class="btn sm danger" data-revoke="${l.lid}">Révoquer</button>`])) : empty('Aucune licence émise')
const pays = d => d.payments.length ? table(['Date', 'Méthode', 'Formule', 'Montant', 'Référence', 'Statut', ''],
  d.payments.map(p => [DT(p.created_at), payMethodL(p.method), p.plan === '1y' ? '1 an' : '1 mois', money(p.amount, p.currency), txCell(p), payBadge(p.status),
    `${p.proof_url ? `<button class="btn sm sec" data-proof="${p.id}">Preuve</button> ` : ''}${p.status === 'pending' ? `${p.method === 'moncash' ? `<button class="btn sm sec" data-verify="${p.id}">Vérifier</button> ` : ''}<button class="btn sm" data-confirm="${p.id}">Confirmer</button> <button class="btn sm ghost" data-reject="${p.id}">Rejeter</button>` : ''}`])) : empty('Aucun paiement')
const baks = d => d.backups.length ? table(['Date', 'Taille', 'Vérifiée', 'Emplacement'],
  d.backups.map(b => [D(b.created_at) + ' ' + new Date(b.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), b.size_bytes ? (b.size_bytes / 1048576).toFixed(1) + ' Mo' : '—', b.verified ? badge('ok') : badge('bad'), `<code>${esc(b.location || '—')}</code>`])) : empty('Aucune sauvegarde reçue')
const evs = d => d.events.length ? `<div class="list">${d.events.map(e => `<div class="row"><span class="dot" style="background:${evColor(e.type)}"></span><div class="gro"><div class="ti">${evLabel(e.type)}</div><div class="me">${rel(e.created_at)} — ${esc(JSON.stringify(e.data).slice(0, 80))}</div></div></div>`).join('')}</div>` : empty('Journal vide')
const table = (cols, rows) => `<table class="tbl"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i === 3 && /^\d/.test(String(c)) ? ' class="num"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`
const empty = m => `<div class="empty">${m}</div>`

// ─── Autres vues ─────────────────────────────────────────────────────────────
async function payments() {
  shell('/payments', '<div class="muted">Chargement…</div>')
  const all = await api('/payments')
  const row = p => `<tr><td><b>${esc(p.clinic_name)}</b></td><td>${DT(p.created_at)}</td><td>${payMethodL(p.method)}</td><td>${p.plan === '1y' ? '1 an' : '1 mois'}</td><td class="num tnum">${money(p.amount, p.currency)}</td><td>${txCell(p)}</td><td>${payBadge(p.status)}</td><td>${p.proof_url ? `<button class="btn sm sec" data-proof="${p.id}">Preuve</button> ` : ''}${p.status === 'pending' ? `${p.method === 'moncash' ? `<button class="btn sm sec" data-verify="${p.id}">Vérifier MonCash</button> ` : ''}<button class="btn sm" data-confirm="${p.id}">Confirmer</button> <button class="btn sm ghost" data-reject="${p.id}">Rejeter</button>` : ''}</td></tr>`
  const pend = all.filter(p => p.status === 'pending'), done = all.filter(p => p.status !== 'pending')
  shell('/payments', h('Paiements', `${pend.length} en attente de confirmation`) + `
    <div class="card ov-table" style="margin-bottom:16px"><div class="sect-h"><h3>À confirmer</h3><span class="count">${pend.length}</span></div>${pend.length ? `<table class="tbl"><thead><tr><th>Clinique</th><th>Date</th><th>Méthode</th><th>Formule</th><th>Montant</th><th>Référence</th><th>Statut</th><th></th></tr></thead><tbody>${pend.map(row).join('')}</tbody></table>` : empty('Rien à confirmer')}</div>
    <div class="card ov-table"><div class="sect-h"><h3>Historique</h3><span class="count">${done.length}</span></div>${done.length ? `<table class="tbl"><thead><tr><th>Clinique</th><th>Date</th><th>Méthode</th><th>Formule</th><th>Montant</th><th>Référence</th><th>Statut</th><th></th></tr></thead><tbody>${done.map(row).join('')}</tbody></table>` : empty('Aucun paiement')}</div>`)
  wireActions(payments)
}
async function backups() {
  shell('/backups', '<div class="muted">Chargement…</div>')
  const all = await api('/backups')
  const body = all.map(b => `<tr><td><b>${esc(b.clinic_name)}</b></td><td>${D(b.created_at)} ${new Date(b.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</td><td class="tnum">${b.size_bytes ? (b.size_bytes / 1048576).toFixed(1) + ' Mo' : '—'}</td><td>${b.verified ? badge('ok') : badge('bad')}</td><td><code>${esc(b.location || '—')}</code></td></tr>`).join('') || '<tr><td colspan="5" class="empty">Aucune sauvegarde reçue</td></tr>'
  shell('/backups', h('Sauvegardes', 'État des copies de sécurité remontées par les cliniques') + `<div class="card ov-table"><table class="tbl"><thead><tr><th>Clinique</th><th>Date</th><th>Taille</th><th>Vérifiée</th><th>Emplacement</th></tr></thead><tbody>${body}</tbody></table></div>`)
}
async function journal() {
  shell('/journal', '<div class="muted">Chargement…</div>')
  const ev = await api('/events?limit=200')
  const body = ev.map(e => `<div class="row"><span class="dot" style="background:${evColor(e.type)}"></span><div class="gro"><div class="ti">${evLabel(e.type)} <small>${esc(e.clinic_name || '')}</small></div><div class="me">${D(e.created_at)} ${new Date(e.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · ${esc(JSON.stringify(e.data).slice(0, 100))}</div></div></div>`).join('') || empty('Journal vide')
  shell('/journal', h('Journal', 'Tout ce qui se passe sur la plateforme') + `<div class="card"><div class="list">${body}</div></div>`)
}

// ─── Paramètres : comptes bancaires ──────────────────────────────────────────
async function settings() {
  shell('/settings', '<div class="muted">Chargement…</div>')
  const [banks, admins, prices, bk] = await Promise.all([api('/bank-accounts').catch(() => []), api('/admins').catch(() => null), api('/prices').catch(() => ({})), api('/platform-backup').catch(() => ({ configured: false }))])
  const pricesCard = admins ? `<div class="card ov-table" style="margin-top:16px"><div class="sect-h"><h3>Tarifs des abonnements</h3></div>
    <div style="padding:14px 16px"><p class="muted" style="font-size:13px;margin:0 0 12px">Ces prix s'affichent aux cliniques lors du paiement. Devise : ${esc(prices.currency || 'HTG')}.</p>
    <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end">
      <label style="display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600">1 mois<input id="pr-m" type="number" min="0" value="${Number(prices['1m']) || 20000}" style="padding:9px 12px;border:1.5px solid #d7e1f1;border-radius:9px;width:140px"></label>
      <label style="display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600">1 an<input id="pr-y" type="number" min="0" value="${Number(prices['1y']) || 200000}" style="padding:9px 12px;border:1.5px solid #d7e1f1;border-radius:9px;width:140px"></label>
    </div>
    <p class="muted" style="font-size:13px;margin:16px 0 10px"><b>Paiement crypto (NOWPayments)</b> — le HTG n'est pas accepté, on facture l'équivalent <b>USD</b>. Indiquez le taux ; les prix crypto se calculent automatiquement (taux à 0 = crypto masqué).</p>
    <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end">
      <label style="display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600">Taux — 1 USD = ? HTG<input id="pr-rate" type="number" min="0" step="0.01" value="${Number(prices.usd_rate) || 135}" style="padding:9px 12px;border:1.5px solid #d7e1f1;border-radius:9px;width:150px"></label>
      <div style="font-size:13px;color:#36466a;padding-bottom:9px" id="pr-npcalc">Crypto : 1 mois ≈ <b>$${Number(prices.np_1m) || 0}</b> · 1 an ≈ <b>$${Number(prices.np_1y) || 0}</b></div>
      <button class="btn" id="pr-save">Enregistrer les tarifs</button></div></div></div>` : ''
  const bankRows = banks.map(b => `<tr><td><b>${esc(b.bank_name)}</b><div class="faint" style="font-size:12px">${esc(b.holder)}</div></td>
    <td><code>${esc(b.number)}</code></td><td>${esc(b.account_type || '')}</td><td>${esc(b.currency)}</td><td>${esc(b.note || '')}</td>
    <td>${b.active ? badge('active') : badge('none')}</td>
    <td><button class="btn sm sec" data-toggle="${b.id}" data-active="${b.active ? 1 : 0}">${b.active ? 'Désactiver' : 'Activer'}</button> <button class="btn sm ghost" data-del="${b.id}">Supprimer</button></td></tr>`).join('')
    || '<tr><td colspan="6" class="empty">Aucun compte bancaire. Ajoutez-en un : il s’affichera au client qui choisit le virement.</td></tr>'
  const bankCard = `<div class="card ov-table"><div class="sect-h"><h3>Comptes bancaires (virements)</h3><button class="btn sm" id="addb">+ Compte</button></div>
    <table class="tbl"><thead><tr><th>Banque</th><th>N° de compte</th><th>Type</th><th>Devise</th><th>Note</th><th>Statut</th><th></th></tr></thead><tbody>${bankRows}</tbody></table></div>`
  const adminCard = admins ? `<div class="card ov-table" style="margin-top:16px"><div class="sect-h"><h3>Administrateurs</h3><button class="btn sm" id="adda">+ Administrateur</button></div>
    <table class="tbl"><thead><tr><th>E-mail</th><th>Rôle</th><th>Statut</th><th></th></tr></thead><tbody>${admins.map(a => `<tr><td><b>${esc(a.email)}</b></td><td>${a.role === 'owner' ? 'Propriétaire' : 'Équipe'}</td><td>${a.blocked ? badge('suspended') : badge('active')}</td>
    <td><button class="btn sm sec" data-arole="${a.id}" data-role="${a.role}">${a.role === 'owner' ? '→ Équipe' : '→ Propriétaire'}</button> <button class="btn sm sec" data-ablock="${a.id}" data-blk="${a.blocked ? 0 : 1}">${a.blocked ? 'Débloquer' : 'Bloquer'}</button> <button class="btn sm sec" data-apw="${a.id}">Reset mdp</button> <button class="btn sm ghost" data-adel="${a.id}">Suppr.</button></td></tr>`).join('')}</tbody></table>
    <p class="muted" style="font-size:12px;padding:10px 14px 0">Seuls les propriétaires gèrent les administrateurs.</p></div>` : ''
  const sessionCard = admins ? `<div class="card ov-table" style="margin-top:16px"><div class="sect-h"><h3>Sessions</h3></div>
    <div style="padding:14px 16px"><p class="muted" style="font-size:13px;margin:0 0 10px">Les sessions expirent automatiquement après inactivité (console ≈ 30 min, espace client ≈ 2 h). Ce bouton déconnecte <b>immédiatement toutes</b> les sessions ouvertes — administrateurs et espaces clients. Vous resterez connecté.</p>
    <button class="btn sec" id="revall">Déconnecter toutes les sessions</button></div></div>` : ''
  const backupCard = admins ? (() => {
    if (!bk || !bk.configured) return `<div class="card ov-table" style="margin-top:16px"><div class="sect-h"><h3>Sauvegarde de la plateforme</h3></div>
      <div style="padding:14px 16px"><p class="muted" style="font-size:13px;margin:0">Non configurée. Définissez <code>BACKUP_DB_URL</code> (base externe) dans l'environnement du serveur, puis redémarrez. Les sauvegardes couvrent administrateurs, cliniques, abonnements, licences, paiements et journaux ; les données patients des cliniques en plan gratuit restent sur la base d'origine.</p></div></div>`
    const runs = (bk.runs || []).map(r => `<tr><td>${r.mode === 'full' ? 'Complète' : 'Incrémentale'}</td><td>${r.rows} lignes</td><td>${r.tables} tables</td><td class="faint">${esc(r.by_email || 'auto')}</td><td class="faint">${new Date(r.at).toLocaleString('fr-FR')}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">Aucune sauvegarde pour le moment.</td></tr>'
    return `<div class="card ov-table" style="margin-top:16px"><div class="sect-h"><h3>Sauvegarde de la plateforme</h3>
      <div style="display:flex;gap:8px"><button class="btn sm sec" id="bk-seq">Sauvegarde incrémentale</button><button class="btn sm" id="bk-full">Sauvegarde complète</button></div></div>
      <div style="padding:10px 16px"><p class="muted" style="font-size:12.5px;margin:0 0 10px">Base externe : <code>${esc(bk.host || '')}</code>. Automatique (incrémentale ≈ 15 min, complète la nuit). <button class="btn sm ghost" id="bk-restore">Restaurer par e-mail…</button></p>
      <table class="tbl"><thead><tr><th>Type</th><th>Lignes</th><th>Tables</th><th>Par</th><th>Date</th></tr></thead><tbody>${runs}</tbody></table></div></div>`
  })() : ''
  const emailCard = admins ? `<div class="card ov-table" style="margin-top:16px"><div class="sect-h"><h3>E-mail — diagnostic</h3></div>
    <div style="padding:14px 16px">
      <p class="muted" style="font-size:13px;margin:0 0 12px">Vérifie en direct pourquoi un e-mail part ou non : configuration SMTP, mot de passe, et <b>canal réellement utilisé</b> (Gmail, ou repli Resend). Un e-mail de test est envoyé à l'adresse indiquée.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">
        <label style="display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600">Envoyer un test à<input id="ml-to" type="email" value="${esc(ME && ME.email || '')}" placeholder="vous@gmail.com" style="padding:9px 12px;border:1.5px solid #d7e1f1;border-radius:9px;width:260px"></label>
        <button class="btn" id="ml-run">Tester l'envoi</button>
      </div>
      <div id="ml-out" style="margin-top:14px"></div>
    </div></div>` : ''
  shell('/settings', h('Paramètres', 'Tarifs, comptes bancaires, administrateurs, sauvegarde et sessions') + pricesCard + bankCard + emailCard + backupCard + adminCard + sessionCard)
  const mlr = document.getElementById('ml-run'); if (mlr) mlr.onclick = async () => {
    const to = (document.getElementById('ml-to').value || '').trim(), out = document.getElementById('ml-out')
    mlr.disabled = true; out.innerHTML = '<span class="muted">Test en cours… (jusqu’à 15 s)</span>'
    try { out.innerHTML = mailDiagView(await api('/mail/diagnose', to ? { to } : {})) }
    catch (e) { out.innerHTML = `<div style="color:#b42318;font-size:13px">Échec : ${esc(e.message)}</div>` }
    finally { mlr.disabled = false }
  }
  const bkRun = async mode => { try { toast('Sauvegarde en cours…'); const r = await api('/platform-backup/run', { mode }); toast(`Sauvegarde ${mode === 'full' ? 'complète' : 'incrémentale'} : ${r.rows} lignes`); settings() } catch (e) { toast(e.message, true) } }
  const bf = document.getElementById('bk-full'); if (bf) bf.onclick = () => bkRun('full')
  const bs = document.getElementById('bk-seq'); if (bs) bs.onclick = () => bkRun('sequential')
  const br = document.getElementById('bk-restore'); if (br) br.onclick = () => modal('Restaurer la plateforme', `
    <p class="muted" style="font-size:13px">Restaure les données de la plateforme depuis la base externe. Saisissez l'<b>e-mail d'un administrateur</b> présent dans la sauvegarde.</p>
    <div class="field"><label>E-mail administrateur</label><input id="rs-email" type="email" placeholder="admin@dentalassist.ht"></div>`,
    async (ov, close) => { const email = ov.querySelector('#rs-email').value.trim(); if (!email) return toast('E-mail requis', true)
      try { const r = await api('/platform-backup/restore', { email }); close(); toast(`Restauration : ${r.restored} lignes rétablies`); settings() } catch (e) { toast(e.message, true) } }, 'Restaurer')
  // Aperçu en direct des prix crypto convertis quand on change le taux ou les tarifs HTG.
  const recalc = () => { const r = Number(document.getElementById('pr-rate')?.value) || 0, el = document.getElementById('pr-npcalc'); if (!el) return
    if (!(r > 0)) { el.innerHTML = 'Crypto : <b>désactivé</b> (taux à 0)'; return }
    const c2 = v => Math.round((Number(v) / r) * 100) / 100
    el.innerHTML = `Crypto : 1 mois ≈ <b>$${c2(document.getElementById('pr-m').value)}</b> · 1 an ≈ <b>$${c2(document.getElementById('pr-y').value)}</b>` }
  ;['pr-rate', 'pr-m', 'pr-y'].forEach(id => { const el = document.getElementById(id); if (el) el.oninput = recalc })
  const prs = document.getElementById('pr-save'); if (prs) prs.onclick = async () => { try { await api('/prices', { m: document.getElementById('pr-m').value, y: document.getElementById('pr-y').value, usd_rate: document.getElementById('pr-rate').value }, 'PUT'); toast('Tarifs enregistrés') } catch (e) { toast(e.message, true) } }
  document.getElementById('addb').onclick = bankModal
  const rv = document.getElementById('revall'); if (rv) rv.onclick = async () => { if (!confirm('Déconnecter toutes les sessions (administrateurs + espaces clients) ? Chacun devra se reconnecter.')) return; try { await api('/sessions/revoke-all', {}); toast('Toutes les sessions ont été fermées') } catch (e) { toast(e.message, true) } }
  $app.querySelectorAll('[data-toggle]').forEach(b => b.onclick = async () => { await api('/bank-accounts/' + b.dataset.toggle, { active: b.dataset.active === '0' }, 'PATCH'); toast('Mis à jour'); settings() })
  $app.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!confirm('Supprimer ce compte bancaire ?')) return; await api('/bank-accounts/' + b.dataset.del, {}, 'DELETE'); toast('Supprimé'); settings() })
  const adda = document.getElementById('adda'); if (adda) adda.onclick = adminModal
  $app.querySelectorAll('[data-arole]').forEach(b => b.onclick = async () => { await api('/admins/' + b.dataset.arole + '/role', { role: b.dataset.role === 'owner' ? 'staff' : 'owner' }, 'PATCH'); toast('Rôle modifié'); settings() })
  $app.querySelectorAll('[data-ablock]').forEach(b => b.onclick = async () => { try { await api('/admins/' + b.dataset.ablock + '/block', { blocked: b.dataset.blk === '1' }); toast(b.dataset.blk === '1' ? 'Bloqué' : 'Débloqué'); settings() } catch (e) { toast(e.message, true) } })
  $app.querySelectorAll('[data-apw]').forEach(b => b.onclick = async () => { const r = await api('/admins/' + b.dataset.apw + '/reset-password', {}); showSecret('Nouveau mot de passe administrateur', r.password) })
  $app.querySelectorAll('[data-adel]').forEach(b => b.onclick = async () => { if (!confirm('Supprimer cet administrateur ?')) return; try { await api('/admins/' + b.dataset.adel, {}, 'DELETE'); toast('Supprimé'); settings() } catch (e) { toast(e.message, true) } })
}
function mailDiagView(r) {
  const rows = []
  rows.push(['SMTP configuré', r.smtp_configured ? 'oui' : 'non'])
  if (r.smtp_host) rows.push(['Serveur', esc(r.smtp_host + ':' + (r.smtp_port || ''))])
  if (r.smtp_from) rows.push(['Expéditeur', esc(r.smtp_from)])
  if (r.pass_present) rows.push(['Mot de passe', `${r.pass_length} car.${r.pass_has_spaces ? ' (espaces)' : ''} → ${r.pass_effective_length} car. envoyés`])
  rows.push(['Repli Resend', r.resend_fallback_enabled ? 'activé' : 'désactivé — Gmail uniquement'])
  if (r.smtp_test) rows.push(['Essai SMTP direct', r.smtp_test.ok ? '✓ accepté' : (r.smtp_test.skipped ? esc(r.smtp_test.skipped) : '✗ ' + esc(r.smtp_test.error || 'échec'))])
  if (r.prod) rows.push(['Envoi production', r.prod.ok ? ('✓ via ' + esc(r.prod.via || '?')) : (r.prod.skipped ? '✗ aucun canal' : '✗ ' + esc(r.prod.error || 'échec'))])
  let verdict = '', color = '#36466a'
  if (r.prod && r.prod.ok && r.prod.via === 'smtp') { verdict = 'Les e-mails partent bien par Gmail. Vérifiez la réception — pensez aux spams.'; color = '#13804b' }
  else if (r.prod && r.prod.ok && r.prod.via === 'resend') { verdict = 'Envoyé par Resend (repli). Vous aviez demandé Gmail uniquement : désactivez MAIL_FALLBACK_RESEND et corrigez Gmail.'; color = '#b4690e' }
  else if (!r.smtp_configured) { verdict = 'SMTP non configuré sur le serveur : variables absentes, ou service pas redéployé après les avoir ajoutées.'; color = '#b42318' }
  else if (r.prod && r.prod.ok === false) { verdict = 'Gmail a refusé l’envoi' + ((r.smtp_test && r.smtp_test.error) || r.prod.error ? ' : ' + esc((r.smtp_test && r.smtp_test.error) || r.prod.error) : '') + '. Corrigez le mot de passe d’application Gmail (2FA activée sur le compte, 16 caractères).'; color = '#b42318' }
  else { verdict = 'Aucun canal n’a pu envoyer l’e-mail.'; color = '#b42318' }
  const trs = rows.map(([k, v]) => `<tr><td style="padding:6px 11px;color:#6b7788;font-size:12.5px;white-space:nowrap;border-bottom:1px solid #eef2f8">${k}</td><td style="padding:6px 11px;font-size:13px;font-weight:600;border-bottom:1px solid #eef2f8">${v}</td></tr>`).join('')
  return `<div style="background:#f6f9fd;border-left:4px solid ${color};border-radius:8px;padding:10px 14px;margin:0 0 10px;font-size:13.5px;color:${color}">${verdict}</div>
    <table style="border-collapse:collapse;border:1px solid #e2ebf6;border-radius:8px;overflow:hidden;width:100%;max-width:520px">${trs}</table>`
}
function adminModal() {
  modal('Nouvel administrateur', `
    <div class="field"><label>E-mail</label><input id="ad-email" type="email"></div>
    <div class="field"><label>Mot de passe (8 caractères min.)</label><input id="ad-pass" type="text"></div>
    <div class="field"><label>Rôle</label><select id="ad-role"><option value="staff">Équipe (lecture + actions)</option><option value="owner">Propriétaire (tout, y compris les admins)</option></select></div>`,
    async (ov, close) => { await api('/admins', { email: ov.querySelector('#ad-email').value.trim(), password: ov.querySelector('#ad-pass').value, role: ov.querySelector('#ad-role').value }); close(); toast('Administrateur créé'); settings() }, 'Créer')
}
function showSecret(title, secret) {
  modal(title, `<p class="muted" style="font-size:13px;margin:0 0 10px">Communiquez-le à la personne, puis invitez-la à le changer. Il ne sera plus affiché.</p>
    <div class="code" style="font-family:ui-monospace,monospace;font-size:18px;background:var(--accent-soft);color:var(--accent);padding:14px;border-radius:10px;text-align:center;letter-spacing:1px">${esc(secret)}</div>`,
    async (ov, close) => { await navigator.clipboard.writeText(secret).catch(() => {}); toast('Copié'); close() }, 'Copier et fermer')
}
function bankModal() {
  modal('Compte bancaire', `
    <div class="field"><label>Banque</label><input id="bk-bank" placeholder="Unibank, Sogebank, Capital Bank…"></div>
    <div class="field"><label>Titulaire du compte</label><input id="bk-holder" placeholder="Dental Assist S.A."></div>
    <div class="field"><label>N° de compte</label><input id="bk-num"></div>
    <div class="field"><label>Type de compte</label><input id="bk-type" placeholder="Courant, Épargne, Dollars…"></div>
    <div class="field"><label>Devise</label><input id="bk-cur" value="HTG"></div>
    <div class="field"><label>Note (optionnel)</label><input id="bk-note" placeholder="agence, remarque…"></div>`,
    async (ov, close) => {
      await api('/bank-accounts', { bank_name: ov.querySelector('#bk-bank').value.trim(), holder: ov.querySelector('#bk-holder').value.trim(), number: ov.querySelector('#bk-num').value.trim(), account_type: ov.querySelector('#bk-type').value.trim(), currency: ov.querySelector('#bk-cur').value.trim() || 'HTG', note: ov.querySelector('#bk-note').value.trim() })
      close(); toast('Compte ajouté'); settings()
    }, 'Ajouter')
}

// ─── Modals ──────────────────────────────────────────────────────────────────
function modal(title, bodyHtml, onOk, okLabel = 'Enregistrer') {
  const ov = document.createElement('div'); ov.className = 'ov'
  ov.innerHTML = `<div class="modal"><div class="mh"><h3>${title}</h3></div><div class="mb">${bodyHtml}<div class="err" id="me" style="display:none"></div></div><div class="mf"><button class="btn sec" id="mc">Annuler</button><button class="btn" id="mo">${okLabel}</button></div></div>`
  document.body.appendChild(ov)
  const close = () => ov.remove()
  ov.querySelector('#mc').onclick = close; ov.onclick = e => e.target === ov && close()
  ov.querySelector('#mo').onclick = async () => { const b = ov.querySelector('#mo'); b.disabled = true; try { await onOk(ov, close) } catch (e) { const m = ov.querySelector('#me'); m.textContent = e.message; m.style.display = 'block'; b.disabled = false } }
  return ov
}
function newClinicModal() {
  modal('Nouvelle clinique', `
    <div class="field"><label>Nom</label><input id="f-name"></div>
    <div class="field"><label>E-mail</label><input id="f-email" type="email"></div>
    <div class="field"><label>Téléphone</label><input id="f-phone"></div>
    <div class="field"><label>Ville</label><input id="f-city"></div>
    <div class="field"><label>Adresse</label><input id="f-address" placeholder="rue, quartier…"></div>
    <div class="field"><label>Sièges (postes autorisés)</label><input id="f-seats" type="number" value="2" min="1"></div>
    <p class="muted" style="font-size:12.5px;margin:0">Un essai gratuit de 15 jours démarre automatiquement.</p>`,
    async (ov, close) => {
      const c = await api('/clinics', { name: ov.querySelector('#f-name').value.trim(), email: ov.querySelector('#f-email').value.trim(), phone: ov.querySelector('#f-phone').value.trim(), city: ov.querySelector('#f-city').value.trim(), address: ov.querySelector('#f-address').value.trim(), seats: +ov.querySelector('#f-seats').value })
      close(); toast('Clinique créée — code : ' + c.activation_code); location.hash = '#/clinic/' + c.id; route()
    }, 'Créer')
}
function grantModal(c) {
  modal('Donner accès (sans paiement)', `
    <p class="muted" style="font-size:13px;margin:0 0 10px">Active immédiatement un abonnement et génère une clé de licence, envoyée par e-mail à la clinique.</p>
    <div class="field"><label>Formule</label><select id="g-plan"><option value="1m">1 mois</option><option value="1y">1 an</option></select></div>`,
    async (ov, close) => { await api(`/clinics/${c.id}/grant`, { plan: ov.querySelector('#g-plan').value }); close(); toast('Accès accordé — clé générée et envoyée'); clinicDetail(c.id) }, 'Donner accès')
}
function freeModal(c) {
  modal('Accorder un plan gratuit', `
    <p class="muted" style="font-size:13px;margin:0 0 10px">Active <b>immédiatement</b> une licence gratuite pour cette clinique. Un motif est obligatoire (tracé dans le journal).</p>
    <div class="field"><label>Durée (mois)</label><input id="f-months" type="number" min="1" max="120" value="12"></div>
    <div class="field"><label>Motif (obligatoire)</label><input id="f-reason" placeholder="ex. partenaire, ONG, démonstration"></div>`,
    async (ov, close) => {
      const reason = ov.querySelector('#f-reason').value.trim()
      if (reason.length < 3) throw new Error('Motif obligatoire (3 caractères minimum).')
      const months = Number(ov.querySelector('#f-months').value) || 12
      await api(`/clinics/${c.id}/grant-free`, { months, reason }); close(); toast('Plan gratuit accordé — clé générée et envoyée'); clinicDetail(c.id)
    }, 'Accorder gratuitement')
}
function payModal(c) {
  modal('Enregistrer un paiement', `
    <div class="field"><label>Méthode</label><select id="p-method"><option value="virement">Virement bancaire</option><option value="moncash">MonCash</option></select></div>
    <div class="field"><label>Formule</label><select id="p-plan"><option value="1m">1 mois</option><option value="1y">1 an</option></select></div>
    <div class="field"><label>Montant</label><input id="p-amount" type="number" placeholder="ex. 200000"></div>
    <div class="field"><label>Devise</label><input id="p-cur" value="HTG"></div>
    <div class="field"><label>Référence</label><input id="p-ref" placeholder="n° transaction / virement"></div>
    <label style="display:flex;gap:8px;align-items:center;font-size:13.5px"><input type="checkbox" id="p-now" style="width:auto" checked> Confirmer tout de suite (génère l’abonnement)</label>`,
    async (ov, close) => {
      await api('/payments', { clinic_id: c.id, method: ov.querySelector('#p-method').value, plan: ov.querySelector('#p-plan').value, amount: +ov.querySelector('#p-amount').value, currency: ov.querySelector('#p-cur').value.trim(), reference: ov.querySelector('#p-ref').value.trim(), status: ov.querySelector('#p-now').checked ? 'confirmed' : 'pending' })
      close(); toast('Paiement enregistré'); clinicDetail(c.id)
    }, 'Enregistrer')
}
function keyModal(c) {
  modal('Générer une clé pour un poste', `
    <p class="muted" style="font-size:13px;margin:0 0 10px">Demandez à la clinique l’empreinte affichée sur son écran de licence, puis collez-la ici.</p>
    <div class="field"><label>Empreinte du poste</label><input id="k-fp" placeholder="ex. cfa165388af4"></div>
    <div class="field"><label>Nom du poste (optionnel)</label><input id="k-host" placeholder="ex. PC-Accueil"></div>
    <div id="k-out" style="display:none"><label style="font-size:12.5px;font-weight:600;color:#556071">Clé (licence.key)</label><textarea id="k-tok" rows="4" readonly style="font-size:11px;font-family:ui-monospace,monospace"></textarea>
      <div style="display:flex;gap:8px;margin-top:8px"><button class="btn sm" id="k-copy" type="button">Copier</button><button class="btn sm sec" id="k-dl" type="button">Télécharger licence.key</button></div></div>`,
    async (ov, close) => {
      const r = await api(`/clinics/${c.id}/key`, { fingerprint: ov.querySelector('#k-fp').value.trim(), hostname: ov.querySelector('#k-host').value.trim() })
      const out = ov.querySelector('#k-out'); out.style.display = 'block'; ov.querySelector('#k-tok').value = r.token
      ov.querySelector('#mo').style.display = 'none'
      ov.querySelector('#k-copy').onclick = () => { navigator.clipboard.writeText(r.token); toast('Clé copiée') }
      ov.querySelector('#k-dl').onclick = () => { const b = new Blob([r.token], { type: 'text/plain' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'licence.key'; a.click() }
      toast('Clé générée')
    }, 'Générer')
}
function brandModal(c, sub) {
  modal('Personnalisation & sièges', `
    <div class="field"><label>Nom affiché</label><input id="b-name" value="${esc(c.display_name || c.name)}"></div>
    <div class="field"><label>Couleur de marque</label><input id="b-color" type="color" value="${esc(c.brand_color || '#0f766e')}" style="height:42px;padding:4px"></div>
    <div class="field"><label>Logo (URL)</label><input id="b-logo" value="${esc(c.logo_url || '')}" placeholder="https://…"></div>
    <div class="field"><label>Adresse</label><input id="b-address" value="${esc(c.address || '')}" placeholder="rue, quartier…"></div>
    <div class="field"><label>Sièges (postes autorisés)</label><input id="b-seats" type="number" min="1" value="${sub?.seats || 2}"></div>`,
    async (ov, close) => {
      await api('/clinics/' + c.id, { display_name: ov.querySelector('#b-name').value.trim(), brand_color: ov.querySelector('#b-color').value, logo_url: ov.querySelector('#b-logo').value.trim(), address: ov.querySelector('#b-address').value.trim(), seats: +ov.querySelector('#b-seats').value }, 'PATCH')
      close(); toast('Enregistré'); clinicDetail(c.id)
    })
}
function suspendModal(c) {
  modal('Suspendre la clinique', `<p style="margin:0 0 10px;font-size:13.5px">Tous les postes seront bloqués à leur prochain contrôle en ligne. Les données ne sont pas touchées.</p><div class="field"><label>Motif</label><input id="s-reason" placeholder="ex. impayé"></div>`,
    async (ov, close) => { await api(`/clinics/${c.id}/suspend`, { reason: ov.querySelector('#s-reason').value.trim() }); close(); toast('Clinique suspendue'); clinicDetail(c.id) }, 'Suspendre')
}

// ─── Utilitaires UI ──────────────────────────────────────────────────────────
function wireCopy() { $app.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => { navigator.clipboard.writeText(b.dataset.copy); toast('Copié') }) }
function wireActions(reload) {
  $app.querySelectorAll('[data-confirm]').forEach(b => b.onclick = async () => { await api(`/payments/${b.dataset.confirm}/confirm`, {}); toast('Confirmé'); reload() })
  $app.querySelectorAll('[data-reject]').forEach(b => b.onclick = async () => { await api(`/payments/${b.dataset.reject}/reject`, {}); toast('Rejeté'); reload() })
  $app.querySelectorAll('[data-verify]').forEach(b => b.onclick = async () => { const r = await api(`/payments/${b.dataset.verify}/verify-moncash`, {}); toast(r.status === 'confirmed' ? 'Paiement MonCash confirmé' : 'Toujours en attente côté MonCash'); reload() })
}

// ─── Routeur ─────────────────────────────────────────────────────────────────
function route() {
  const hash = location.hash.replace(/^#/, '') || '/'
  if (hash.startsWith('/clinic/')) return clinicDetail(hash.split('/')[2]).catch(err)
  const map = { '/': overview, '/clinics': clinics, '/payments': payments, '/backups': backups, '/journal': journal, '/settings': settings }
  ;(map[hash] || overview)().catch(err)
}
function err(e) { if (e.status === 401) { ME = null; return loginView('Session terminée, reconnectez-vous.') } toast(e.message || 'Erreur', true) }
window.addEventListener('hashchange', () => ME && route())
// Ouvre la preuve de virement (URL signée) — écouteur global, partout dans la console.
document.addEventListener('click', async e => {
  const pf = e.target.closest('[data-proof]'); if (!pf) return
  try { const r = await api('/payments/' + pf.dataset.proof + '/proof-url'); window.open(r.url, '_blank') } catch (err) { toast(err.message || 'Preuve indisponible', true) }
})

async function start() {
  try { ME = await api('/me') } catch { return loginView() }
  route()
}
start()
