import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron'
import path from 'path'
import { MetadataStorage } from '../core/metadata'

let mainWindow: BrowserWindow | null = null

function getPreloadPath(): string {
  return path.join(__dirname, 'preload.js')
}

function getRendererUrl(): string {
  if (app.isPackaged) {
    return `file://${path.join(__dirname, '../renderer/index.html')}`
  }
  return 'http://localhost:5173'
}

function createWindow(): void {
  const preloadPath = getPreloadPath()
  console.log('Electron preload path:', preloadPath)

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (app.isPackaged) {
    mainWindow.loadURL(getRendererUrl())
  } else {
    mainWindow.loadURL(getRendererUrl())
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('app/select-root-directory', async () => {
  const result = await dialog.showOpenDialog({ properties: ['openDirectory'] })
  if (result.canceled || result.filePaths.length === 0) {
    return null
  }
  return result.filePaths[0]
})

ipcMain.handle('app/select-project-directory', async () => {
  const result = await dialog.showOpenDialog({ properties: ['openDirectory'] })
  if (result.canceled || result.filePaths.length === 0) {
    return null
  }
  return result.filePaths[0]
})

ipcMain.handle('app/initialize-workspace', async (_, rootPath: string) => {
  const storage = new MetadataStorage(rootPath)
  return storage.initializeWorkspace()
})

ipcMain.handle('app/get-projects', async (_, rootPath: string) => {
  const storage = new MetadataStorage(rootPath)
  return storage.listProjects()
})

ipcMain.handle('app/import-project-folder', async (_, rootPath: string, folderPath: string, title?: string) => {
  const storage = new MetadataStorage(rootPath)
  return storage.importProjectFolder(folderPath, title)
})

ipcMain.handle('app/open-project-folder', async (_, rootPath: string, projectId: string) => {
  const storage = new MetadataStorage(rootPath)
  const project = await storage.loadProject(projectId)
  if (!project) {
    throw new Error('Project not found')
  }
  await shell.openPath(storage.resolveProjectAbsolutePath(project.relativePath))
})
