# 13 - Speichersystem

## Ziel

Spielstände möglichst verlustfrei speichern – auch für eine kleine
Freundesrunde ohne eigenen Server.

## Was gespeichert wird

- Kompletter Spielzustand als JSON (siehe Zustandsmodell in `07`).
- Meta: Version, Zeitstempel, Spielzeit.

## Speicher-Optionen im Vergleich

| Option | Vorteile | Nachteile |
|---|---|---|
| localStorage | simpel, synchron, überall verfügbar | ~5 MB, nur Strings, bei Browser-Reset weg |
| IndexedDB | groß, strukturiert, async | komplexer, anfangs Overkill |
| Cookie | überall lesbar | ~4 KB, wird bei jeder Anfrage gesendet → ungeeignet |
| Datei-Export/Import | portables Backup, teilbar | manuell |
| File System Access API | echte Dateien auf der Platte, automatisches Backup | nur Chromium, Berechtigung evtl. erneut nötig |
| Cloud (Server/Supabase) | geräteübergreifend, nie verloren | Kosten, Auth, Datenschutz, Backend nötig |
| Desktop-Wrapper | lokale Dateien + Cloud | kein reines Browser-Spiel mehr |

## Empfehlung

### v1

- `localStorage` als Hauptspeicher
- **3 Auto-Backup-Slots** (Ringpuffer, rotierend)
- **Export/Import** als JSON-Datei (Backup + Übertragen zwischen URLs/Geräten)

### v1.1: Auto-Backup-Ordner (Design)

1. **Einstellung:** Button „Backup-Ordner wählen" unter Daten.
2. **Ordnerwahl:** `window.showDirectoryPicker({ mode: "readwrite" })` –
   Nutzer wählt einmal einen Ordner (z. B. `…\saves\`).
3. **Handle merken:** Das Verzeichnis-Handle in **IndexedDB** ablegen
   (in `localStorage` nicht möglich).
4. **Berechtigung prüfen:** `queryPermission({ mode: "readwrite" })` beim
   Start; bei `prompt` einen Button „Backup-Zugriff erneuern" anzeigen.
5. **Schreiben:** pro Auto-Save rotierend `slot-1.json`, `slot-2.json`,
   `slot-3.json`; optional zusätzlich zeitgestempelte Dateien
   (`gotc-YYYY-MM-DD_HH-mm.json`, die letzten 10 behalten).
6. **Fallback:** `localStorage` bleibt immer aktiv; in Firefox/Safari wird
   die Option ausgeblendet.
7. **UI:** „Letztes Backup: … → saves\slot-2.json" plus Warnung bei
   abgelaufener Berechtigung.

### später

- Cloud-Sync, wenn geräteübergreifend gespielt wird.

## Format & Versionierung

- `version`-Feld im Save.
- Migrationen von Version N → N+1 beim Laden.
- Vorwärtskompatibel lesen: unbekannte Felder ignorieren, nie hart crashen.
- Kompression (z. B. LZ-String) erst, wenn der Save groß wird.

## Speicher-Rhythmus

- Auto-Save alle 10–30 s und beim Schließen (`beforeunload` / `visibilitychange`).
- Backup-Slots rotieren (Slot 1 → 2 → 3 → 1 …).
- Vor weltbewegenden Aktionen (Welt-Reset) einen Extra-Snapshot.

## Wichtig zu wissen

- Browser-Speicher hängt an URL/Origin: neuer Host → Spielstände per
  Export/Import übertragen.
- „Browserdaten löschen" entfernt localStorage → deshalb Datei-Backups.

## Für Freunde

- Spielstand als JSON-Datei teilen: Export → Datei schicken → Import.
