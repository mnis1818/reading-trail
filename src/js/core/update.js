/* ---------------- app updates ----------------
   GitHub Pages redeploys on every push. The service worker (Workbox, skipWaiting + clientsClaim) downloads the new
   files in the background and takes over once they're all in, but this page keeps running the code it started with,
   so a quick close-and-reopen used to show the old version. Now, once a new version is in control, the page reloads
   at a calm moment: on the home screen, with no battle running, no dialog open and nothing being typed (or the next
   time she gets back there). A paused battle is saved, so it survives the reload. The app also asks for a new
   version whenever it comes back to the front, because a phone often resumes the app instead of starting it again. */
const APP_BUILD = (/[?&]v=([0-9a-f]+)/.exec((document.currentScript || {}).src || "") || [])[1] || "dev";
const APP_BUILT = document.documentElement.dataset.built || "";
let updateWaiting = false;
function maybeApplyUpdate(){
  if(!updateWaiting || view!=="home" || session || document.querySelector(".overlay")) return;
  const a = document.activeElement;
  if(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  try{   // never reload twice within a minute, whatever happens
    const last = +sessionStorage.getItem("rt-update-reload") || 0;
    if(Date.now() - last < 60000) return;
    sessionStorage.setItem("rt-update-reload", String(Date.now()));
  }catch(e){}
  updateWaiting = false; flushNow(); stopAudio(); location.reload();
}
if("serviceWorker" in navigator && location.protocol!=="file:"){
  let hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if(!hadController){ hadController = true; return; }   // first install: this page already runs the newest code
    updateWaiting = true; maybeApplyUpdate();
  });
  document.addEventListener("visibilitychange", () => {
    if(document.visibilityState!=="visible") return;
    navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
    maybeApplyUpdate();
  });
}
SETTINGS_PANELS.push(() => `<div class="panel"><h3>App version</h3><div class="muted" style="font-size:14px">${APP_BUILT ? `Built ${esc(new Date(APP_BUILT + "T12:00").toLocaleDateString(undefined, {month:"short", day:"numeric", year:"numeric"}))} · ` : ""}${esc(APP_BUILD)}.${updateWaiting ? " A new version has arrived; it loads when she's back on the home screen." : ""} New versions download by themselves and load the next time she's on the home screen.</div></div>`);
