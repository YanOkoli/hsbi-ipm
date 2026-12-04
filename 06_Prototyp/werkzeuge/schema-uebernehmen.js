// Übernimmt 05_Daten/datenpaket_v1.schema.json als JavaScript-Datei, weil der Prototyp per
// Doppelklick (file://) läuft und dort kein fetch() auf JSON-Dateien möglich ist.
// Aufruf nach jeder Schemaänderung: node 06_Prototyp/werkzeuge/schema-uebernehmen.js
var fs = require('fs');
var path = require('path');

var quelle = path.join(__dirname, '..', '..', '05_Daten', 'datenpaket_v1.schema.json');
var ziel = path.join(__dirname, '..', 'js', 'daten', 'datenpaket-schema.js');
var schema = JSON.parse(fs.readFileSync(quelle, 'utf8'));

fs.writeFileSync(ziel,
    '// Automatisch erzeugt aus 05_Daten/datenpaket_v1.schema.json, nicht von Hand ändern.\n' +
    '// Neu erzeugen: node 06_Prototyp/werkzeuge/schema-uebernehmen.js\n' +
    'var Varianz = window.Varianz || {};\n' +
    'window.Varianz = Varianz;\n\n' +
    'Varianz.DATENPAKET_SCHEMA = ' + JSON.stringify(schema, null, 4) + ';\n');

console.log('Schema übernommen: ' + path.relative(process.cwd(), ziel));
