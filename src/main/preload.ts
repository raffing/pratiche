import { contextBridge, ipcRenderer } from 'electron'
import type { ProjectReference, RootConfig } from '../shared/types'

contextBridge.exposeInMainWorld('api', {
  selectRootDirectory: (): Promise<string | null> => ipcRenderer.invoke('app/select-root-directory'),
  selectProjectDirectory: (): Promise<string | null> => ipcRenderer.invoke('app/select-project-directory'),
  initializeWorkspace: (rootPath: string): Promise<RootConfig> => ipcRenderer.invoke('app/initialize-workspace', rootPath),
  getProjects: (rootPath: string): Promise<ProjectReference[]> => ipcRenderer.invoke('app/get-projects', rootPath),
  importProjectFolder: (rootPath: string, absolutePath: string, title?: string): Promise<ProjectReference> =>
    ipcRenderer.invoke('app/import-project-folder', rootPath, absolutePath, title),
  openProjectFolder: (rootPath: string, projectId: string): Promise<void> =>
    ipcRenderer.invoke('app/open-project-folder', rootPath, projectId)
})
