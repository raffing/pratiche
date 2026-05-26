import crypto from 'crypto'
import path from 'path'
import { hashObject, normalizeRelativePath, pathExists, readJsonFile, writeJsonFile, ensureDir } from '../shared/fs-utils'
import {
  GlobalVersionsSchema,
  PathMapSchema,
  ProjectIndexSchema,
  ProjectMetadataSchema,
  ProjectReferenceSchema,
  RootConfigSchema,
  UserRecordSchema
} from '../shared/schemas'
import {
  ConflictRecord,
  GlobalVersions,
  PathMap,
  ProjectIndex,
  ProjectMetadata,
  ProjectReference,
  RootConfig,
  UserRecord
} from '../shared/types'

const METADATA_FOLDER = '.pratiche'
const ROOT_CONFIG_FILE = 'settings.json'
const INDEX_DIR = 'index'
const PROJECTS_DIR = 'projects'
const DB_DIR = 'db'
const USERS_FILE = 'users.json'
const BACKUPS_DIR = 'backups'
const CONFLICTS_DIR = 'conflicts'
const CACHE_DIR = 'cache'
const GLOBAL_VERSIONS_FILE = 'versions.json'

export class MetadataStorage {
  constructor(private rootPath: string, private metadataFolderName = METADATA_FOLDER) {
    this.rootPath = path.resolve(rootPath)
  }

  get metadataRoot(): string {
    return path.join(this.rootPath, this.metadataFolderName)
  }

  getRootConfigPath(): string {
    return path.join(this.metadataRoot, ROOT_CONFIG_FILE)
  }

  getIndexRoot(): string {
    return path.join(this.metadataRoot, INDEX_DIR)
  }

  getProjectsRoot(): string {
    return path.join(this.metadataRoot, PROJECTS_DIR)
  }

  getDBRoot(): string {
    return path.join(this.metadataRoot, DB_DIR)
  }

  getUsersPath(): string {
    return path.join(this.metadataRoot, USERS_FILE)
  }

  getBackupsRoot(): string {
    return path.join(this.metadataRoot, BACKUPS_DIR)
  }

  getConflictsRoot(): string {
    return path.join(this.metadataRoot, CONFLICTS_DIR)
  }

  getCacheRoot(): string {
    return path.join(this.metadataRoot, CACHE_DIR)
  }

  getGlobalVersionsPath(): string {
    return path.join(this.getDBRoot(), GLOBAL_VERSIONS_FILE)
  }

  getProjectFilePath(projectId: string): string {
    return path.join(this.getProjectsRoot(), `${projectId}.json`)
  }

  async initializeWorkspace(): Promise<RootConfig> {
    await ensureDir(this.metadataRoot)
    await ensureDir(this.getIndexRoot())
    await ensureDir(this.getProjectsRoot())
    await ensureDir(this.getDBRoot())
    await ensureDir(this.getBackupsRoot())
    await ensureDir(this.getConflictsRoot())
    await ensureDir(this.getCacheRoot())

    const now = new Date().toISOString()
    const config: RootConfig = {
      rootDirectoryPath: this.rootPath,
      metadataFolderName: this.metadataFolderName,
      metadataRootPath: this.metadataRoot,
      createdAt: now,
      updatedAt: now,
      configVersion: 1,
      watcherEnabled: true
    }

    await writeJsonFile(this.getRootConfigPath(), RootConfigSchema.parse(config))
    await this.ensureIndexFiles()
    await this.ensureUsersFile()
    await this.ensureGlobalVersions()
    return config
  }

  async ensureIndexFiles(): Promise<void> {
    if (!(await pathExists(this.getIndexProjectsPath()))) {
      await writeJsonFile(this.getIndexProjectsPath(), ProjectIndexSchema.parse({ projects: [] }))
    }

    if (!(await pathExists(this.getIndexPathsPath()))) {
      await writeJsonFile(this.getIndexPathsPath(), PathMapSchema.parse({ byPath: {}, byId: {} }))
    }
  }

