// Vega LLC · anonymous, optional site counts. No identifiers, cookies or checkout changes.
(() => {
  'use strict';
  const script = document.currentScript;
  const product = script?.dataset.product;
  const products = ['vega','aiterm','vegarecall','palmscan','horology','expense','ballistic','hushclear','dispatchdesk'];
  const actions = ['preview','interest','outbound','download','purchase'];
  if (!products.includes(product) || window.VegaMetrics || window !== window.top) return;
  const endpoint = 'https://vega-commercial.vega-llc.workers.dev/v1/web';
  const key = 'vega.counts.choice.v1', staff = 'vega.counts.staff', qa = 'vega.counts.qa';
  const visit = 'vega.counts.visit.v1.' + product;
  const channels = ['google','reddit','x','vegalending','instagram','facebook','youtube','tiktok','linkedin','direct','other'];
  const query = new URLSearchParams(location.search);
  const excluded = query.get('vega_staff') === '1' || query.has('vega_qa') ||
    ['qa','test','staff','internal'].includes((query.get('utm_source') || '').toLowerCase());
  const blocked = () => navigator.globalPrivacyControl === true ||
    ['1','yes'].includes(String(navigator.doNotTrack || window.doNotTrack || '').toLowerCase()) ||
    navigator.webdriver || /bot|spider|crawler|headless|lighthouse|preview|scanner|slurp|monitor|facebookexternalhit/i.test(navigator.userAgent);
  // Never contact the collector to discover whether measurement is permitted.
  try {
    if (query.get('vega_staff') === '0') localStorage.removeItem(staff);
    if (query.get('vega_staff') === '1') {
      localStorage.setItem(staff, '1');
      localStorage.removeItem(key);
      sessionStorage.removeItem(visit);
    } else if (excluded) sessionStorage.setItem(qa,'1');
  } catch { return; }
  function choice() {
    try {
      if (excluded || blocked() || localStorage.getItem(staff) || sessionStorage.getItem(qa)) return 'blocked';
      const [state, expires] = (localStorage.getItem(key) || '').split('|');
      if (Number(expires) > Date.now() && ['yes','no'].includes(state)) return state;
    } catch { return 'blocked'; }
    return 'unset';
  }
  function source() {
    let tag = (query.get('utm_source') || '').toLowerCase();
    if (tag === 'twitter') tag = 'x';
    if (tag) return channels.includes(tag) ? tag : 'other';
    if ((query.get('ref') || '').startsWith('vega_')) return 'vegalending';
    if (!document.referrer) return 'direct';
    try {
      const host = new URL(document.referrer).hostname;
      const groups = {
        google:['google.com','google.ca','google.co.uk','google.de','google.fr','google.co.in'],
        reddit:['reddit.com','redd.it'], x:['twitter.com','x.com','t.co'], vegalending:['vegalending.com'],
        instagram:['instagram.com'], facebook:['facebook.com','fb.com'], youtube:['youtube.com','youtu.be'], tiktok:['tiktok.com']
      };
      for (const [name,domains] of Object.entries(groups)) {
        if (domains.some(domain => host === domain || host.endsWith('.' + domain))) return name;
      }
    } catch { /* Only a fixed channel label leaves this device. */ }
    return 'other';
  }
  function emit(target, event, channel) {
    try {
      void fetch(endpoint, {
        method:'POST', mode:'cors', credentials:'omit', cache:'no-store', redirect:'error',
        keepalive:true, referrerPolicy:'no-referrer', headers:{'Content-Type':'text/plain'},
        body: JSON.stringify({product:target,event,channel})
      }).catch(() => {});
    } catch { /* No retry, redirects or changes to the buyer's action. */ }
  }
  function ensureVisit() {
    if (choice() !== 'yes' || document.prerendering || document.visibilityState !== 'visible') return;
    try {
      let channel = sessionStorage.getItem(visit);
      if (!channels.includes(channel)) {
        channel = source();
        sessionStorage.setItem(visit,channel);
        emit(product,'visit',channel);
      }
      return channel;
    } catch { return; }
  }
  const recent = new Map();
  function record(event, target = product) {
    if (!actions.includes(event) || !products.includes(target) || (product !== 'vega' && target !== product)) return;
    const channel = ensureVisit();
    if (!channel) return;
    const mark = target + '/' + event;
    if ((recent.get(mark) || 0) > Date.now()) return;
    recent.set(mark,Date.now()+2000);
    emit(target,event,channel);
  }
  window.VegaMetrics = Object.freeze({record});
  // Optional, separate path. Never override the page's direct links.
  function verifier() {
    const slot = document.querySelector('[data-vega-verify]');
    const hosts = ['vegarecall.com','www.vegarecall.com'];
    if (product !== 'vegarecall' || !slot || location.protocol !== 'https:' ||
        !hosts.includes(location.host) || !window.crypto?.subtle || !window.AbortController) return () => {};
    const file = 'VegaRecall-41.dmg', size = 43969854;
    const expected = 'af9041a457ce41ce6a5f91e57d2be46efdb66ecd5a26084bb49aa00e2d6d6074';
    const url = location.origin + '/downloads/' + file;
    function matches() {
      const links = [...document.querySelectorAll('a[download],a[data-vega-event="download"]')]
        .filter(a=>!a.href.startsWith('blob:') && /\.dmg(?:[?#]|$)/i.test(a.href));
      return links.length > 0 && links.every(a=>a.href === url);
    }
    let running, blobURL;
    const button = document.createElement('button'), status = document.createElement('span');
    button.type = 'button';
    button.textContent = 'Download and verify';
    status.setAttribute('role','status');
    const save = document.createElement('a');
    save.download = file;
    save.textContent = 'Save verified installer';
    function cleanup() {
      running?.abort();
      running = undefined;
      button.disabled = false;
      if (blobURL) URL.revokeObjectURL(blobURL);
      blobURL = undefined;
      save.removeAttribute('href');
      status.textContent = '';
      slot.replaceChildren();
    }
    function show() {
      if (choice() !== 'yes' || !matches()) { cleanup(); return; }
      if (!slot.contains(button)) slot.append(button,' ',status,' ',save);
      save.hidden = !blobURL;
    }
    save.addEventListener('click',e=>{
      if (!matches() || choice() !== 'yes') { e.preventDefault(); cleanup(); }
    });
    button.addEventListener('click',async e=>{
      if (!e.isTrusted || running || blobURL) return;
      if (choice() !== 'yes' || !matches()) { cleanup(); return; }
      const job = running = new AbortController();
      button.disabled = true;
      const valid = () => running === job && !job.signal.aborted && choice() === 'yes' && matches();
      const timer = setTimeout(()=>job.abort(),180000);
      status.textContent = 'Receiving the installer for a local verification…';
      record('download');
      const channel = ensureVisit();
      try {
        const r = await fetch(url,{mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:job.signal});
        if (r.status !== 200 || r.url !== url || !r.body || !valid()) throw Error();
        const reader = r.body.getReader();
        const bytes = new Uint8Array(size);
        let offset = 0;
        while (true) {
          const {done,value} = await reader.read();
          if (done) break;
          if (offset + value.byteLength > size) throw Error();
          bytes.set(value,offset);
          offset += value.byteLength;
        }
        if (offset !== size || !valid()) throw Error();
        const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
        if (hash !== expected || !valid()) throw Error();
        blobURL = URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));
        save.href = blobURL;
        save.hidden = false;
        status.textContent = 'Installer verified. ';
        if (channel) emit(product,'transfer',channel);
      } catch {
        job.abort();
        if (running === job) {
          if (choice() !== 'yes' || !matches()) cleanup();
          else {
            button.disabled = false;
            status.textContent = 'Verification unavailable. Try again or use the regular Download for Mac link.';
          }
        }
      } finally {
        clearTimeout(timer);
        if (running === job) running = undefined;
      }
    });
    window.addEventListener('pagehide',cleanup);
    window.addEventListener('pageshow',show);
    return show;
  }
  function start() {
    const showVerification = verifier();
    const mount = document.querySelector('[data-vega-choice]') || document.querySelector('footer') || document.body;
    const panel = document.createElement('div');
    panel.className = 'vega-counts';
    panel.setAttribute('role','group');
    panel.setAttribute('aria-label','Optional site counts');
    mount.append(panel);
    function render() {
      showVerification();
      const current = choice();
      if (current !== 'yes') {
        try { sessionStorage.removeItem(visit); } catch { /* no storage */ }
      }
      panel.replaceChildren();
      if (current === 'blocked') return;
      const label = document.createElement('small');
      label.textContent = current === 'yes' ? 'Optional site counts are on. ' :
        current === 'no' ? 'Optional site counts are off. ' :
        'Help Vega LLC count visits, clicks and completed verified transfers? We send the product, action and referral category to Cloudflare without a visitor ID. Your choice lasts 30 days on this site, separate from purchase attribution. ';
      panel.append(label);
      function button(title,state) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = title;
        b.addEventListener('click', event => {
          if (!event.isTrusted) return;
          try {
            if (!state) localStorage.removeItem(key);
            else localStorage.setItem(key,state+'|'+(Date.now()+30*86400000));
          } catch { return; }
          render();
          ensureVisit();
          panel.querySelector('button')?.focus({preventScroll:true});
        });
        panel.append(b,document.createTextNode(' '));
      }
      if (current === 'unset') {
        button('Allow counts','yes');
        button('No thanks','no');
      } else if (current === 'yes') button('Turn off counts','no');
      else button('Review choice','');
    }
    render();
    ensureVisit();
    window.addEventListener('storage', e => {
      if (e.key === key || e.key === staff || e.key === null) { render(); ensureVisit(); }
    });
    document.addEventListener('visibilitychange',ensureVisit);
    document.addEventListener('click', e => {
      if (!e.isTrusted || e.button !== 0) return;
      const el = e.target?.closest?.('[data-vega-event]');
      if (!el || el.matches(':disabled,[aria-disabled="true"]')) return;
      record(el.dataset.vegaEvent,el.dataset.vegaProduct || product);
    },true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
