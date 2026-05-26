import { EventEmitter } from 'events'
import { watch, FSWatcher } from 'fs'
import path from 'path'

export type WorkspaceEvent = {
  eventType: 'rename' | 'change'
  fullPath: string
  source: 'workspace' | 'metadata'
}

export class WorkspaceWatcher extends EventEmitter {
  private watchers: FSWatcher[] = []

  constructor(private rootPath: string, private metadataRoot: string) {
    super()
  }

  start(): void {
    this.watchDirectory(this.rootPath, 'workspace')
    this.watchDirectory(this.metadataRoot, 'metadata')
  }

  stop(): void {
    this.watchers.forEach((watcher) => watcher.close())
    this.watchers = []
  }

  private watchDirectory(directory: string, source: 'workspace' | 'metadata'): void {
    try {
      const watcher = watch(directory, { recursive: true }, (eventType, filename) => {
        if (!filename) {
          return
        }

        const fullPath = path.join(directory, filename)
        this.emit('change', {
          eventType: eventType === 'change' ? 'change' : 'rename',
          fullPath,
          source
        } as WorkspaceEvent)
      })

      this.watchers.push(watcher)
    } catch (error) {
      this.emit('error', error)
    }
  }
}
