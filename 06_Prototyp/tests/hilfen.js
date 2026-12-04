// Lädt die Browser-Skripte des Prototyps in Node, damit die Logik ohne Browser testbar ist.
const fs = require('node:fs');
const path = require('node:path');

globalThis.window = globalThis;

const WURZEL = path.join(__dirname, '..', '..');

function lade(...dateien) {
    dateien.forEach((datei) => require(path.join(WURZEL, datei)));
    return globalThis.Varianz;
}

function datenpaket(name) {
    return JSON.parse(fs.readFileSync(path.join(WURZEL, '05_Daten', name), 'utf8'));
}

module.exports = { lade, datenpaket };
