# Itinerary – Offline-App

Offline-Version der Tour-App (Ueberrest / ROTTEN). Enthält nur die App-Hülle – keine Tourdaten.
Daten kommen per Code aus der Claude-App: Infos → Offline-App aktualisieren → Code kopieren → hier Infos → Daten einfügen.

Installieren: Adresse in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

## Auto-Sync
`data.enc` enthält die Tourdaten **verschlüsselt** (AES-256-GCM). Der Schlüssel liegt nur in der Claude-App (privat) und in der Offline-App auf dem iPhone – nicht hier.
Eine geplante Aufgabe aktualisiert `data.enc` an Tour-Tagen dreimal täglich (`tools/pack.mjs`).
