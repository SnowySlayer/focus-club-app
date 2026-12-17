// focus club desktop app: a small window that stays on top and shows the live room.
// It loads the real site, so design changes arrive without a new download.
const { app, BrowserWindow, ipcMain, shell, Menu, screen, session } = require("electron");
const path = require("path");
const fs = require("fs");

const SITE = process.env.FC_SITE || "https://focus-club-sandy.vercel.app";
const START = SITE + "/?widget=1";
const SIZES = { room: { w: 340, h: 290 }, site: { w: 440, h: 760 } };
const prefsFile = () => path.join(app.getPath("userData"), "window.json");
let prefs = { onTop: true, x: null, y: null, sizes: {} };
try { prefs = Object.assign(prefs, JSON.parse(fs.readFileSync(prefsFile(), "utf8"))); } catch (e) {}
const savePrefs = () => { try { fs.writeFileSync(prefsFile(), JSON.stringify(prefs)); } catch (e) {} };

let win = null, mode = "site", sizing = false;
// the size Jess last dragged each view to (room widget / full site), remembered between launches (17 Dec 2026)
const sizeFor = m => { const z = (prefs.sizes || {})[m], d = SIZES[m]; return z && z.w >= 260 && z.h >= 200 && z.w <= 4000 && z.h <= 3000 ? z : d; };

function onScreen(x, y, w, h) {
  return screen.getAllDisplays().some(d => { const a = d.workArea; return x >= a.x - 20 && y >= a.y - 20 && x + w <= a.x + a.width + 20 && y + h <= a.y + a.height + 20; });
}

function createWindow() {
  const s = sizeFor("site");
  const opts = {
    width: s.w, height: s.h, minWidth: 300, minHeight: 240, title: "focus club",
    backgroundColor: "#F7F9F4", alwaysOnTop: !!prefs.onTop, autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true }
  };
  if (prefs.x != null && onScreen(prefs.x, prefs.y, s.w, s.h)) { opts.x = prefs.x; opts.y = prefs.y; }
  win = new BrowserWindow(opts);
  if (prefs.onTop) win.setAlwaysOnTop(true, "floating");
  win.setVisibleOnAllWorkspaces && win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.loadURL(START);

  // links to other sites (and "open the full room") go to the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith(SITE)) { e.preventDefault(); shell.openExternal(url); } });

  win.on("moved", () => { const [x, y] = win.getPosition(); prefs.x = x; prefs.y = y; savePrefs(); });
  win.on("resized", () => {
    if (sizing || win.isMaximized() || win.isFullScreen()) return;
    const [w, h] = win.getSize(); prefs.sizes = Object.assign({}, prefs.sizes, { [mode]: { w, h } }); savePrefs();
  });
  win.webContents.on("context-menu", () => buildMenu().popup({ window: win }));
  win.webContents.on("did-fail-load", (e, code, desc, url, isMain) => {
    if (isMain && code !== -3) win.loadURL("data:text/html," + encodeURIComponent('<body style="font-family:system-ui;background:#F7F9F4;color:#22302A;display:grid;place-items:center;height:100vh;margin:0;text-align:center"><div><p>can\'t reach the focus club right now.</p><p style="opacity:.7">check your internet, then</p><button onclick="location.href=\'' + START + '\'" style="font:inherit;padding:8px 16px;border-radius:10px;border:0;background:#6E9A6A;color:#fff">try again</button></div></body>'));
  });
}

function setMode(m) {
  if (!win || (m !== "room" && m !== "site") || m === mode) return;
  mode = m;
  // full screen or maximised: leave it as she set it; the page fits itself to any size
  if (win.isFullScreen() || win.isMaximized()) return;
  if (win.isMinimized()) win.restore();
  const s = sizeFor(m);
  const [x, y] = win.getPosition(), [w] = win.getSize();
  // keep the right edge where it was, and keep the whole window on the screen it is on
  const a = screen.getDisplayMatching(win.getBounds()).workArea;
  const nw = Math.min(s.w, a.width), nh = Math.min(s.h, a.height);
  const nx = Math.min(Math.max(a.x, x + (w - nw)), a.x + a.width - nw), ny = Math.min(Math.max(a.y, y), a.y + a.height - nh);
  sizing = true; win.setBounds({ x: nx, y: ny, width: nw, height: nh }, true); setTimeout(() => { sizing = false; }, 600);
}

function buildMenu() {
  return Menu.buildFromTemplate([
    { label: "Keep on top", type: "checkbox", checked: !!prefs.onTop, click: (i) => { prefs.onTop = i.checked; savePrefs(); win.setAlwaysOnTop(i.checked, "floating"); } },
    { label: "Open the full site in my browser", click: () => shell.openExternal(SITE) },
    { type: "separator" },
    { label: "Reload", click: () => win.loadURL(START) },
    { label: "Reset window size", click: () => { prefs.sizes = {}; savePrefs(); const cur = mode; mode = ""; setMode(cur); } },
    { label: "Quit focus club", role: "quit" }
  ]);
}

ipcMain.on("fc:mode", (e, m) => setMode(m));
ipcMain.on("fc:open", (e, u) => { if (/^https:\/\//.test(u)) shell.openExternal(u); });

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    if (process.platform === "darwin") {
      Menu.setApplicationMenu(Menu.buildFromTemplate([
        { label: "focus club", submenu: [ { role: "about" }, { type: "separator" }, { label: "Keep on top", type: "checkbox", checked: !!prefs.onTop, click: (i) => { prefs.onTop = i.checked; savePrefs(); win && win.setAlwaysOnTop(i.checked, "floating"); } }, { type: "separator" }, { role: "hide" }, { role: "quit" } ] },
        { role: "editMenu" },
        { label: "View", submenu: [ { label: "Reload", accelerator: "CmdOrCtrl+R", click: () => win && win.loadURL(START) } ] }
      ]));
    } else Menu.setApplicationMenu(null);
    // no camera, microphone, location or other device access: only notifications and copying
    const allowed = new Set(["notifications", "clipboard-sanitized-write"]);
    session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(allowed.has(perm)));
    session.defaultSession.setPermissionCheckHandler((wc, perm) => allowed.has(perm));
    createWindow();
    app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
  app.on("window-all-closed", () => app.quit());
}
