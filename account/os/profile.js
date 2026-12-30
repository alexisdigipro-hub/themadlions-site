'use strict'
// The one profile of the Roar Account. Photo, name, username, about and birthday are RoarMe's own row (roar_profiles, read
// through roar_people), so a change here is the change in RoarMe and the other way round. Company, role and phone are the
// person's row in roardino_profiles: only they can read it. Nothing is kept twice and nothing is copied from app to app.
const PROFILE = (() => {
  const MAIN = ['name', 'handle', 'bio', 'bd', 'bm', 'by', 'vis'], MORE = ['company', 'role', 'phone']
  const COL = { name: 'display_name', handle: 'username', bio: 'bio', bd: 'birth_day', bm: 'birth_month', by: 'birth_year', vis: 'birthday_vis' }
  const MON = ['Ιανουάριος', 'Φεβρουάριος', 'Μάρτιος', 'Απρίλιος', 'Μάιος', 'Ιούνιος', 'Ιούλιος', 'Αύγουστος', 'Σεπτέμβριος', 'Οκτώβριος', 'Νοέμβριος', 'Δεκέμβριος']
  let was = null, now = null, more = false // was: as the cloud has it, now: what is on the form, more: the private row was read
  const dirty = () => was ? [...MAIN, ...MORE].filter(k => String(now[k]).trim() !== String(was[k])) : []

  // Before a first profile exists `has` is false. A read that fails leaves was as it is, so nothing empty is ever saved over it
  LIVE.profile = async () => {
    const id = DB.user.id
    const p = ok(await sb.from('roar_people').select('username, display_name, avatar_url, bio, birth_day, birth_month, birth_year, birthday_vis').eq('id', id).maybeSingle())
    const r = await sb.from('roardino_profiles').select('company, role, phone').eq('id', id).maybeSingle()
    if (DB.user?.id !== id) return
    more = !r.error; const d = r.data || {}
    Object.assign(DB.user, { has: !!p, name: p?.display_name || p?.username || DB.user.email, display: p?.display_name || '', handle: p?.username || '', pic: web(p?.avatar_url) })
    const mine = was && was.id === id ? dirty() : [], typed = now
    was = { id, name: p?.display_name || '', handle: p?.username || '', bio: p?.bio || '', bd: p?.birth_day || '', bm: p?.birth_month || '', by: p?.birth_year || '', vis: p?.birthday_vis || 'contacts', company: d.company || '', role: d.role || '', phone: d.phone || '' }
    now = { ...was }; mine.forEach(k => { now[k] = typed[k] }) // what is being typed stays
  }

  async function save() {
    if (!was || was.id !== DB.user?.id) throw new Error('Το προφίλ δεν φορτώθηκε. Ανανέωσε τη σελίδα.')
    now.name = now.name.trim(); now.bio = now.bio.trim(); now.handle = now.handle.trim().replace(/^@/, '').toLowerCase()
    if (!/^[a-z0-9_]{3,32}$/.test(now.handle)) throw new Error('Το username θέλει 3 έως 32 μικρά λατινικά γράμματα, αριθμούς ή _.')
    const d = +now.bd || null, m = +now.bm || null, y = +now.by || null
    if (!d !== !m) throw new Error('Για τα γενέθλια διάλεξε και μέρα και μήνα.')
    if (y && !d) throw new Error('Για τα γενέθλια διάλεξε και μέρα και μήνα.')
    if (d && d > new Date(y || 2024, m, 0).getDate()) throw new Error('Αυτή η ημερομηνία δεν υπάρχει.')
    if (y && (y < 1900 || y > new Date().getFullYear())) throw new Error('Η χρονιά γέννησης δεν είναι σωστή.')
    const ch = dirty(), row = {}, val = k => ['bd', 'bm', 'by'].includes(k) ? +now[k] || null : now[k]
    ch.filter(k => MAIN.includes(k)).forEach(k => { row[COL[k]] = val(k) }) // only what changed, so a change made in RoarMe meanwhile stays
    if (Object.keys(row).length || !DB.user.has) {
      const { error } = await (DB.user.has ? sb.from('roar_profiles').update(row).eq('id', was.id) : sb.from('roar_profiles').insert({ id: was.id, display_name: now.name, username: now.handle, ...row }))
      if (error) throw new Error(/roar_profiles_username|duplicate key/i.test(error.message) ? 'Αυτό το username υπάρχει ήδη.' : error.message)
      DB.user.has = true; MAIN.forEach(k => { was[k] = now[k] })
    }
    const priv = ch.filter(k => MORE.includes(k))
    if (priv.length) {
      const { error } = await sb.from('roardino_profiles').upsert({ id: was.id, ...Object.fromEntries(priv.map(k => [k, now[k].trim()])), updated_at: new Date().toISOString() })
      if (error) throw new Error('Εταιρεία, ρόλος και τηλέφωνο δεν αποθηκεύτηκαν: ' + error.message)
      priv.forEach(k => { was[k] = now[k] = now[k].trim() })
    }
  }

  async function setPic(blob) {
    if (!DB.user.has) throw new Error('Διάλεξε πρώτα username και πάτα Αποθήκευση.')
    let url = ''
    if (blob) {
      const path = `${DB.user.id}/avatar-${Date.now()}.jpg`, b = sb.storage.from('roar-avatars')
      ok(await b.upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' })); url = b.getPublicUrl(path).data.publicUrl
    }
    ok(await sb.from('roar_profiles').update({ avatar_url: url }).eq('id', DB.user.id)); DB.user.pic = web(url)
  }

  // ---- the photo's square: drag it, zoom it ----
  function crop(file, done) {
    const img = new Image(), src = URL.createObjectURL(file)
    img.onerror = () => { URL.revokeObjectURL(src); done(null, new Error('Αυτή η φωτογραφία δεν ανοίγει εδώ. Δοκίμασε JPG ή PNG.')) }
    img.onload = () => {
      const back = document.activeElement, el = document.createElement('div'), S = 640; el.className = 'prf-crop'
      el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Η φωτογραφία σου"><h2>Η φωτογραφία σου</h2><canvas width="${S}" height="${S}"></canvas><label>Ζουμ<input type="range" min="1" max="4" step=".01" value="1"></label><p><button type="button" class="btn alt" data-no>Άκυρο</button><button type="button" class="btn" data-ok>Αποθήκευση</button></p></div>`
      const c = el.querySelector('canvas'), x = c.getContext('2d'), zoom = el.querySelector('input'), base = S / Math.min(img.naturalWidth, img.naturalHeight)
      let z = 1, cx = img.naturalWidth / 2, cy = img.naturalHeight / 2
      const paint = () => {
        const k = base * z, half = S / 2 / k; cx = Math.max(half, Math.min(img.naturalWidth - half, cx)); cy = Math.max(half, Math.min(img.naturalHeight - half, cy))
        x.fillStyle = '#fff'; x.fillRect(0, 0, S, S); x.imageSmoothingQuality = 'high'; x.drawImage(img, S / 2 - cx * k, S / 2 - cy * k, img.naturalWidth * k, img.naturalHeight * k)
      }
      const close = () => { el.remove(); URL.revokeObjectURL(src); removeEventListener('keydown', esc_, true); if (back?.isConnected) back.focus() }
      const esc_ = e => { if (e.key === 'Escape') { e.stopPropagation(); close() } }
      zoom.oninput = () => { z = +zoom.value; paint() }
      c.onpointerdown = e => { c.setPointerCapture(e.pointerId); let a = e.clientX, b = e.clientY; c.onpointermove = m => { const k = base * z * c.clientWidth / S; cx -= (m.clientX - a) / k; cy -= (m.clientY - b) / k; a = m.clientX; b = m.clientY; paint() } }
      c.onpointerup = c.onpointercancel = () => { c.onpointermove = null }
      el.querySelector('[data-no]').onclick = close
      el.querySelector('[data-ok]').onclick = e => { e.target.disabled = true; c.toBlob(b => { close(); b ? done(b) : done(null, new Error('Η φωτογραφία δεν ετοιμάστηκε.')) }, 'image/jpeg', .9) }
      addEventListener('keydown', esc_, true); document.getElementById('os').append(el); paint(); zoom.focus()
    }
    img.src = src
  }

  // ---- the window ----
  const IN = [['roarme', 'RoarMe'], ['roarmail', 'RoarMail'], ['roartransfer', 'RoarTransfer Studio'], ['roarwriter', 'RoarWriter'], ['roarlist', 'RoarList'], ['roardino', 'Roardino App']]
  const f = (k, label, at = '') => `<label>${label}<input data-prf="${k}" id="prf-${k}" value="${esc(now[k])}" ${at}></label>`
  const opt = (v, n, s) => `<option value="${v}" ${String(v) === String(s) ? 'selected' : ''}>${n}</option>`
  const draw = () => !was || was.id !== DB.user?.id ? `<div class="pg">${none('Το προφίλ δεν φορτώθηκε. Ανανέωσε τη σελίδα.')}</div>` : `<div class="pg prf"><div class="card">${me('big')}<h2>${esc(DB.user.name)}</h2>${none(esc(DB.user.email))}
    <p class="prf-pic"><label class="btn" for="prf-file">${DB.user.pic ? 'Άλλαξε φωτογραφία' : 'Βάλε φωτογραφία'}</label><input type="file" id="prf-file" accept="image/*" class="prf-hid">${DB.user.pic ? '<button type="button" class="btn alt" data-prfdel>Αφαίρεση</button>' : ''}</p></div>
    <form data-form="profile" class="stack"><h3>Τα βλέπουν και οι άλλοι</h3>${f('name', 'Όνομα', 'maxlength="64" autocomplete="name"')}${f('handle', 'Username', 'maxlength="32" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="username"')}
    <label>Λίγα λόγια για σένα<textarea data-prf="bio" id="prf-bio" rows="3" maxlength="300">${esc(now.bio)}</textarea></label>
    <fieldset class="prf-bd"><legend>Γενέθλια</legend><select data-prf="bd" id="prf-bd" aria-label="Μέρα">${opt('', 'Μέρα', now.bd)}${Array.from({ length: 31 }, (_, i) => opt(i + 1, i + 1, now.bd)).join('')}</select><select data-prf="bm" id="prf-bm" aria-label="Μήνας">${opt('', 'Μήνας', now.bm)}${MON.map((n, i) => opt(i + 1, n, now.bm)).join('')}</select><input data-prf="by" id="prf-by" inputmode="numeric" maxlength="4" placeholder="Χρονιά" aria-label="Χρονιά" value="${esc(now.by)}"></fieldset>
    <label>Ποιος βλέπει τα γενέθλια<select data-prf="vis" id="prf-vis">${opt('contacts', 'Οι επαφές μου στο RoarMe', now.vis)}${opt('nobody', 'Κανένας', now.vis)}</select></label><small>Τη χρονιά τη βλέπεις μόνο εσύ.</small>
    <h3>Τα βλέπεις μόνο εσύ</h3>${more ? f('company', 'Εταιρεία', 'maxlength="120" autocomplete="organization"') + f('role', 'Ρόλος', 'maxlength="120" autocomplete="organization-title" placeholder="π.χ. Σκηνοθέτης"') + f('phone', 'Τηλέφωνο', 'type="tel" maxlength="40" autocomplete="tel"') + '<small>Η εταιρεία μπαίνει ως υπογραφή στα νέα ordino.</small>' : none('Δεν φορτώθηκαν. Ανανέωσε τη σελίδα.')}
    <button class="btn">Αποθήκευση</button></form>
    <h3>Πού φαίνεται</h3><p class="prf-in">${IN.map(([k, n]) => `<span>${ico(k)}${n}</span>`).join('')}</p></div>`

  let say = () => {}, again = () => {}
  const put = async blob => { try { await setPic(blob); again(); say(blob ? 'Η φωτογραφία άλλαξε παντού.' : 'Η φωτογραφία αφαιρέθηκε.') } catch (x) { say('Δεν αποθηκεύτηκε: ' + (x.message || x)); again() } }
  document.addEventListener('input', e => { const k = e.target.dataset?.prf; if (k && now) now[k] = k === 'by' ? e.target.value.replace(/\D/g, '') : e.target.value })
  document.addEventListener('change', e => { if (e.target.id !== 'prf-file') return; const file = e.target.files[0]; e.target.value = ''; if (file) crop(file, (b, x) => x ? say(x.message) : put(b)) })
  document.addEventListener('click', e => { const b = e.target.closest('[data-prfdel]'); if (!b) return; if (b.dataset.sure) { b.disabled = true; put(null) } else { b.dataset.sure = 1; b.textContent = 'Σίγουρα; Πάτα ξανά' } })
  // back from RoarMe or another app: the profile as it is now, unless something is being typed
  const fresh = () => { if (document.hidden || !DB.user || !was || document.getElementById('os').classList.contains('locked')) return; const a = JSON.stringify([was, DB.user.pic]); LIVE.profile().then(() => { if (JSON.stringify([was, DB.user.pic]) !== a && !document.activeElement?.dataset.prf) again() }).catch(() => {}) }
  document.addEventListener('visibilitychange', fresh)
  APPS.profile = { n: 'Προφίλ', sys: 1, w: 560, h: 680, draw }
  return { save, fresh, wire: (toast, redraw) => { say = toast; again = redraw } }
})()
