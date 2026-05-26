import { promises as fs } from 'fs'
import path from 'path'
import crypto from 'crypto'

export async function ensureDir(dirPath: string): Promise<void> {
  await fs.mkdir(dirPath, { recursive: true })
}

export async function pathExists(pathToCheck: string): Promise<boolean> {
  try {
    await fs.access(pathToCheck)
    return true
  } catch {
    return false
  }
}

export async function readJsonFile<T>(filePath: string, fallback?: T): Promise<T> {
  try {
    const contents = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(contents) as T
  } catch (error) {
    if (fallback !== undefined) {
      return fallback
    }
    throw error
  }
}

export async function writeJsonFile<T>(filePath: string, data: T): Promise<void> {
  const body = JSON.stringify(data, null, 2) + '\n'
  await ensureDir(path.dirname(filePath))
  await fs.writeFile(filePath, body, 'utf-8')
}

export function stableStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`
  }

  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const objectValue = value as Record<string, unknown>
    const keys = Object.keys(objectValue).sort()
    return `{${keys
      .map((key) => `${JSON.stringify(key)}:${stableStringify(objectValue[key])}`)
      .join(',')}}`
  }

  return JSON.stringify(value)
}

export function hashObject(value: unknown): string {
  const serialized = stableStringify(value)
  return crypto.createHash('sha256').update(serialized).digest('hex')
}

export function normalizeRelativePath(rootPath: string, absolutePath: string): string {
  const relativePath = path.relative(rootPath, absolutePath)
  const normalized = relativePath.split(path.sep).join('/')
  if (normalized.startsWith('..') || path.isAbsolute(normalized)) {
    throw new Error(`Path is outside of root directory: ${absolutePath}`)
  }
  return normalized
}
