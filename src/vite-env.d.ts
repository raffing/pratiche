/// <reference types="vite/client" />
import type { ProjectReference, RootConfig } from './shared/types'

declare global {
  interface Window {
    api: {
      selectRootDirectory: () => Promise<string | null>
      selectProjectDirectory: () => Promise<string | null>
      initializeWorkspace: (rootPath: string) => Promise<RootConfig>
      getProjects: (rootPath: string) => Promise<ProjectReference[]>
      importProjectFolder: (rootPath: string, absolutePath: string, title?: string) => Promise<ProjectReference>
      openProjectFolder: (rootPath: string, projectId: string) => Promise<void>
    }
  }
}

export {}
