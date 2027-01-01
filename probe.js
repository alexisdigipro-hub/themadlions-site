addEventListener('load', () => setTimeout(async () => {
  const z = (t) => new Promise((r) => setTimeout(r, t)), box = NAME.includes('box'), sr = document.querySelector('.sr'), on = () => [...document.querySelectorAll('.sd')].findIndex((e) => e.classList.contains('on')); let el;
  if (box) { el = document.createElement('div'); el.style.cssText = 'position:fixed;left:100px;top:300px;width:200px;height:200px;background:#e1ae58'; document.body.append(el); } else sr.scrollIntoView({ block: 'center' }); await z(1200);
  const out = ['== ' + NAME + ' ' + innerWidth + 'x' + innerHeight + '@' + devicePixelRatio + ' ' + document.visibilityState + (document.hasFocus() ? ' focus' : ' no focus')];
  const rec = async (name, f, ms = 1000) => { const F = [], a = on(); let l = performance.now(), go = 1, q = 0; const t = () => { const n = performance.now(); F.push(n - l); l = n; if (go) requestAnimationFrame(t); }; requestAnimationFrame(t); await z(50); const s = performance.now(); f(); q = performance.now() - s; await z(ms); go = 0;
    const G = F.slice(2).sort((x, y) => x - y); out.push(name + ': moved ' + (((on() - a + 16) % 11) - 5) + ', script ' + q.toFixed(0) + ', frames ' + F.length + ', middle ' + G[G.length >> 1].toFixed(0) + ', p90 ' + G[G.length * .9 | 0].toFixed(0) + ', lost ' + F.reduce((n, x) => n + Math.max(0, Math.round(x / 16.7) - 1), 0) + ' | ' + F.map((x) => Math.round(x)).filter((x) => x > 25).join(' ')); };
  const key = (k) => () => box ? el.animate([{ transform: 'none' }, { transform: 'translateX(800px)' }], 600) : sr.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  await rec('rest', () => {}); for (const k of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowRight']) await rec(k.slice(5), key(k));
  await fetch('/result', { method: 'POST', body: out.join('\n') + (NEXT ? '' : '\nEND') }); if (NEXT) location.href = NEXT; else document.title = 'Measured, you can close this tab';
}, 3000));
