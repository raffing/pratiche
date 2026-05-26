# Pratiche OS

Base architetturale per un sistema operativo filesystem-first per studi tecnici.

## Inizio rapido

Installa le dipendenze:

```bash
npm install
```

Avvia in sviluppo:

```bash
npm run dev
```

Esegui la build di produzione:

```bash
npm run build
```

## Cosa è già implementato

- Struttura metadata centralizzata in `.pratiche`
- Schema TypeScript + validazione Zod
- Engine di metadata per importare cartelle come pratiche
- Mapping UUID ↔ relative path
- Workspace Electron + React + TypeScript
- API IPC tra renderer e main
- Motore di scrittura JSON con persistenza
- Watcher filesystem iniziale (core)

## Prossimi passi

1. Allargare il core metadata con task, note, commenti e riferimenti file
2. Gestione versioning avanzata e snapshot
3. Conflitti multi-macchina e stato `missing`/`conflict`
4. Shell UI con navigazione e gestione pratiche
