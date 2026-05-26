const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  selectRootDirectory: () => ipcRenderer.invoke('app/select-root-directory'),
  selectProjectDirectory: () => ipcRenderer.invoke('app/select-project-directory'),
  initializeWorkspace: (rootPath) => ipcRenderer.invoke('app/initialize-workspace', rootPath),
  getProjects: (rootPath) => ipcRenderer.invoke('app/get-projects', rootPath),
  importProjectFolder: (rootPath, absolutePath, title) => ipcRenderer.invoke('app/import-project-folder', rootPath, absolutePath, title),
  openProjectFolder: (rootPath, projectId) => ipcRenderer.invoke('app/open-project-folder', rootPath, projectId)
})