  async ensureUsersFile(): Promise<void> {
    if (!(await pathExists(this.getUsersPath()))) {
      await writeJsonFile(this.getUsersPath(), { users: [] })
    }
  }

  async ensureGlobalVersions(): Promise<void> {
    if (!(await pathExists(this.getGlobalVersionsPath()))) {
      await writeJsonFile(this.getGlobalVersionsPath(), GlobalVersionsSchema.parse({ versions: [] }))
    }
  }

  getIndexProjectsPath(): string {
    return path.join(this.getIndexRoot(), 'projects.json')
  }

  getIndexPathsPath(): string {
    return path.join(this.getIndexRoot(), 'paths.json')
  }

  async loadRootConfig(): Promise<RootConfig | null> {
    if (!(await pathExists(this.getRootConfigPath()))) {
      return null
    }
    return RootConfigSchema.parse(await readJsonFile<RootConfig>(this.getRootConfigPath()))
  }

  async loadProjectIndex(): Promise<ProjectReference[]> {
    if (!(await pathExists(this.getIndexProjectsPath()))) {
      return []
    }
    const index = ProjectIndexSchema.parse(await readJsonFile<ProjectIndex>(this.getIndexProjectsPath()))
    return index.projects
  }

  async loadPathMap(): Promise<PathMap> {
    if (!(await pathExists(this.getIndexPathsPath()))) {
      return { byPath: {}, byId: {} }
    }
    return PathMapSchema.parse(await readJsonFile<PathMap>(this.getIndexPathsPath()))
  }

  async saveProjectIndex(index: ProjectIndex): Promise<void> {
    await writeJsonFile(this.getIndexProjectsPath(), ProjectIndexSchema.parse(index))
  }

  async savePathMap(map: PathMap): Promise<void> {
    await writeJsonFile(this.getIndexPathsPath(), PathMapSchema.parse(map))
  }

  private toProjectReference(project: ProjectMetadata): ProjectReference {
    const { id, title, relativePath, state, createdAt, updatedAt, metadataVersion, sourceChecksum, version } = project
    return { id, title, relativePath, state, createdAt, updatedAt, metadataVersion, sourceChecksum, version }
  }

  async importProjectFolder(absolutePath: string, title?: string): Promise<ProjectReference> {
    const normalizedPath = path.resolve(absolutePath)
    const relativePath = normalizeRelativePath(this.rootPath, normalizedPath)
    const pathMap = await this.loadPathMap()

    if (pathMap.byPath[relativePath]) {
      throw new Error(`A project already exists for path ${relativePath}`)
    }

    const now = new Date().toISOString()
    const project: ProjectMetadata = {
      id: crypto.randomUUID(),
      title: title?.trim() || path.basename(normalizedPath),
      relativePath,
      state: 'active',
      createdAt: now,
      updatedAt: now,
      metadataVersion: 1,
      sourceChecksum: '',
      version: 1,
      description: '',
      tasks: [],
      notes: [],
      comments: [],
      references: [],
      history: [],
      conflict: null
    }

    project.sourceChecksum = hashObject(project)
    await writeJsonFile(this.getProjectFilePath(project.id), ProjectMetadataSchema.parse(project))

    const index = await this.loadProjectIndex()
    index.push(this.toProjectReference(project))
    await this.saveProjectIndex({ projects: index })

    pathMap.byPath[relativePath] = project.id
    pathMap.byId[project.id] = relativePath
    await this.savePathMap(pathMap)

    return this.toProjectReference(project)
  }

  async loadProject(projectId: string): Promise<ProjectMetadata | null> {
    const projectPath = this.getProjectFilePath(projectId)
    if (!(await pathExists(projectPath))) {
      return null
    }
    return ProjectMetadataSchema.parse(await readJsonFile<ProjectMetadata>(projectPath))
  }

  resolveProjectAbsolutePath(relativePath: string): string {
    return path.resolve(this.rootPath, relativePath)
  }

  async listProjects(): Promise<ProjectReference[]> {
    return this.loadProjectIndex()
  }
}
