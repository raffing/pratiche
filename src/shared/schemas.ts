import { z } from 'zod'
import {
  CommentItem,
  ConflictRecord,
  GlobalVersions,
  NoteItem,
  PathMap,
  ProjectIndex,
  ProjectMetadata,
  ProjectReference,
  RootConfig,
  TaskItem,
  UserRecord,
  VersionEntry
} from './types'

export const RootConfigSchema = z.object({
  rootDirectoryPath: z.string(),
  metadataFolderName: z.string(),
  metadataRootPath: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  configVersion: z.number(),
  watcherEnabled: z.boolean()
})

export const TaskItemSchema = z.object({
  id: z.string(),
  parentId: z.string().nullable(),
  title: z.string(),
  description: z.string().optional(),
  state: z.union([z.literal('active'), z.literal('completed'), z.literal('archived'), z.literal('missing')]),
  createdAt: z.string(),
  updatedAt: z.string(),
  assignedTo: z.string().optional(),
  mentions: z.array(z.string()).optional(),
  children: z.array(z.string())
})

export const NoteItemSchema = z.object({
  id: z.string(),
  authorId: z.string().optional(),
  content: z.string(),
  createdAt: z.string(),
  updatedAt: z.string()
})

export const CommentItemSchema = z.object({
  id: z.string(),
  authorId: z.string().optional(),
  content: z.string(),
  createdAt: z.string(),
  updatedAt: z.string()
})

export const VersionEntrySchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  changeSummary: z.string(),
  sourceChecksum: z.string(),
  projectVersion: z.number()
})

export const ConflictRecordSchema = z.object({
  projectId: z.string(),
  conflictType: z.enum(['missingDirectory', 'pathMismatch', 'metadataDivergence', 'fileLock', 'versionDrift']),
  status: z.enum(['none', 'detected', 'pendingResolution', 'resolved']),
  detectedAt: z.string(),
  localSnapshot: z.record(z.unknown()),
  externalSnapshot: z.record(z.unknown()).nullable()
})

export const ProjectReferenceSchema = z.object({
  id: z.string(),
  title: z.string(),
  relativePath: z.string(),
  state: z.union([z.literal('active'), z.literal('completed'), z.literal('archived'), z.literal('missing')]),
  createdAt: z.string(),
  updatedAt: z.string(),
  metadataVersion: z.number(),
  sourceChecksum: z.string(),
  version: z.number()
})

export const ProjectMetadataSchema = ProjectReferenceSchema.extend({
  description: z.string(),
  tasks: z.array(TaskItemSchema),
  notes: z.array(NoteItemSchema),
  comments: z.array(CommentItemSchema),
  references: z.array(z.string()),
  history: z.array(VersionEntrySchema),
  conflict: ConflictRecordSchema.nullable()
})

export const ProjectIndexSchema = z.object({
  projects: z.array(ProjectReferenceSchema)
})

export const PathMapSchema = z.object({
  byPath: z.record(z.string(), z.string()),
  byId: z.record(z.string(), z.string())
})

export const UserRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().optional(),
  role: z.string().optional(),
  createdAt: z.string()
})

export const GlobalVersionsSchema = z.object({
  versions: z.array(VersionEntrySchema)
})

export type RootConfigSchemaType = z.infer<typeof RootConfigSchema>
export type ProjectReferenceSchemaType = z.infer<typeof ProjectReferenceSchema>
export type ProjectMetadataSchemaType = z.infer<typeof ProjectMetadataSchema>
export type ProjectIndexSchemaType = z.infer<typeof ProjectIndexSchema>
export type PathMapSchemaType = z.infer<typeof PathMapSchema>
export type GlobalVersionsSchemaType = z.infer<typeof GlobalVersionsSchema>
