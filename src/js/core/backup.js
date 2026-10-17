/* ---------------- storage, backup and first run ----------------
   Progress lives in localStorage (reading-trail-v1). navigator.storage.persist() asks the browser not to
   evict it. Export/Import move it between phones or from the old claude.ai version (a JSON file of the
   same `state` object; merge() upgrades older shapes). */
APP_START.push(() => { try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }catch(e){} });
function exportProgress(){
  flushNow();
  const blob = new Blob([JSON.stringify(state, null, 1)], {type:"application/json"}), a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `reading-trail-progress-${todayStr()}.json`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function progressSummary(s){
  return `${s.sessions.length} nights · quest ${s.questNum}, stop ${Math.min(STOPS.length, Math.max(0, s.steps - s.questStart)) + 1} · best ${s.best} ★${s.settings.name ? " · " + esc(s.settings.name) : ""}`;
}
function importProgress(){
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "application/json,.json";
  inp.onchange = () => {
    const f = inp.files[0]; if(!f) return;
    f.text().then(txt => {
      let o; try{ o = JSON.parse(txt); }catch(e){ dialog(`<h3>That file didn't work</h3><div class="muted">It isn't a Reading Trail progress file.</div>`, [{label:"OK"}]); return; }
      if(o && o.data && o.data.stats) o = o.data;   // an export straight from the old app's database
      if(!o || typeof o!=="object" || !o.stats || !o.settings){ dialog(`<h3>That file didn't work</h3><div class="muted">It doesn't look like Reading Trail progress.</div>`, [{label:"OK"}]); return; }
      const incoming = merge(o);
      dialog(`<h3>Load this progress?</h3><div>${progressSummary(incoming)}</div><div class="muted" style="font-size:14px">This replaces what's on this device now (${progressSummary(state)}).</div>`,
        [{label:"Cancel", cls:"soft"},{label:"Load it", cls:"primary", fn:() => { state = incoming; save(); if(typeof syncSoon==="function") syncSoon(true); view = "home"; render(); }}]);
    });
  };
  inp.click();
}
ACTIONS.exportprogress = () => exportProgress();
ACTIONS.importprogress = () => importProgress();
SETTINGS_PANELS.push(() => `<div class="panel"><h3>Backup</h3>
  <div class="muted" style="font-size:13px">Save her progress to a file, or load a file from another phone or from the old claude.ai version.</div>
  <div class="row"><button class="btn soft" style="flex:1" data-a="exportprogress">⬇️ Export progress</button><button class="btn soft" style="flex:1" data-a="importprogress">⬆️ Import progress</button></div></div>`);
/* First run: a fresh device offers to bring her progress over instead of starting from scratch. */
HOME_NOTES.push(() => state.sessions.length || state.hero ? "" : `<div class="tonight" style="border:2px dashed var(--accent)"><span class="te">🧳</span><div style="flex:1;min-width:0">
  <div class="tl" style="font-size:16px">Moving from the old app?</div><div class="muted" style="font-size:13px">${syncCfg ? "Load her saved progress, or connect sync in Grown-ups." : "Connect with the family's connect link, or load a saved progress file."}</div></div>
  ${syncCfg ? "" : `<button class="btn primary" style="min-height:44px;padding:8px 12px;font-size:15px" data-a="syncquick">Connect</button>`}
  <button class="btn soft" style="min-height:44px;padding:8px 12px;font-size:15px" data-a="importprogress">Import</button></div>`);
