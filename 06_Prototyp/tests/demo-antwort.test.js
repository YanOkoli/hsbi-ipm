const { test } = require('node:test');
const assert = require('node:assert/strict');
const { lade, datenpaket } = require('./hilfen');

const Varianz = lade(
    '06_Prototyp/js/state.js',
    '06_Prototyp/js/analyse/kennzahlen.js',
    '06_Prototyp/js/prompt/prompt-bausteine.js',
    '06_Prototyp/js/prompt/prompt-builder.js',
    '06_Prototyp/js/ki/antwortformat.js',
    '06_Prototyp/js/ki/ki-client.js'
);

const kartonagen = datenpaket('datenpaket_kartonagen.json');
const ids = new Set(kartonagen.varianten.map((v) => v.Variante));
const kennzahlen = Varianz.kennzahlen.berechne(kartonagen);
const ENTFERNEND = ['streichen', 'ersetzen', 'zusammenlegen', 'standardisieren'];

function antwort(radikalitaet, projektmanagement = { qualitaet: 66, kosten: 65, zeit: 64 }) {
    const state = structuredClone(Varianz.state);
    state.daten.inhalt = kartonagen;
    state.daten.kennzahlen = kennzahlen;
    state.strategien.radikalitaet = radikalitaet;
    Object.assign(state.projektmanagement, projektmanagement);
    return Varianz.kiClient.demoAntwort({ offenePunkte: [] }, state);
}

function entfernte(a) {
    return a.empfehlungen.filter((e) => ENTFERNEND.includes(e.massnahme) && e.titel !== 'Sortiment auf die Grundformate der A-Varianten ausrichten')
        .map((e) => e.varianten[0].split('_')[0]);
}

test('Ohne Datenpaket keine Maßnahmen, aber eine Datenlücke', () => {
    const a = Varianz.kiClient.demoAntwort({ offenePunkte: [] }, structuredClone(Varianz.state));
    assert.deepEqual(a.empfehlungen, []);
    assert.equal(a.datenluecken.length, 1);
    assert.deepEqual(Varianz.antwortformat.pruefe(a), []);
});

for (let stufe = 1; stufe <= 5; stufe++) {
    test(`Stufe ${stufe}: gültiges Antwortformat und nur Varianten aus den Daten`, () => {
        const a = antwort(stufe);
        assert.deepEqual(Varianz.antwortformat.pruefe(a), []);
        a.empfehlungen.forEach((e) => e.varianten.forEach((v) => assert.ok(ids.has(v), v)));
        const weg = entfernte(a);
        assert.equal(new Set(weg).size, weg.length, 'jede Variante höchstens einmal entfernt');
        assert.ok(!weg.includes('K16'), 'Zukunftsvariante bleibt');
        assert.ok(!weg.includes('K18'), 'A-Sonderlocke mit positivem DB II bleibt');
    });
}

test('Stufe 1 schließt nur die Auslaufvariante ab', () => {
    assert.deepEqual(entfernte(antwort(1)), ['K15']);
});

test('Stufe 2 ersetzt die C-Variante K03 durch K14', () => {
    const e = antwort(2).empfehlungen.find((x) => x.massnahme === 'ersetzen');
    assert.equal(e.titel, 'K03 durch K14 ersetzen');
    assert.match(e.begruendung, /\+14 % Volumen/);
});

test('Höhere Radikalität entfernt mindestens so viele Varianten', () => {
    const anzahl = [1, 2, 3, 4, 5].map((s) => entfernte(antwort(s)).length);
    anzahl.slice(1).forEach((n, i) => assert.ok(n >= anzahl[i], anzahl.join(', ')));
});

test('Hohes Terminziel sortiert nach Zeithorizont', () => {
    const ordnung = { kurzfristig: 0, mittelfristig: 1, langfristig: 2 };
    const reihe = antwort(5, { qualitaet: 30, kosten: 30, zeit: 90 }).empfehlungen.map((e) => ordnung[e.zeithorizont]);
    assert.deepEqual(reihe, reihe.slice().sort((a, b) => a - b));
});

test('Annahmen und Datenlücken der Kennzahlen werden übernommen', () => {
    const a = antwort(3);
    assert.ok(a.annahmen.some((x) => x.includes('Rüstvorgänge')));
    assert.ok(a.annahmen.some((x) => x.includes('Zukunftsvarianten (K16)')));
    assert.ok(a.datenluecken.some((x) => x.includes('Kapazitäten')));
});
