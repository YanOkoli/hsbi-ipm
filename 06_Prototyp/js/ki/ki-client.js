// Schnittstelle zum KI-Modell. Aktuell nur Demo-Modus: Es wird kein Modell aufgerufen,
// sondern eine Beispielantwort im Antwortformat (js/ki/antwortformat.js) erzeugt.
// Eine echte Anbindung läuft später über ein kleines Backend, damit kein API-Schlüssel
// im Browser liegt, und muss dieselbe Struktur liefern.
var Varianz = window.Varianz || {};
window.Varianz = Varianz;

// Beispielmaßnahmen für den Demo-Modus; `abRadikalitaet` steuert, ab welcher Stufe sie erscheinen.
// Varianten-IDs sind Platzhalter, keine echten Daten.
Varianz.DEMO_MASSNAHMEN = [
    { abRadikalitaet: 1, titel: 'Varianten ohne Absatz im letzten Jahr bereinigen', massnahme: 'streichen', varianten: ['V-017', 'V-023'],
      begruendung: 'Die Varianten hatten im Betrachtungszeitraum keinen Absatz, binden aber Stammdatenpflege und Lagerplatz.',
      wirkung: { markt: 0, kosten: 1, komplexitaet: 1, nachhaltigkeit: 1 }, aufwand: 'gering', zeithorizont: 'kurzfristig' },
    { abRadikalitaet: 1, titel: 'Ähnliche Normteile vereinheitlichen', massnahme: 'standardisieren', varianten: ['V-004', 'V-009', 'V-012'],
      begruendung: 'Mehrere Varianten nutzen funktional gleichwertige, aber unterschiedliche Zukaufteile; ein gemeinsames Teil senkt Teilevielfalt und Bestellaufwand.',
      wirkung: { markt: 0, kosten: 1, komplexitaet: 2, nachhaltigkeit: 0 }, aufwand: 'mittel', zeithorizont: 'mittelfristig' },
    { abRadikalitaet: 2, titel: 'Umsatzschwache Varianten mit Ausweichvariante ersetzen', massnahme: 'ersetzen', varianten: ['V-031'],
      begruendung: 'Die Variante liegt im unteren Umsatzbereich; Kunden können auf V-030 mit nahezu gleichen Merkmalen ausweichen.',
      wirkung: { markt: -1, kosten: 1, komplexitaet: 1, nachhaltigkeit: 0 }, aufwand: 'gering', zeithorizont: 'kurzfristig' },
    { abRadikalitaet: 3, titel: 'Varianten mit hohem Rüstaufwand und geringem Deckungsbeitrag zusammenlegen', massnahme: 'zusammenlegen', varianten: ['V-040', 'V-041', 'V-044'],
      begruendung: 'Die Varianten belegen überdurchschnittlich viel Maschinenkapazität bei geringem Deckungsbeitrag; ein gemeinsames Format reduziert Rüstvorgänge.',
      wirkung: { markt: -1, kosten: 2, komplexitaet: 2, nachhaltigkeit: 1 }, aufwand: 'mittel', zeithorizont: 'mittelfristig' },
    { abRadikalitaet: 4, titel: 'Produktlinie mit sinkendem Deckungsbeitrag auslaufen lassen', massnahme: 'streichen', varianten: ['V-050 bis V-058'],
      begruendung: 'Die Linie befindet sich in der Sättigung, der Deckungsbeitrag sinkt seit mehreren Perioden und Kernkunden werden durch andere Linien abgedeckt.',
      wirkung: { markt: -2, kosten: 2, komplexitaet: 2, nachhaltigkeit: 1 }, aufwand: 'hoch', zeithorizont: 'langfristig' },
    { abRadikalitaet: 5, titel: 'Portfolio auf modularen Baukasten umstellen', massnahme: 'neu', varianten: [],
      begruendung: 'Ein Baukasten aus wenigen Grundformaten und konfigurierbaren Merkmalen erhält die Vielfalt für den Kunden und senkt die interne Vielfalt deutlich.',
      wirkung: { markt: 1, kosten: 1, komplexitaet: 2, nachhaltigkeit: 1 }, aufwand: 'hoch', zeithorizont: 'langfristig' }
];

Varianz.kiClient = {
    modus: 'demo',

    synthetisiere: function(promptPaket, state) {
        return new Promise(function(resolve) {
            setTimeout(function() { resolve(Varianz.kiClient.demoAntwort(promptPaket, state)); }, 600);
        });
    },

    demoAntwort: function(promptPaket, state) {
        var pm = state.projektmanagement;
        var stufe = Varianz.promptBuilder.stufeAusProzent;
        var reihenfolge = { kurzfristig: 0, mittelfristig: 1, langfristig: 2, gering: 0, mittel: 1, hoch: 2 };

        var empfehlungen = Varianz.DEMO_MASSNAHMEN
            .filter(function(m) { return m.abRadikalitaet <= state.strategien.radikalitaet; })
            .map(function(m) {
                var kopie = JSON.parse(JSON.stringify(m));
                delete kopie.abRadikalitaet;
                return kopie;
            });

        // Das Magische Dreieck bestimmt die Reihenfolge: Termin- vor Kostenziel, sonst nach Wirkung.
        if (stufe(pm.zeit) === 'hoch') {
            empfehlungen.sort(function(a, b) { return reihenfolge[a.zeithorizont] - reihenfolge[b.zeithorizont]; });
        } else if (stufe(pm.kosten) === 'hoch') {
            empfehlungen.sort(function(a, b) { return reihenfolge[a.aufwand] - reihenfolge[b.aufwand]; });
        }

        var zielkonflikte = [];
        empfehlungen.forEach(function(e) {
            if (stufe(pm.kosten) === 'hoch' && e.aufwand === 'hoch') {
                zielkonflikte.push('„' + e.titel + '“ hat hohen Umsetzungsaufwand und steht im Konflikt mit dem Kostenziel.');
            }
            if (stufe(pm.zeit) === 'hoch' && e.zeithorizont === 'langfristig') {
                zielkonflikte.push('„' + e.titel + '“ wirkt erst langfristig und steht im Konflikt mit dem Terminziel.');
            }
            if (e.wirkung.markt < 0) {
                zielkonflikte.push('„' + e.titel + '“ senkt die Marktabdeckung; Kundenbindung prüfen.');
            }
        });

        var datenluecken = [];
        if (!state.daten.inhalt) {
            datenluecken.push('Es sind keine Produktgruppen-Daten eingebunden; Kennzahlen wie Absatz, Deckungsbeitrag und Rüstaufwand fehlen.');
        }

        return {
            modus: 'demo',
            zusammenfassung: 'Beispielantwort im Demo-Modus – nicht aus echten Daten berechnet. Für Radikalitätsstufe ' +
                state.strategien.radikalitaet + ' ergeben sich ' + empfehlungen.length + ' beispielhafte Maßnahmen; ' +
                'die Reihenfolge folgt dem gewählten Zielsystem für die Umsetzung.',
            empfehlungen: empfehlungen,
            zielkonflikte: zielkonflikte,
            annahmen: ['Varianten-IDs und Begründungen sind Platzhalter zur Veranschaulichung.'].concat(promptPaket.offenePunkte),
            datenluecken: datenluecken
        };
    }
};
