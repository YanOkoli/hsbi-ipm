// Zentraler Zustand aller Eingaben. Jeder Schritt schreibt nur hierhin;
// Prompt-Builder und Ergebnisdarstellung lesen nur von hier.
var Varianz = window.Varianz || {};
window.Varianz = Varianz;

Varianz.state = {
    daten: {
        quelle: null,          // 'erp' | 'json'
        dateiname: null,
        inhalt: null,          // eingelesenes und geprüftes Datenpaket
        kennzahlen: null,      // Ergebnis von Varianz.kennzahlen.berechne(inhalt)
        konsistent: true,      // false sperrt die Schritte 2–5 bis zu einem fehlerfreien Upload
        fehler: [],
        hinweise: []
    },
    kontext: {
        unternehmenstyp: '',
        marktpositionierung: '',
        branche: '',
        produktgruppe: '',
        lebenszyklusphase: 0,      // Index in Varianz.LEBENSZYKLUSPHASEN
        auftragsabwicklung: 1      // Index in Varianz.AUFTRAGSABWICKLUNG, -1 = keine Auswahl
    },
    strategien: {
        makeOrBuy: 3,
        radikalitaet: 3,
        nachhaltigkeit: 2,
        losgroessenflexibilitaet: 3
    },
    projektmanagement: {
        preset: 'ausgewogen',
        qualitaet: 66,
        kosten: 65,
        zeit: 64
    },
    ergebnis: {
        format: '',
        antwort: null,
        prompt: null
    }
};

// Pflichtfelder für die Synthese: Zustandsfeld im Bereich `kontext`, Anzeigename und Eingabeelement.
Varianz.PFLICHTFELDER = [
    { feld: 'unternehmenstyp', label: 'Unternehmenstyp', elementId: 'unternehmenstyp-select' },
    { feld: 'marktpositionierung', label: 'Marktpositionierung', elementId: 'marktpositionierung-select' },
    { feld: 'branche', label: 'Branche', elementId: 'branche-select' },
    { feld: 'produktgruppe', label: 'Produktgruppenbezeichnung', elementId: 'produktgruppe-input' }
];

Varianz.fehlendePflichtfelder = function() {
    return Varianz.PFLICHTFELDER.filter(function(p) {
        return String(Varianz.state.kontext[p.feld]).trim() === '';
    });
};

Varianz.LEBENSZYKLUSPHASEN = ['gruendung', 'wachstum', 'reife', 'saettigung'];
Varianz.AUFTRAGSABWICKLUNG = ['mts', 'cto', 'ato', 'mto', 'eto'];

Varianz.setze = function(bereich, feld, wert) {
    Varianz.state[bereich][feld] = wert;
};
