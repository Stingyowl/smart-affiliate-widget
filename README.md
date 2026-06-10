# Smart Affiliate Widget

## Was es macht

Ein Node.js-Server, der Produkt-Empfehlungen per REST API ausliefert. Ein JS-Widget, das auf allen 5 Affiliate-Sites eingebettet wird und automatisch die passenden Amazon-Produkte zur jeweiligen Kategorie anzeigt.

## Architektur

```
smart-widget/
├── server.js       # Express API (Node.js)
├── products.json   # Produkte pro Site/Kategorie (manuell kuratiert)
├── widget.js       # Client-seitiges Widget (JS)
├── wp-plugin.php   # WordPress MU Plugin (automatische Einbindung)
└── package.json
```

## Deployment via hPanel

### 1. Node.js App anlegen
- hPanel → Websites → Node.js
- Neue App erstellen
- Name: `smart-widget`
- Node.js Version: 20.x oder 22.x
- Start command: `node server.js`
- Port: `3000` (oder was Hostinger vergibt)

### 2. Dateien hochladen
- Per FTP oder hPanel File Manager:
  - `server.js`
  - `products.json`
  - `widget.js`
  - `package.json`
- In das App-Verzeichnis hochladen

### 3. Dependencies installieren
- hPanel: Im Node.js-Bereich auf "Install Dependencies" klicken
- Oder per SSH falls verfügbar: `cd app-dir && npm install`

### 4. Domain zuweisen
- Der App eine Subdomain zuweisen, z.B. `widget.pflanzengecko.de`
- Oder unter einem Pfad laufen lassen

### 5. WordPress MU Plugin aktivieren
- `wp-plugin.php` in ALLE 5 Sites kopieren nach:
  `wp-content/mu-plugins/smart-widget-loader.php`
- In der Datei die URL anpassen:
  ```php
  define('SMART_WIDGET_API_URL', 'https://DEINE-APP-URL');
  ```

## API Endpoints

| Endpoint | Beschreibung |
|---|---|
| `GET /api/health` | Status & Stats |
| `GET /api/products?site=pflanzengecko.de` | Alle Kategorien |
| `GET /api/products?site=pflanzengecko.de&category=giessen` | Produkte einer Kategorie |
| `GET /api/random?site=pflanzengecko.de` | 3 zufällige Produkte |
| `GET /go/pflanzengecko.de/giessen/0` | Redirect-Tracker |

## Widget einbinden

### Automatisch (über das MU Plugin)
Das Widget erscheint automatisch auf jeder Seite, wenn das MU Plugin aktiv ist.

### Per Shortcode
```
[smart_widget category="giessen" title="💧 Bewässerung"]
```

### Per HTML
```html
<div class="smart-widget" data-sw-category="giessen" data-sw-title="Empfehlungen"></div>
<script src="API_URL/widget.js" data-sw-site="pflanzengecko.de"></script>
```

## Produkte aktualisieren

`products.json` editieren und App neu starten (hPanel: Restart).
Oder `products.json` per API aktualisierbar machen (zukünftig).
