const { test } = require('node:test');
const assert = require('node:assert/strict');
const { lade, datenpaket } = require('./hilfen');

const Varianz = lade(
    '05_Daten/pruefe_datenpaket.js',
    '06_Prototyp/js/daten/datenpaket-schema.js',
    '06_Prototyp/js/daten/schnittstelle.js'
);

test('Schema-Kopie entspricht 05_Daten/datenpaket_v1.schema.json', () => {
    assert.deepEqual(Varianz.DATENPAKET_SCHEMA, datenpaket('datenpaket_v1.schema.json'),
        'Schema neu übernehmen: node 06_Prototyp/werkzeuge/schema-uebernehmen.js');
});

test('Kartonagen-Paket besteht die Prüfung', () => {
    const ergebnis = Varianz.daten.pruefe(datenpaket('datenpaket_kartonagen.json'));
    assert.equal(ergebnis.ok, true);
    assert.deepEqual(ergebnis.fehler, []);
    assert.ok(ergebnis.hinweise.some((h) => h.includes('SYNTHETIC')));
});

test('Fehlerbeispiel liefert die drei absichtlichen Fehler', () => {
    const ergebnis = Varianz.daten.pruefe(datenpaket('datenpaket_fehlerbeispiel.json'));
    assert.equal(ergebnis.ok, false);
    assert.equal(ergebnis.fehler.length, 3);
});

test('Ungültiges JSON wird mit Dateinamen gemeldet', () => {
    const ergebnis = Varianz.daten.pruefeText('{ kein json', 'kaputt.json');
    assert.equal(ergebnis.ok, false);
    assert.equal(ergebnis.inhalt, null);
    assert.match(ergebnis.fehler[0], /kaputt\.json/);
});

test('Übersicht zählt die Blöcke des Kartonagen-Pakets', () => {
    const u = Varianz.daten.uebersicht(datenpaket('datenpaket_kartonagen.json'));
    const anzahl = Object.fromEntries(u.bloecke.map((b) => [b.label, b.anzahl]));
    assert.equal(u.kennzeichnung, 'SYNTHETIC');
    assert.equal(anzahl.Varianten, 18);
    assert.equal(anzahl.Kunden, 75);
    assert.equal(anzahl['Aufträge'], 2600);
});
