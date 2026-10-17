/* ---------------- sync between devices (Supabase) ----------------
   One document per family, like the old artifact database's progress/main. The Supabase project only exposes
   two functions (supabase/setup.sql): rt_get(code) and rt_put(code, doc, updated). The table itself is
   locked, so only someone who knows the long random sync code can read or write that family's progress.
   Rules (same as the old connectDb): the newer updatedAt wins, the server never takes an older copy, and a
   device that has never synced takes the server copy unless it got further (so a blank phone can't wipe her
   progress). No pulls during a battle; the battle itself is saved locally (see battle persistence). */
const SYNC_KEY = LS_KEY + "-sync";
let syncCfg = (() => { try{ return JSON.parse(localStorage.getItem(SYNC_KEY)) || null; }catch(e){ return null; } })();
let syncTimer = null, syncState = syncCfg ? "connecting…" : "off", syncBusy = false;
const saveSyncCfg = () => { try{ syncCfg ? localStorage.setItem(SYNC_KEY, JSON.stringify(syncCfg)) : localStorage.removeItem(SYNC_KEY); }catch(e){} };
function syncRpc(fn, body, keepalive){
  return fetch(`${syncCfg.url.replace(/\/+$/, "")}/rest/v1/rpc/${fn}`, {method:"POST", keepalive:!!keepalive,
    headers:{"Content-Type":"application/json", apikey:syncCfg.key, Authorization:"Bearer " + syncCfg.key}, body:JSON.stringify(body)})
    .then(r => r.ok ? r.json() : r.text().then(t => Promise.reject(new Error(`${r.status} ${t.slice(0, 80)}`))));
}
async function syncPull(){
  if(!syncCfg || syncBusy || session) return;
  syncBusy = true;
  try{
    const res = await syncRpc("rt_get", {p_code:syncCfg.code}), remote = res && res.doc;
    const takeRemote = remote && ((remote.updatedAt||0) > (state.updatedAt||0) || (!syncCfg.synced && (remote.steps||0) >= (state.steps||0)));
    if(takeRemote){
      state = merge(JSON.parse(JSON.stringify(remote)));
      try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){}
      if(view==="home" || view==="parent") render();
    } else if(state.updatedAt > 0 && (!remote || (state.updatedAt||0) > (remote.updatedAt||0))) await syncRpc("rt_put", {p_code:syncCfg.code, p_doc:state, p_updated:state.updatedAt});
    syncCfg.synced = true; syncCfg.last = Date.now(); saveSyncCfg(); syncState = "on";
  }catch(e){ syncState = "can't reach the server (" + e.message + "), will retry"; }
  syncBusy = false;
  if(view==="parent") { const el = document.getElementById("syncstatus"); if(el) el.textContent = syncStatusText(); }
}
function syncPush(keepalive){
  if(!syncCfg || !syncCfg.synced) return Promise.resolve();
  return syncRpc("rt_put", {p_code:syncCfg.code, p_doc:state, p_updated:state.updatedAt}, keepalive)
    .then(() => { syncCfg.last = Date.now(); saveSyncCfg(); syncState = "on"; })
    .catch(e => { syncState = "offline, will send later (" + e.message + ")"; });
}
/* Called from save(): push a couple of seconds after the last change. */
function syncSoon(now){ if(!syncCfg || !syncCfg.synced) return; clearTimeout(syncTimer); syncTimer = setTimeout(syncPush, now ? 0 : 2000); }
document.addEventListener("visibilitychange", () => { if(!syncCfg) return; if(document.visibilityState==="hidden"){ clearTimeout(syncTimer); syncPush(true); } else syncPull(); });
window.addEventListener("online", () => syncPull());
APP_START.push(() => { if(syncCfg) syncPull(); });
function newSyncCode(){ const a = new Uint8Array(18); crypto.getRandomValues(a); return Array.from(a, x => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("").replace(/(.{6})(?=.)/g, "$1-"); }
const syncStatusText = () => syncCfg ? `Sync ${syncState}${syncCfg.last ? ` · last synced ${new Date(syncCfg.last).toLocaleString(undefined, {month:"short", day:"numeric", hour:"numeric", minute:"2-digit"})}` : ""}` : "Sync is off. Progress stays on this device.";
SETTINGS_PANELS.push(() => `<div class="panel"><h3>Sync between devices</h3>
  <div class="muted" style="font-size:13px">Keeps her progress the same on every phone. Set up the free Supabase project once (see README: “Sync setup”), then enter the same three things on each device.</div>
  ${syncCfg ? `<div style="font-size:14px"><b>Connected</b> · code <code>${esc(syncCfg.code)}</code></div>
      <div class="muted" style="font-size:13px" id="syncstatus">${esc(syncStatusText())}</div>
      <div class="row"><button class="btn soft" style="flex:1" data-a="syncnow">Sync now</button><button class="btn oops" style="flex:1" data-a="syncoff">Turn off</button></div>`
  : `<div class="field"><label for="sy-url">Supabase project URL</label><input type="text" id="sy-url" placeholder="https://xxxx.supabase.co" autocomplete="off"></div>
      <div class="field"><label for="sy-key">Supabase anon key</label><input type="text" id="sy-key" placeholder="eyJ…" autocomplete="off"></div>
      <div class="field"><label for="sy-code">Family sync code</label><input type="text" id="sy-code" placeholder="Same code on every device" autocomplete="off">
        <button class="link" style="align-self:flex-start;padding-left:0" data-a="synccode">Make a new code (first device only)</button></div>
      <button class="btn primary" data-a="syncon">Connect</button>
      <div class="muted" style="font-size:13px">${esc(syncStatusText())}</div>`}</div>`);
ACTIONS.synccode = () => { document.getElementById("sy-code").value = newSyncCode(); };
ACTIONS.syncon = () => {
  const url = document.getElementById("sy-url").value.trim(), key = document.getElementById("sy-key").value.trim(), code = document.getElementById("sy-code").value.trim();
  if(!/^https:\/\/.+/.test(url) || key.length < 20 || code.replace(/-/g, "").length < 16){ dialog(`<h3>Almost</h3><div class="muted">Fill in the project URL (https://…), the anon key, and a sync code of at least 16 letters.</div>`, [{label:"OK"}]); return; }
  syncCfg = {url, key, code, synced:false}; saveSyncCfg(); syncState = "connecting…"; render();
  syncPull().then(() => render());
};
ACTIONS.syncnow = () => { syncPull().then(() => render()); };
ACTIONS.syncoff = () => dialog(`<h3>Turn off sync on this device?</h3><div class="muted">Her progress stays on this phone; other devices keep theirs.</div>`, [{label:"Keep it on", cls:"primary"},{label:"Turn off", cls:"oops", fn:() => { syncCfg = null; saveSyncCfg(); syncState = "off"; render(); }}]);
