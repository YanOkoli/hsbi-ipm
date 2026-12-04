const { test } = require('node:test');
const assert = require('node:assert/strict');
const { lade, datenpaket } = require('./hilfen');

const Varianz = lade(
    '06_Prototyp/js/state.js',
    '06_Prototyp/js/analyse/kennzahlen.js',
    '06_Prototyp/js/prompt/prompt-bausteine.js',
    '06_Prototyp/js/prompt/prompt-builder.js',
    '06_Prototyp/js/ki/antwortformat.js'
);

const kartonagen = datenpaket('datenpaket_kartonagen.json');

function state(mitDaten) {
    const s = structuredClone(Varianz.state);
    Object.assign(s.kontext, { unternehmenstyp: 'mittelständisch', marktpositionierung: 'Differenzierungsstrategie', branche: 'Verpackungsindustrie', produktgruppe: 'Faltkartons' });
    if (mitDaten) {
        s.daten.inhalt = kartonagen;
        s.daten.kennzahlen = Varianz.kennzahlen.berechne(kartonagen);
    }
    return s;
}

test('Prompt enthält Kennzahlen mit allen Varianten-IDs aus den Daten', () => {
    const { prompt, offenePunkte } = Varianz.promptBuilder.baue(state(true));
    assert.match(prompt, /## Daten und Kennzahlen \(im Code berechnet\)/);
    kartonagen.varianten.forEach((v) => assert.ok(prompt.includes('| ' + v.Variante + ' |'), v.Variante));
    assert.ok(!offenePunkte.some((p) => p.startsWith('Daten:')));
});

test('Zahlen stehen ohne Tausendertrennzeichen', () => {
    const { prompt } = Varianz.promptBuilder.baue(state(true));
    assert.match(prompt, /Umsatz 2617,6/);
    assert.ok(!prompt.includes('2.617,6'));
});

test('Prompt verbietet neue Werte und nennt Annahmen und Datenlücken', () => {
    const { prompt } = Varianz.promptBuilder.baue(state(true));
    assert.match(prompt, /Verwende ausschließlich diese Werte und Varianten-IDs/);
    assert.match(prompt, /Rüstvorgänge: Je Kundenauftrag/);
    assert.match(prompt, /Kapazitäten je Arbeitsplatz fehlen/);
});

test('Daten stehen vor den Analyseaufträgen und dem Antwortformat', () => {
    const { prompt } = Varianz.promptBuilder.baue(state(true));
    const daten = prompt.indexOf('## Daten und Kennzahlen');
    assert.ok(daten < prompt.indexOf('## Analyseaufträge'));
    assert.ok(daten < prompt.indexOf('## Antwortformat'));
});

test('Ohne Datenpaket kein Datenabschnitt, aber ein offener Punkt', () => {
    const { prompt, offenePunkte } = Varianz.promptBuilder.baue(state(false));
    assert.ok(!prompt.includes('## Daten und Kennzahlen'));
    assert.ok(offenePunkte.includes('Daten: kein Datenpaket eingelesen.'));
});
