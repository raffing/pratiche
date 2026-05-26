# Software Design Specification (SDS)

## Riferimento iniziale

L’app deve partire da una struttura tipo:

- Campomarino

  - Preparare la variante del progetto

    - Eliminare le voci che non servono dal computo metrico

    - Inserire le nuove voci

    - Trovare i file ufficiali consenati

- Scuola De Amicis

  - Fare render aggiornato della rampa di accesso

    - vedere i file mandati dal collega di Angelo

- Alessandro Festa

  - Preparare i calcoli per le cerchiature

    - vedere i file consegnati da Sabino

Questa struttura rappresenta:

- Pratiche

- Task

- Sotto-task

Le pratiche possono essere collegate oppure no ad una directory del filesystem.


# 1. Obiettivo dell’app

Applicazione desktop Windows e Android orientata al filesystem per la gestione:

- pratiche

- task

- sotto-task

- note

- riferimenti a file

- riferimenti a cartelle

L’app deve funzionare come layer operativo sopra directory reali dello studio tecnico.


# 2. Concetto principale

Ogni pratica può essere associata ad una directory reale del filesystem.

Esempio:

Visualizzazione pratica:

- Campomarino

Directory reale:

- `C:\\Users\\raffi\\OneDrive\\Lavoro\\1 - Lavoro\\Lavori in corso\\STU\\Sisma Molise\\01mol\_Baldassarre Anna`

Il nome mostrato nell’interfaccia:

- può coincidere con la directory

- può essere personalizzato

Le pratiche possono anche non avere una directory associata.


# 3. Directory madre e path relativi

Ogni macchina configura una directory madre locale.

Esempio macchina 1:

- `C:\\Users\\raffi\\OneDrive\\Lavoro\\1 - Lavoro\\Lavori in corso`

Esempio macchina 2:

- `C:\\Users\\raffaele\\OneDrive\\Lavoro\\1 - Lavoro\\Lavori in corso`

Le pratiche devono salvare:

- path relativo

- non path assoluto

Esempio:

- `STU\\Sisma Molise\\01mol\_Baldassarre Anna`

In questo modo:

- il progetto resta raggiungibile su macchine diverse

- cambia solo la root locale


# 4. Importazione pratiche dal filesystem

L’utente può:

- trascinare cartelle nell’app

- selezionare cartelle dal filesystem

Quando una cartella viene importata:

- diventa una pratica

- vengono creati i dati metadata necessari

- i task vengono associati alla directory

I nomi delle pratiche devono essere cliccabili per:

- aprire la directory nel filesystem


# 5. Persistenza dati nel filesystem

I dati dell’app devono essere salvati nel filesystem.

Ogni pratica deve avere:

- metadati

- task

- stato

- commenti

- note

Tutto deve essere salvato in una struttura dedicata dentro:

- la directory della pratica  
oppure

- una cartella metadata nella directory madre

La directory deve diventare:

- contenitore documenti

- database locale della pratica


# 6. Struttura task

Ogni pratica contiene:

- task

- sotto-task annidati

Esempio:

- Campomarino

  - Preparare la variante del progetto

    - Eliminare le voci che non servono dal computo metrico

    - Inserire le nuove voci

I task devono supportare:

- completamento

- archiviazione

- ripristino

- ordinamento

- filtri

- note

- commenti

- assegnazione utenti


# 7. Stato pratiche e task

Pratiche e task devono poter essere:

- attivi

- completati

- archiviati

Anche gli elementi archiviati o completati devono poter:

- tornare attivi

Lo stato deve essere persistito nel filesystem.


# 8. Ordinamento dinamico lista

La lista può funzionare in due modalità:

- ordinamento fisso

- ordinamento dinamico

Nel sistema dinamico:

- gli elementi più modificati salgono in alto

- comportamento simile alle chat

Esempi di interazioni:

- aggiunta task

- modifica task

- aggiunta sotto-task

- commenti

- note


# 9. Note e commenti

Devono esistere:

- note pratica

- note task

- commenti pratica

- commenti task

- note libere non associate

Tutti i dati devono essere salvati nel filesystem.


# 10. Mentioning file e cartelle

Nei task si deve poter usare un sistema tipo:

- `@computo\_metrico\_Alessandro Festa.dcf`

Il sistema deve:

- cercare live i file nella directory della pratica

- suggerire match

- associare il riferimento

- rendere cliccabile il file

Esempio risolto:

Input:

- `@computo\_metrico\_Alessandro Festa.dcf`

Path reale:

- `C:\\Users\\raffi\\OneDrive\\Lavoro\\1 - Lavoro\\Lavori in corso\\ABC\\Alessandro Festa\\Computo metrico\\computo\_metrico\_Alessandro Festa.dcf`

Stesso comportamento per:

- subdirectory

- cartelle interne


# 11. Gestione collaboratori

Deve esistere un sistema utenti locale.

Funzioni:

- registrazione collaboratori

- assegnazione task

- mentioning utenti

Esempio:

- tag “Grazia” dentro task 7.1

Per ora:

- nessun account online

- tutto locale

I dati utenti devono essere salvati:

- nella directory madre dello studio


# 12. Gestione date naturali

Espressioni tipo:

- oggi

- domani

devono essere interpretate automaticamente rispetto:

- alla data corrente

Possibilità:

- notifiche

- reminder


# 13. Backup e versionamento

L’app deve supportare:

- esportazione backup zip

- importazione backup

- validazione backup

Devono esistere:

- versioni precedenti

- possibilità di ripristino


# 14. Gestione conflitti

Se due macchine modificano la stessa pratica:

- il conflitto deve essere rilevato

- il sistema deve mostrare le versioni

- l’utente sceglie quale mantenere

Le versioni devono restare disponibili per ripristino.


# 15. Gestione errori path

Se una pratica perde il riferimento filesystem:

- il sistema deve segnalarlo chiaramente

Esempio:

- directory spostata

- directory rinominata

- unità non disponibile


# 16. Filtri e ricerca

La lista deve supportare:

- ricerca

- filtri

- ordinamento

Applicabili a:

- pratiche

- task

- stati

- utenti

- date


# 17. Compatibilità AI e sistemi esterni

L’app deve essere leggibile e modificabile da sistemi AI esterni:

- Codex

- agenti locali

- automazioni

I dati devono essere esposti in formato strutturato:

- JSON

- XML

Obiettivo:

- lettura stato

- modifica task

- aggiornamento pratiche

- interoperabilità esterna


# 18. Considerazioni piattaforma

Possibili stack:

- React + Electron

- React Native

- applicazione HTML dedicata

Vincoli principali:

- forte integrazione filesystem

- sincronizzazione multi-dispositivo

- supporto Android

- aggiornamenti Android

