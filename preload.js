const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("menuAPI", {
  onCopy: (cb) => ipcRenderer.on("internal-copy", cb),
  onCut: (cb) => ipcRenderer.on("internal-cut", cb),
  onPaste: (cb) => ipcRenderer.on("internal-paste", cb)
});
