import { useEffect, useState } from 'react'
import type { ProjectReference, RootConfig } from '../shared/types'

function App() {
  const [rootPath, setRootPath] = useState<string | null>(null)
  const [config, setConfig] = useState<RootConfig | null>(null)
  const [projects, setProjects] = useState<ProjectReference[]>([])
  const [statusText, setStatusText] = useState<string>('Seleziona una directory madre per iniziare.')

  useEffect(() => {
    if (rootPath) {
      void loadProjects(rootPath)
    }
  }, [rootPath])

  const loadProjects = async (directory: string) => {
    try {
      const items = await window.api.getProjects(directory)
      setProjects(items)
      setStatusText(items.length > 0 ? 'Progetti caricati.' : 'Nessun progetto ancora importato.')
    } catch (error) {
      setStatusText('Impossibile caricare i progetti: ' + String(error))
    }
  }

  const handleSelectRoot = async () => {
    const electronApi = (window as any).api
    if (!electronApi) {
      setStatusText('Electron API non disponibile. Avvia l’app con Electron.')
      return
    }

    const selected = await electronApi.selectRootDirectory()
    if (selected) {
      setRootPath(selected)
      setStatusText('Directory madre selezionata. Inizializza lo workspace.')
    }
  }

  const handleInitializeWorkspace = async () => {
    if (!rootPath) {
      return
    }
    const electronApi = (window as any).api
    if (!electronApi) {
      setStatusText('Electron API non disponibile. Avvia l’app con Electron.')
      return
    }

    try {
      const workspace = await electronApi.initializeWorkspace(rootPath)
      setConfig(workspace)
      setStatusText('Workspace inizializzato: ' + workspace.metadataRootPath)
      void loadProjects(rootPath)
    } catch (error) {
      setStatusText('Errore inizializzazione workspace: ' + String(error))
    }
  }

  const handleImportProject = async () => {
    if (!rootPath) {
      return
    }
    const electronApi = (window as any).api
    if (!electronApi) {
      setStatusText('Electron API non disponibile. Avvia l’app con Electron.')
      return
    }
    const folder = await electronApi.selectProjectDirectory()
    if (!folder) {
      return
    }

    try {
      const imported = await window.api.importProjectFolder(rootPath, folder)
      setProjects((current) => [...current, imported])
      setStatusText(`Pratica importata: ${imported.title}`)
    } catch (error) {
      setStatusText('Errore importazione pratica: ' + String(error))
    }
  }

  const handleOpenFolder = async (projectId: string) => {
    if (!rootPath) {
      return
    }
    const electronApi = (window as any).api
    if (!electronApi) {
      setStatusText('Electron API non disponibile. Avvia l’app con Electron.')
      return
    }
    await electronApi.openProjectFolder(rootPath, projectId)
  }

  return (
    <div className="app-shell">
      <header>
        <h1>Pratiche OS</h1>
        <p>Layer operativo filesystem-first per studi tecnici.</p>
      </header>

      <section className="control-panel">
        <div>
          <button onClick={handleSelectRoot}>Seleziona directory madre</button>
          <button onClick={handleInitializeWorkspace} disabled={!rootPath}>
            Inizializza workspace
          </button>
          <button onClick={handleImportProject} disabled={!rootPath}>
            Importa pratica
          </button>
        </div>
        <div className="status">
          <strong>Root:</strong> {rootPath ?? 'nessuna directory selezionata'}
          <br />
          <strong>Stato:</strong> {statusText}
        </div>
      </section>

      <section className="project-list">
        <h2>Pratiche</h2>
        {projects.length === 0 ? (
          <p>Non ci sono pratiche importate.</p>
        ) : (
          <ul>
            {projects.map((project) => (
              <li key={project.id}>
                <div className="project-row">
                  <div>
                    <strong>{project.title}</strong>
                    <div className="project-meta">
                      <span>{project.relativePath}</span>
                      <span>{project.state}</span>
                    </div>
                  </div>
                  <button onClick={() => void handleOpenFolder(project.id)}>Apri cartella</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default App
