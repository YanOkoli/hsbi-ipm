// Zentraler Zustand aller Eingaben. Jeder Schritt schreibt nur hierhin;
// Prompt-Builder und Ergebnisdarstellung lesen nur von hier.
var Varianz = window.Varianz || {};
window.Varianz = Varianz;

Varianz.state = {
    daten: {
        quelle: null,          // 'erp' | 'json'
        dateiname: null,
        inhalt: null,          // eingelesenes JSON
        konsistent: true,
        fehlerstelle: null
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
        format: ''
    }
};

Varianz.LEBENSZYKLUSPHASEN = ['gruendung', 'wachstum', 'reife', 'saettigung'];
Varianz.AUFTRAGSABWICKLUNG = ['mts', 'cto', 'ato', 'mto', 'eto'];

Varianz.setze = function(bereich, feld, wert) {
    Varianz.state[bereich][feld] = wert;
};
