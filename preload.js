const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("fcApp", {
  setMode: (m) => ipcRenderer.send("fc:mode", String(m)),
  openExternal: (u) => ipcRenderer.send("fc:open", String(u)),
  version: "1.0.0"
});
