(() => {
  "use strict";
  const key = "vega.measure.v1";
  const ttl = 30 * 86400000;
  const sites = {
    "ai-term.com": "https://aiterm-license.vega-llc.workers.dev",
    "vegarecall.com": "https://vegarecall-licensing.vega-llc.workers.dev",
    "palmscanai.com": "https://palmscanai.com"
  };
  const $ = id => document.getElementById(id);
  const box = $("measurement"), settings = $("measurement-settings");
  const accept = $("allow-count"), decline = $("decline-count"), status = $("choice-status");
  const blocked = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (value && value.until > Date.now() && value.until <= Date.now() + ttl) return value;
      if (value) localStorage.removeItem(key);
    } catch { /* Storage is optional. */ }
    return null;
  };
  let choice = read();
  function display(open) {
    const active = !!choice?.id && !choice.removing;
    box.hidden = !open;
    accept.hidden = blocked() || !!choice?.removing;
    accept.textContent = active ? "Keep enabled" : "Allow";
    decline.textContent = choice?.id ? "Withdraw and delete" : "No thanks";
    status.textContent = choice?.removing ? "Tracking is off. Retry deletion when connected." :
      blocked() ? "Your browser requests no tracking. Measurement is off." :
      active ? "Measurement is on for this browser." : "";
  }
  async function send(action, id) {
    const res = await fetch(sites["ai-term.com"] + "/__vega/" + action, {
      method: "POST", body: new URLSearchParams({id}), credentials: "omit",
      redirect: "error", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(5000)
    });
    if (res.status !== 204) throw new Error("Unavailable");
  }
  function save(value) {
    localStorage.setItem(key, JSON.stringify(value));
    choice = value;
  }
  async function decide(yes) {
    choice = read();
    if (yes && choice?.id) return display(false);
    accept.disabled = decline.disabled = true;
    try {
      const until = Date.now() + ttl;
      if (yes && !blocked()) {
        const id = [...crypto.getRandomValues(new Uint8Array(32))].map(x => x.toString(16).padStart(2,"0")).join("");
        save({until});
        await send("visit", id);
        save({until,id});
      } else {
        if (choice?.id) {
          save({...choice,removing:true});
          await send("forget", choice.id);
        }
        save({until});
      }
      display(false);
    } catch {
      display(true);
      if (!choice?.removing) status.textContent = "Measurement is unavailable. You can keep browsing without it.";
    } finally { accept.disabled = decline.disabled = false; }
  }
  settings.hidden = false;
  display(!choice && !blocked());
  if (choice?.removing || (blocked() && choice?.id)) decide(false);
  accept.onclick = () => decide(true);
  decline.onclick = () => decide(false);
  settings.onclick = () => {
    choice = read();
    display(true);
    $("measurement-info").hidden = false;
    $("how-counted").setAttribute("aria-expanded","true");
    $("how-counted").focus();
  };
  $("how-counted").onclick = event => {
    const info = $("measurement-info");
    info.hidden = !info.hidden;
    event.currentTarget.setAttribute("aria-expanded",String(!info.hidden));
  };
  window.addEventListener("storage", event => {
    if (event.key === key) { choice = read(); display(false); }
  });
  // Keep the direct href for no consent, unavailable storage and modified clicks.
  document.addEventListener("click", async event => {
    if (blocked() || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey || event.isTrusted === false) return;
    const a = event.target.closest('a[href*="utm_content="]');
    if (!a) return;
    const current = read();
    if (!current?.id || current.removing || !/^[a-f0-9]{64}$/.test(current.id)) return;
    const url = new URL(a.href);
    if (url.protocol !== "https:" || !Object.hasOwn(sites,url.host) ||
        url.searchParams.get("utm_source") !== "vegalending") return;
    event.preventDefault();
    const target = sites[url.host];
    // A future product deployment may temporarily lack the referral route.
    try {
      const check = await fetch(target + "/__vega/health", {
        credentials: "omit", referrerPolicy: "no-referrer", redirect: "error",
        signal: AbortSignal.timeout(1500)
      });
      const latest = read();
      if (!check.ok || !/^v1 (aiterm|palm|recall)$/.test(await check.text()) ||
          latest?.id !== current.id || latest.removing || blocked()) {
        location.assign(url.href);
        return;
      }
    } catch {
      location.assign(url.href);
      return;
    }
    const form = document.createElement("form");
    form.method = "post";
    form.action = target + "/__vega/go";
    form.hidden = true;
    for (const [name,value] of Object.entries({id:current.id,placement:url.searchParams.get("utm_content"),
      seconds:Math.ceil((current.until-Date.now())/1000)})) {
      const input = document.createElement("input");
      input.type = "hidden"; input.name = name; input.value = value;
      form.append(input);
    }
    document.body.append(form);
    form.submit();
    setTimeout(() => form.remove(),1000);
  });
})();
