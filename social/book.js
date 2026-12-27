/* =====================================================================================================================
   Booking through Roardino (Alex, 28 Dec 2026: "like Airbnb": the work and its price are shown, likes only, the booking
   and the money go through the platform, a percentage stays with it, and the two talk only once the job is paid).
   Everything here waits behind one switch, roardino_config.book_open (supabase/roardino-book.sql). Until it is on, only an
   administrator who presses "Try booking" in the ≡ menu sees any of it. Loaded before app.js, whose helpers it
   uses when it runs.
   ===================================================================================================================== */
let bookCfg = null; // {book_open, fee}: null where the database does not have booking yet
// never inside the iPhone and iPad app while it is closed: Apple wants no hidden features there (2.3.1)
const bookOn = () => !!bookCfg && (bookCfg.book_open || (isAdmin && !!prefs.tryBook && !shell));
async function loadBook() {
  const { data } = await sb.from('roardino_config').select('book_open,fee').maybeSingle();
  bookCfg = data || null;
  wearBook();
}
function wearBook() { if (session && bookOn()) document.documentElement.dataset.book = '1'; else delete document.documentElement.dataset.book; }

const euro = (cents) => new Intl.NumberFormat(LOCALE(), { style: 'currency', currency: 'EUR', minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 }).format((cents || 0) / 100);
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// "12 Jan", or "12 – 14 Jan" for more days
function jobDays(j) {
  const a = new Date(j.starts + 'T12:00'), b = new Date(a); b.setDate(b.getDate() + j.days - 1);
  const f = new Intl.DateTimeFormat(LOCALE(), { day: 'numeric', month: 'short', ...(a.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
  return j.days > 1 ? f.formatRange(a, b) : f.format(a);
}
const daysWord = (n) => (n === 1 ? t('1 day') : t('{n} days', { n }));

/* ---------- Book ---------- */
// rate: the professional's day rate in euro as the page shows it, or 0. The database reads the price itself
function bookWin(p, rate = 0) {
  if (!me()) { toast(t('Make your profile first.')); location.hash = '#/edit/new'; return; }
  const first = (p.name || '').split(' ')[0];
  const today = new Date(), next = new Date(); next.setDate(next.getDate() + 7);
  const title = input('', { placeholder: t('e.g. Music video'), maxlength: 120 });
  const place = input('', { placeholder: t('City or place'), maxlength: 80 });
  const starts = input(isoDay(next), { type: 'date', min: isoDay(today) });
  const note = area('', { placeholder: t('What you need from them, and anything they should know.'), rows: 3, maxlength: 1200 });
  let days = 1;
  const count = h('div', { class: 'bk-count' }), sum = h('div', { class: 'bk-sum' });
  const draw = () => {
    const step = (d, ic, label) => h('button', { type: 'button', class: 'btn round', 'aria-label': label, disabled: days + d < 1 || days + d > 60, onclick: () => { days += d; draw(); } }, ic);
    put(count, step(-1, '−', t('One day less')), h('b', { 'aria-live': 'polite' }, daysWord(days)), step(1, '+', t('One day more')));
    put(sum, rate ? [h('span', {}, `${euro(rate * 100)} × ${days}`), h('b', {}, euro(rate * 100 * days))] : h('span', {}, t('{name} answers with a price.', { name: first })));
  };
  draw();
  openWin(t('Book {name}', { name: first }), h('div', { class: 'form bk-form' },
    h('label', {}, h('span', {}, t('The job')), title),
    h('div', { class: 'row2' }, h('label', {}, h('span', {}, t('First day')), starts), h('div', { class: 'bk-f' }, h('span', {}, t('How many days')), count)),
    h('label', {}, h('span', {}, t('Where')), place),
    h('label', {}, h('span', {}, t('A few words')), note),
    sum, h('p', { class: 'hint' }, t('You pay only after {name} says yes. The money waits with Roardino until the job is done.', { name: first }))),
  (close) => [
    h('button', { type: 'button', class: 'btn', onclick: close }, t('Cancel')),
    h('button', { type: 'button', class: 'btn main', onclick: async (e) => {
      const b = e.currentTarget;
      if (!title.value.trim()) { toast(t('Write what the job is.')); return title.focus(); }
      if (!starts.value) { toast(t('Choose the first day.')); return starts.focus(); }
      b.disabled = true;
      const { data, error } = await sb.rpc('roardino_book', { person: p.id, title: title.value.trim(), place: place.value.trim(), note: note.value.trim(), starts: starts.value, days });
      if (error) { b.disabled = false; return toast(jobErr(error)); }
      close(); toast(t('Sent to {name}', { name: first })); location.hash = `#/jobs/${data}`;
    } }, t('Send request'))]);
}
const JOB_ERRORS = ['Booking is not open yet.', 'Make your profile first.', 'Choose a day from today on.', 'Too many requests for one day.', 'You have asked them for these days already.', 'This job has moved on. Look at it again.', 'You can talk once a job is paid.'];
const jobErr = (e) => { const m = JOB_ERRORS.find((x) => String(e?.message || '').includes(x)); return m ? t(m) : errText(e); };

/* ---------- Jobs ---------- */
// what a job's state is called, from the side that looks at it, and the colour of its dot
function jobState(j, pro) {
  return {
    asked: pro ? [t('Answer it'), 'act'] : [t('Waiting for an answer'), 'wait'],
    priced: pro ? [t('Waiting for an answer'), 'wait'] : [t('Answer it'), 'act'],
    accepted: pro ? [t('Waiting for payment'), 'wait'] : [t('Pay to book'), 'act'],
    declined: [t('Declined'), 'off'], cancelled: [t('Cancelled'), 'off'],
    paid: [t('Booked'), 'ok'], problem: [t('We are looking at it'), 'act'],
    done: [pro && j.sent_at ? t('Paid to you') : t('Done'), 'ok'], refunded: [t('Money returned'), 'off'],
  }[j.status] || [j.status, 'off'];
}
const jobChip = (j, pro) => { const [w, k] = jobState(j, pro); return h('span', { class: 'bk-state ' + k }, h('i'), w); };
const payFn = async (body) => {
  const { data, error } = await sb.functions.invoke('roardino-pay', { body });
  if (error) { let m = ''; try { m = (await error.context.json()).error; } catch { /* no words came back */ } throw new Error(m || t('Payments are not open yet.')); }
  return data || {};
};
let jobsSide = 'all';
async function viewJobs() {
  document.title = 'Roardino · ' + t('Jobs');
  const box = h('div', { class: 'bk-list' }, h('p', { class: 'wait' }, t('Loading…'))), tabs = h('div', { class: 'bk-tabs' }), payBox = h('div');
  frame('jobs', h('div', { class: 'head ind-head' }, h('h1', { class: 'ind-title' }, t('Jobs')), h('span', { class: 'grow' }), tabs), payBox, box);
  const uid = session.user.id;
  const [{ data, error }, { data: payee }] = await Promise.all([
    sb.from('roardino_jobs').select('*, client_p:roardino_people!roardino_jobs_client_person_fkey(id,avatar), pro_p:roardino_people!roardino_jobs_pro_person_fkey(id,avatar)').or(`client.eq.${uid},pro.eq.${uid}`).order('updated_at', { ascending: false }).limit(300),
    sb.from('roardino_payees').select('ready').eq('user_id', uid).maybeSingle()]);
  if (error) throw error;
  await sign(data.flatMap((j) => [j.client_p?.avatar, j.pro_p?.avatar]));
  if (data.some((j) => j.pro === uid && ['accepted', 'paid', 'done'].includes(j.status) && !j.sent_at) && !payee?.ready) put(payBox, payCard(!!payee));
  const draw = () => {
    const both = data.some((j) => j.pro === uid) && data.some((j) => j.client === uid);
    put(tabs, both ? seg([['all', t('All')], ['pro', t('I work')], ['client', t('I booked')]], jobsSide, (k) => { jobsSide = k; draw(); }) : null);
    const rows = data.filter((j) => !both || jobsSide === 'all' || j[jobsSide] === uid);
    put(box, rows.length ? rows.map((j) => {
      const pro = j.pro === uid, who = pro ? j.client_name : j.pro_name;
      return h('a', { class: 'card bk-row', href: `#/jobs/${j.id}` }, avatar({ name: who, avatar: (pro ? j.client_p : j.pro_p)?.avatar }),
        h('span', { class: 'bk-row-t' }, h('b', {}, j.title), h('small', {}, [who, jobDays(j), j.place].filter(Boolean).join(' · '))),
        h('span', { class: 'bk-row-m' }, j.total && !['declined', 'cancelled', 'refunded'].includes(j.status) ? h('b', {}, euro(pro ? j.total - j.fee : j.total)) : null, jobChip(j, pro)));
    }) : h('div', { class: 'empty' }, h('b', {}, t('No jobs yet')), t('Open someone in Industry and press Book. The jobs people ask you for show here too.'),
      h('div', { class: 'acts', style: { justifyContent: 'center' } }, h('a', { class: 'btn main', href: '#/people' }, icon('people'), t('Industry')))));
  };
  draw();
}
// the professional gives Stripe their bank account once, on Stripe's own page; Roardino never sees it
const PAY_COUNTRIES = ['GR', 'CY', 'BG', 'AT', 'BE', 'CH', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GB', 'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK'];
function payCard(begun) {
  const names = new Intl.DisplayNames([LOCALE()], { type: 'region' });
  const land = h('select', { class: 'input', 'aria-label': t('Where is your bank account?') }, PAY_COUNTRIES.map((c) => h('option', { value: c }, names.of(c))));
  return h('section', { class: 'card bk-payee' }, h('div', { class: 'bk-row-t' }, h('b', {}, begun ? t('Finish your payment details') : t('Where should we send your money?')),
    h('small', {}, t('You give your bank account to Stripe, on its own page. Roardino never sees it.'))), begun ? null : land,
  h('button', { type: 'button', class: 'btn main', onclick: async (e) => { const b = e.currentTarget; b.disabled = true; try { location.href = (await payFn({ do: 'payee', country: land.value })).url; } catch (er) { b.disabled = false; toast(er.message); } } }, begun ? t('Continue') : t('Add bank account')));
}

let jobLive = null;
function jobQuiet() { if (jobLive) { try { sb.removeChannel(jobLive.ch); } catch { /* gone */ } clearInterval(jobLive.timer); jobLive = null; } }
async function viewJob(id) {
  const uid = session.user.id;
  const read = async () => {
    const { data, error } = await sb.from('roardino_jobs').select('*, client_p:roardino_people!roardino_jobs_client_person_fkey(id,avatar,headline), pro_p:roardino_people!roardino_jobs_pro_person_fkey(id,avatar,headline)').eq('id', id).maybeSingle();
    if (error) throw error;
    return data;
  };
  let j = await read().catch((e) => { if (/uuid/i.test(e.message || '')) return null; throw e; });
  if (!j) return frame('jobs', h('div', { class: 'empty' }, h('b', {}, t('Not found')), t('This job does not exist or is not yours.')));
  document.title = `${j.title} · Roardino`;
  const pro = j.pro === uid, mineJob = pro || j.client === uid;
  const other = pro ? j.client_name : j.pro_name, op = pro ? j.client_p : j.pro_p, first = other.split(' ')[0];
  const [{ data: payee }] = await Promise.all([pro ? sb.from('roardino_payees').select('ready').eq('user_id', uid).maybeSingle() : { data: null }, sign([op?.avatar])]);
  const main = h('div', { class: 'bk-job' });
  let paying = location.hash.endsWith('/paid') && j.status === 'accepted'; // Stripe sends a paid client back to this address
  const step = async (word, price, b) => {
    if (b) b.disabled = true;
    const { error } = await sb.rpc('roardino_job_step', { job: id, step: word, ...(price ? { price } : {}) });
    if (error) { toast(jobErr(error)); if (b) b.disabled = false; }
    if (!error && word === 'done') payFn({ do: 'release', job: id }).catch(() => {}); // else the hourly round sends it
    j = await read(); draw();
  };
  const priceWin = () => {
    const f = input(j.total ? String(j.total / 100) : '', { type: 'text', inputmode: 'decimal', maxlength: 8, placeholder: '€' });
    const left = h('p', { class: 'hint' });
    const cents = () => { const v = f.value.trim().replace(',', '.'); return /^\d{1,5}(\.\d{1,2})?$/.test(v) ? Math.round(Number(v) * 100) : 0; };
    const calc = () => { left.textContent = cents() >= 5000 ? t('{fee} stays with Roardino, {net} comes to you.', { fee: euro(Math.round(cents() * j.fee_rate / 100)), net: euro(cents() - Math.round(cents() * j.fee_rate / 100)) }) : t('The price for all {days}, at least €50.', { days: daysWord(j.days) }); };
    f.addEventListener('input', calc); calc();
    openWin(t('Your price'), h('div', { class: 'form' }, h('label', {}, h('span', {}, t('For the whole job, in euro')), f), left), (close) => [
      h('button', { type: 'button', class: 'btn', onclick: close }, t('Cancel')),
      h('button', { type: 'button', class: 'btn main', onclick: (e) => { if (cents() < 5000 || cents() > 5000000) return toast(t('Write a price from €50 to €50,000.')); const b = e.currentTarget; step('price', cents(), b).then(close); } }, t('Send price'))]);
    if (!isPhone()) f.focus();
  };
  const no = (word) => h('button', { type: 'button', class: 'btn', onclick: async (e) => { const b = e.currentTarget; if (await ask(pro ? t('Say no to this job?') : t('Cancel this request?'), word)) step('no', null, b); } }, word);
  const yes = (label) => h('button', { type: 'button', class: 'btn main', onclick: (e) => step('yes', null, e.currentTarget) }, icon('check'), label);
  const draw = () => {
    if (!main.isConnected && main.childNodes.length) return;
    const paid = ['paid', 'problem', 'done'].includes(j.status), talk = j.room && mineJob ? h('a', { class: 'btn' + (j.status === 'paid' ? ' main' : ''), href: `#/chat/${j.room}` }, icon('talk'), t('Talk to {name}', { name: first })) : null;
    const wrong = () => h('button', { type: 'button', class: 'btn', onclick: async (e) => { const b = e.currentTarget; if (await ask(t('Tell us something went wrong? The money stays with Roardino until we look at it.'), t('Tell Roardino'))) step('problem', null, b); } }, icon('flag'), t('Something went wrong'));
    const [say, acts] = !mineJob ? [t('You see this as an administrator.'), []] : {
      asked: pro ? [j.total ? t('{name} asks for you at your own rate.', { name: first }) : t('{name} asks for your price.', { name: first }), [j.total ? yes(t('Accept')) : h('button', { type: 'button', class: 'btn main', onclick: priceWin }, t('Give a price')), j.total ? h('button', { type: 'button', class: 'btn', onclick: priceWin }, t('Another price')) : null, no(t('Decline'))]]
        : [t('{name} has your request. We tell you here when they answer.', { name: first }), [no(t('Cancel request'))]],
      priced: pro ? [t('{name} has your price. We tell you here when they answer.', { name: first }), [h('button', { type: 'button', class: 'btn', onclick: priceWin }, t('Change the price')), no(t('Decline'))]]
        : [t('{name} can do it for {price}.', { name: first, price: euro(j.total) }), [yes(t('Accept {price}', { price: euro(j.total) })), no(t('Cancel request'))]],
      accepted: pro ? [t('You said yes. The job is booked when {name} pays.', { name: first }), [no(t('Decline'))]]
        : paying ? [t('Your payment is on its way. This page changes by itself.'), []]
          : [t('{name} said yes. Pay to book them; the money waits with Roardino until the job is done.', { name: first }), [h('button', { type: 'button', class: 'btn main', onclick: async (e) => { const b = e.currentTarget; b.disabled = true; try { const { url } = await payFn({ do: 'checkout', job: id }); location.href = url; } catch (er) { b.disabled = false; toast(er.message); } } }, t('Pay {price}', { price: euro(j.total) })), no(t('Cancel request'))]],
      paid: pro ? [t('Booked and paid. The money comes to you when the job is done.'), [talk, wrong()]]
        : [t('Booked. When the job is done, say so and {name} is paid.', { name: first }), [talk, h('button', { type: 'button', class: 'btn', onclick: async (e) => { const b = e.currentTarget; if (await ask(t('Is the job done? {name} is paid now.', { name: first }), t('It is done'), false)) step('done', null, b); } }, icon('check'), t('The job is done')), wrong()]],
      problem: [t('We are looking at it and will write to you both. The money stays with Roardino until then.'), [talk, pro ? null : h('button', { type: 'button', class: 'btn', onclick: (e) => step('done', null, e.currentTarget) }, icon('check'), t('It is solved, pay {name}', { name: first }))]],
      done: [pro ? (j.sent_at ? t('{price} is on its way to your bank.', { price: euro(j.total - j.fee) }) : payee?.ready ? t('The job is done. Your money is on its way.') : t('The job is done. Add your bank account to be paid.')) : t('Done. Thank you for working through Roardino.'), [talk]],
      declined: [pro ? t('You said no to this job.') : t('{name} cannot do it this time.', { name: first }), pro ? [] : [h('a', { class: 'btn main', href: '#/people' }, icon('people'), t('Find someone else'))]],
      cancelled: [pro ? t('{name} took the request back.', { name: first }) : t('You took the request back.'), []],
      refunded: [pro ? t('The money went back to {name}.', { name: first }) : t('Your money went back to your card. It can take a few days to show.'), []],
    }[j.status];
    const at = { asked: 0, priced: 0, accepted: 1, paid: 2, problem: 2, done: 3 }[j.status];
    const row = (k, v, cls) => (v ? h('div', { class: 'bk-line' + (cls ? ' ' + cls : '') }, h('span', {}, k), h('b', {}, v)) : null);
    const who = h(op?.id ? 'a' : 'div', { class: 'bk-who', href: op?.id ? `#/p/${op.id}` : null }, avatar({ name: other, avatar: op?.avatar }), h('span', { class: 'bk-row-t' }, h('b', {}, other), h('small', {}, pro ? t('asks for you') : op?.headline || t('works for you'))));
    put(main,
      h('div', { class: 'bk-job-head' }, h('a', { class: 'btn round', href: '#/jobs', title: t('Jobs'), 'aria-label': t('Jobs') }, icon('left')), h('h1', {}, j.title), jobChip(j, pro)),
      at == null ? null : h('ol', { class: 'bk-steps' }, [t('Asked'), t('Agreed'), t('Paid'), t('Done')].map((w, i) => h('li', { class: i <= at ? 'on' : '', 'aria-current': i === at ? 'step' : null }, h('i'), w))),
      h('div', { class: 'bk-two' },
        h('section', { class: 'card bk-card' }, h('p', { class: 'bk-say' }, say), acts.filter(Boolean).length ? h('div', { class: 'acts bk-acts' }, acts) : null, j.note ? h('p', { class: 'bk-note' }, j.note) : null),
        h('section', { class: 'card bk-card' }, who, row(t('When'), `${jobDays(j)} (${daysWord(j.days)})`), row(t('Where'), j.place),
          j.total ? [pro ? [row(t('Price'), euro(j.total)), row(t('Roardino keeps {n}%', { n: Number(j.fee_rate) }), '− ' + euro(j.fee)), row(t('You get'), euro(j.total - j.fee), 'sum')] : row(paid ? t('You paid') : t('Total'), euro(j.total), 'sum')] : row(t('Price'), t('Not yet')))),
      pro && !payee?.ready && ['accepted', 'paid', 'done'].includes(j.status) && !j.sent_at ? payCard(!!payee) : null);
  };
  frame('jobs', main);
  draw();
  jobQuiet();
  // the other side's answer shows by itself; after paying, the page also asks until the payment is heard
  const again = async () => { if (!location.hash.startsWith(`#/jobs/${id}`)) return jobQuiet(); const n = await read().catch(() => null); if (n && n.updated_at !== j.updated_at) { j = n; if (j.status !== 'accepted') paying = false; draw(); } };
  let left = 20;
  const ch = sb.channel('rd-job-' + id).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'roardino_jobs', filter: `id=eq.${id}` }, again).subscribe();
  jobLive = { ch, timer: setInterval(() => { if (paying && left-- <= 0) { paying = false; draw(); } if (paying || !document.hidden) again(); }, paying ? 3000 : 20000) };
}
// the bell's words: "word|job id|title"
function jobNote(n) {
  const [word, id, ...rest] = String(n.text || '').split('|'), text = rest.join('|'), who = n.who?.name || t('Someone');
  return { id, say: ({
    asked: t('{who} asks for you: {text}', { who, text }), priced: t('{who} gave a price: {text}', { who, text }), accepted: t('{who} said yes: {text}', { who, text }),
    declined: t('{who} said no: {text}', { who, text }), cancelled: t('{who} took a request back: {text}', { who, text }), paid: t('Booked and paid: {text}', { text }),
    problem: t('Something went wrong with: {text}', { text }), done: t('Done: {text}', { text }), sent: t('Your money is on its way: {text}', { text }), refunded: t('The money went back: {text}', { text }),
  })[word] || text };
}

// the day rates this viewer may see, put on the people of a list
async function bookRates(people) {
  const { data } = await sb.from('roardino_rates').select('person_id,rate').limit(2000);
  const by = new Map((data || []).map((x) => [x.person_id, Number(x.rate?.from) || 0]));
  people.forEach((p) => { p._rate = by.get(p.id) || 0; });
}

/* ---------- the new look: a profile ---------- */
function bookHead(p, { own, stats, theirStories, photos, followBtn, contactList, rate, facts, pic }) {
  const first = (p.name || '').split(' ')[0], from = Number(rate?.from) || 0;
  const cover = p.data?.cover || pic || photos[0] || p.avatar;
  const box = own && p.data?.cover ? coverOf(p, true) : h('div', { class: 'me-cover pic', style: cover && urlOf(cover) ? bg(cover) : {} }, cover && urlOf(cover) ? '' : h('span', { class: 'bkp-ini' }, initials(p.name)));
  const c = contactList().filter(Boolean);
  const num = (n, label, w) => h(w ? 'button' : 'span', { type: w ? 'button' : null, class: 'bkp-n', onclick: w ? () => peopleList(p, w) : null }, h('b', {}, String(n ?? 0)), ' ', label);
  const more = own ? null : h('button', { type: 'button', class: 'btn round', title: t('More'), 'aria-label': t('More'), onclick: () => personMenu(p, p.owner) }, icon('dots'));
  return h('section', { class: 'bkp' },
    h('div', { class: 'bkp-pic' }, box, h('div', { class: 'bkp-name' }, h('h1', {}, p.name), h('p', {}, [(p.kinds || []).slice(0, 2).map(kindName).join(', '), p.city].filter(Boolean).join(' · ')))),
    h('aside', { class: 'card bkp-side' },
      h('div', { class: 'bkp-who' }, h('div', { class: theirStories.length ? 'bkp-av has' : 'bkp-av', role: theirStories.length ? 'button' : null, title: theirStories.length ? t('Stories') : null, onclick: theirStories.length ? () => openStories(theirStories, 0) : null }, avatar(p)),
        h('p', {}, p.headline || p.bio || (p.handle ? '@' + p.handle : ''))),
      p.minor ? h('span', { class: 'chip', style: { '--c': '#e0a33a' } }, h('i'), t('Under 18 · with a parent')) : null,
      from ? h('div', { class: 'bkp-rate' }, h('b', {}, euro(from * 100)), h('span', {}, t('a day'))) : own ? h('p', { class: 'hint' }, t('Add your day rate in Edit profile, so people can book you at once.')) : null,
      facts.length ? h('div', { class: 'bkp-facts' }, facts.slice(0, 4).map(([k, v]) => h('div', { class: 'bk-line' }, h('span', {}, t(k)), h('b', {}, v)))) : null,
      h('div', { class: 'bkp-nums' }, num(stats?.posts, t('posts')), num(stats?.followers, t('followers'), 'followers'), num(stats?.following, t('following'), 'following')),
      own ? h('div', { class: 'bkp-acts' }, h('a', { class: 'btn main bkp-book', href: `#/edit/${p.id}` }, icon('edit'), t('Edit profile')))
        : h('div', { class: 'bkp-acts' }, p.minor ? null : h('button', { type: 'button', class: 'btn main bkp-book', onclick: () => bookWin(p, from) }, t('Book {name}', { name: first })), h('div', { class: 'bkp-two' }, followBtn, more)),
      c.length ? h('div', { class: 'acts bkp-contact' }, c) : null));
}

/* ---------- for the administrator: every job that closed and what stays with Roardino ---------- */
let deskMonth = '';
async function viewDesk() {
  document.title = 'Roardino · ' + t('Jobs and percentage');
  const top = h('div'), box = h('div', { class: 'bk-list' }, h('p', { class: 'wait' }, t('Loading…')));
  const fee = input(String(Number(bookCfg.fee)), { type: 'text', inputmode: 'decimal', maxlength: 5, class: 'input bk-fee', 'aria-label': t('Your percentage') });
  frame('jobs', h('div', { class: 'head ind-head' }, h('h1', { class: 'ind-title' }, t('Jobs and percentage')), h('span', { class: 'grow' }),
    h('label', { class: 'bk-fee-l' }, h('span', {}, t('Your percentage')), fee, h('b', {}, '%')),
    h('button', { type: 'button', class: 'btn', onclick: async (e) => {
      const n = Number(fee.value.replace(',', '.'));
      if (!(n >= 0 && n <= 50) || !fee.value.trim()) return toast(t('Write a percentage from 0 to 50.'));
      const b = e.currentTarget; b.disabled = true;
      const { data, error } = await sb.rpc('roardino_fee', { n }); b.disabled = false;
      if (error) return fail(error);
      bookCfg.fee = data; toast(t('From the next request on: {n}%', { n: Number(data) }));
    } }, t('Save'))), top, box);
  const load = async () => {
    const [{ data: money, error }, { data: jobs, error: e2 }] = await Promise.all([sb.rpc('roardino_jobs_money'), sb.from('roardino_jobs').select('*').order('updated_at', { ascending: false }).limit(500)]);
    if (error || e2) throw error || e2;
    const month = (d) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Athens', year: 'numeric', month: '2-digit' }).format(new Date(d)).slice(0, 7);
    const now = month(new Date());
    const name = (m) => new Intl.DateTimeFormat(LOCALE(), { month: 'long', year: 'numeric' }).format(new Date(m + '-15T12:00'));
    const draw = () => {
      const m = deskMonth || now, x = money.find((r) => r.month === m) || { jobs: 0, paid: 0, mine: 0 };
      const months = [...new Set([now, ...money.map((r) => r.month)])];
      const big = (label, v, cls = '') => h('div', { class: cls }, h('small', {}, label), h('b', {}, v));
      put(top, h('section', { class: 'card bk-desk' }, big(t('Yours, before Stripe\'s own fee'), euro(Number(x.mine)), 'big'), big(t('Paid by clients'), euro(Number(x.paid))), big(t('Jobs closed'), String(x.jobs)),
        h('select', { class: 'input', 'aria-label': t('Month'), onchange: (e) => { deskMonth = e.target.value; draw(); } }, months.map((k) => h('option', { value: k, selected: k === m }, name(k))))));
      const hot = (j) => j.status === 'problem';
      const rows = jobs.filter((j) => hot(j) || month(j.paid_at || j.updated_at) === m).sort((a, b) => hot(b) - hot(a));
      put(box, rows.length ? rows.map((j) => {
        const act = (to, word, q) => h('button', { type: 'button', class: 'btn', onclick: async (e) => { const b = e.currentTarget; if (!(await ask(q, word, false))) return; b.disabled = true; try { await payFn({ do: 'settle', job: j.id, to }); toast(t('Done')); await load(); } catch (er) { b.disabled = false; toast(er.message); } } }, word);
        return h('div', { class: 'card bk-row' + (hot(j) ? ' hot' : '') }, h('span', { class: 'bk-row-t' }, h('b', {}, j.title), h('small', {}, [t('{client} booked {pro}', { client: j.client_name, pro: j.pro_name }), jobDays(j), j.place].filter(Boolean).join(' · ')),
          hot(j) ? h('span', { class: 'acts bk-acts' }, act('client', t('Give the money back'), t('Give {price} back to {name}?', { price: euro(j.total), name: j.client_name })), act('pro', t('Pay the professional'), t('Pay {price} to {name}?', { price: euro(j.total - j.fee), name: j.pro_name }))) : null),
          h('span', { class: 'bk-row-m' }, j.total ? h('b', {}, euro(j.total)) : null, j.total && j.paid_at && j.status !== 'refunded' ? h('small', {}, t('{fee} yours', { fee: euro(j.fee) })) : null, deskChip(j)));
      }) : h('div', { class: 'empty' }, h('b', {}, t('No jobs in this month'))));
    };
    draw();
  };
  await load();
}
const deskChip = (j) => { const [w, k] = { asked: [t('Asked'), 'wait'], priced: [t('Asked'), 'wait'], accepted: [t('Waiting for payment'), 'wait'], declined: [t('Declined'), 'off'], cancelled: [t('Cancelled'), 'off'], paid: [t('Booked'), 'ok'], problem: [t('Needs you'), 'act'], done: j.sent_at ? [t('Professional paid'), 'ok'] : [t('Done, waits for their bank'), 'wait'], refunded: [t('Money returned'), 'off'] }[j.status]; return h('span', { class: 'bk-state ' + k }, h('i'), w); };
