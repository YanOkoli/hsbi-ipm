const { test } = require('node:test');
const assert = require('node:assert/strict');
const { lade, datenpaket } = require('./hilfen');

const Varianz = lade('06_Prototyp/js/analyse/kennzahlen.js');
const kartonagen = datenpaket('datenpaket_kartonagen.json');
const ergebnis = Varianz.kennzahlen.berechne(kartonagen);
const je = Object.fromEntries(ergebnis.varianten.map((v) => [v.variante.slice(0, 3), v]));

function nahe(ist, soll, toleranz = 0.01) {
    assert.ok(Math.abs(ist - soll) <= toleranz, `${ist} statt ${soll}`);
}

test('DB I, Rüstkosten und DB II für K01 (von Hand nachgerechnet)', () => {
    nahe(je.K01.db1TEUR, 276.48 * 0.29);
    assert.equal(je.K01.anzahlAuftraege, 720);
    nahe(je.K01.ruestkostenTEUR, 720 * 80 / 1000);
    nahe(je.K01.db2TEUR, 276.48 * 0.29 - 57.6 - 2.765 - 2.1);
});

test('Zeitbedarf und DB je Fertigungsstunde für K01', () => {
    const schritte = kartonagen.arbeitsplan.filter((s) => s.Variante.startsWith('K01'));
    const soll = schritte.reduce((h, s) => h + 576000 * s.Stueckzeit_s / 3600 + 720 * s.Ruestzeit_min / 60, 0);
    nahe(je.K01.stunden, soll);
    nahe(je.K01.db1JeStundeEUR, je.K01.db1TEUR * 1000 / soll);
});

test('Portfolio-Umsatz entspricht der Summe der Varianten', () => {
    nahe(ergebnis.portfolio.umsatzTEUR, 2617.643, 0.001);
    assert.equal(ergebnis.portfolio.anzahlVarianten, 18);
});

test('ABC nach Umsatz: 7 A-, 4 B- und 7 C-Varianten', () => {
    assert.deepEqual(ergebnis.portfolio.abcUmsatz, { A: 7, B: 4, C: 7 });
    assert.equal(je.K18.abcUmsatz, 'A');
    assert.equal(je.K12.abcUmsatz, 'B');
    assert.equal(je.K03.abcUmsatz, 'C');
});

test('Kundenstruktur aus den Aufträgen', () => {
    assert.equal(je.K18.kunden, 1);
    nahe(je.K18.hauptkundeAnteilPct, 100);
    assert.equal(je.K01.kunden, 60);
});

test('Ersatzkandidat für K03 ist die nächstgrößere BC-Variante K14', () => {
    const [bester] = je.K03.ersatz;
    assert.ok(bester.variante.startsWith('K14'));
    nahe(bester.mehrvolumenPct, (310 * 220 * 200 / (300 * 200 * 200) - 1) * 100);
    assert.equal(bester.gleicheWelle, true);
    // Komplexität 3,0 + Lager 0,414 TEUR; K14 ist je Stück 0,080 EUR günstiger (36.000 Stück).
    nahe(bester.ersparnisTEUR, 3.0 + 0.414 - (0.886 - 0.966) * 36000 / 1000);
    assert.ok(je.K03.ersatz.every((e) => !e.variante.startsWith('K15') && !e.variante.startsWith('K16')),
        'Auslauf- und Zukunftsvarianten sind kein Ersatz');
});

test('Eine stärkere Welle ersetzt eine schwächere, nicht umgekehrt', () => {
    assert.ok(je.K01.ersatz.some((e) => e.variante.startsWith('K02')));
    assert.ok(!je.K02.ersatz.some((e) => e.variante.startsWith('K01')));
});

test('Gleichteile und Formate', () => {
    const g = ergebnis.portfolio.gleichteile;
    assert.equal(g.positionen, 37);
    assert.equal(g.komponenten, 6);
    assert.ok(g.gleichteilquotePct > 0 && g.gleichteilquotePct <= 100);
    assert.ok(ergebnis.portfolio.formate.gleicheInnenmasse.some((f) => f.format === '300x200x170'));
});

test('Marge des Kartonagen-Pakets deckt nur Material und Fertigung ab', () => {
    assert.ok(ergebnis.annahmen.some((a) => a.includes('ohne Doppelzählung')));
});

test('Fehlende Kapazitäten werden als Datenlücke gemeldet', () => {
    assert.ok(ergebnis.datenluecken.some((d) => d.includes('Kapazitäten je Arbeitsplatz fehlen')));
});

test('Ohne Aufträge und Arbeitsplan bleiben DB II und Zeitbedarf leer', () => {
    const reduziert = structuredClone(kartonagen);
    delete reduziert.auftraege;
    delete reduziert.arbeitsplan;
    const r = Varianz.kennzahlen.berechne(reduziert);
    assert.equal(r.varianten[0].db2TEUR, null);
    assert.equal(r.varianten[0].stunden, null);
    assert.equal(r.portfolio.db2TEUR, null);
    assert.equal(r.varianten[0].kunden, 60, 'Kundenzahl aus dem Variantenblock');
    assert.ok(r.datenluecken.some((d) => d.includes('Block auftraege fehlt')));
});
