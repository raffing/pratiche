export type ProjectState = 'active' | 'completed' | 'archived' | 'missing'

export interface RootConfig {
  rootDirectoryPath: string
  metadataFolderName: string
  metadataRootPath: string
  createdAt: string
  updatedAt: string
  configVersion: number
  watcherEnabled: boolean
}

export interface ProjectReference {
  id: string
  title: string
  relativePath: string
  state: ProjectState
  createdAt: string
  updatedAt: string
  metadataVersion: number
  sourceChecksum: string
  version: number
}

export interface TaskItem {
  id: string
  parentId: string | null
  title: string
  description?: string
  state: ProjectState
  createdAt: string
  updatedAt: string
  assignedTo?: string
  mentions?: string[]
  children: string[]
}

export interface NoteItem {
  id: string
  authorId?: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface CommentItem {
  id: string
  authorId?: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface VersionEntry {
  id: string
  createdAt: string
  changeSummary: string
  sourceChecksum: string
  projectVersion: number
}

export type ConflictType =
  | 'missingDirectory'
  | 'pathMismatch'
  | 'metadataDivergence'
  | 'fileLock'
  | 'versionDrift'

export type ConflictStatus = 'none' | 'detected' | 'pendingResolution' | 'resolved'

export interface ConflictRecord {
  projectId: string
  conflictType: ConflictType
  status: ConflictStatus
  detectedAt: string
  localSnapshot: Record<string, unknown>
  externalSnapshot: Record<string, unknown> | null
}

export interface ProjectMetadata extends ProjectReference {
  description: string
  tasks: TaskItem[]
  notes: NoteItem[]
  comments: CommentItem[]
  references: string[]
  history: VersionEntry[]
  conflict: ConflictRecord | null
}

export interface ProjectIndex {
  projects: ProjectReference[]
}

export interface PathMap {
  byPath: Record<string, string>
  byId: Record<string, string>
}

export interface UserRecord {
  id: string
  name: string
  email?: string
  role?: string
  createdAt: string
}

export interface GlobalVersions {
  versions: VersionEntry[]
}
