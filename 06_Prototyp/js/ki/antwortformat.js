// Antwortformat der KI: der Vertrag zwischen KI-Client (Demo oder späteres Backend)
// und der Ergebnisdarstellung. Eine echte Modellanbindung muss genau diese Struktur liefern.
//
// {
//   modus: 'demo' | 'live',
//   zusammenfassung: string,
//   empfehlungen: [{
//     titel: string,
//     massnahme: 'streichen' | 'zusammenlegen' | 'ersetzen' | 'standardisieren' | 'beibehalten' | 'neu',
//     varianten: string[],              // betroffene Varianten-IDs aus den Eingabedaten
//     begruendung: string,
//     wirkung: { markt, kosten, komplexitaet, nachhaltigkeit },  // je -2 … +2, + = Verbesserung
//     aufwand: 'gering' | 'mittel' | 'hoch',
//     zeithorizont: 'kurzfristig' | 'mittelfristig' | 'langfristig'
//   }],
//   zielkonflikte: string[],
//   annahmen: string[],
//   datenluecken: string[]
// }
var Varianz = window.Varianz || {};
window.Varianz = Varianz;

Varianz.antwortformat = {
    MASSNAHMEN: {
        streichen: 'Streichen',
        zusammenlegen: 'Zusammenlegen',
        ersetzen: 'Ersetzen',
        standardisieren: 'Standardisieren',
        beibehalten: 'Beibehalten',
        neu: 'Neu aufnehmen'
    },
    WIRKUNGEN: {
        markt: 'Markt',
        kosten: 'Kosten',
        komplexitaet: 'Komplexität',
        nachhaltigkeit: 'Nachhaltigkeit'
    },
    AUFWAND: ['gering', 'mittel', 'hoch'],
    ZEITHORIZONT: ['kurzfristig', 'mittelfristig', 'langfristig'],

    beschreibungFuerPrompt: function() {
        return 'Antworte ausschließlich mit einem JSON-Objekt mit den Feldern ' +
            '"zusammenfassung" (Text), "empfehlungen" (Liste), "zielkonflikte", "annahmen" und "datenluecken" (je Liste von Texten). ' +
            'Jede Empfehlung hat "titel", "massnahme" (' + Object.keys(this.MASSNAHMEN).join(' | ') + '), ' +
            '"varianten" (Liste der betroffenen Varianten-IDs aus den Daten), "begruendung", ' +
            '"wirkung" mit "markt", "kosten", "komplexitaet" und "nachhaltigkeit" als ganze Zahl von -2 bis +2 (positiv = Verbesserung), ' +
            '"aufwand" (' + this.AUFWAND.join(' | ') + ') und "zeithorizont" (' + this.ZEITHORIZONT.join(' | ') + ').';
    },

    /** @returns {string[]} Liste der Formatfehler, leer wenn die Antwort gültig ist. */
    pruefe: function(antwort) {
        var fehler = [];
        var self = this;
        if (!antwort || typeof antwort !== 'object') return ['Antwort ist kein Objekt.'];
        if (typeof antwort.zusammenfassung !== 'string') fehler.push('„zusammenfassung“ fehlt.');
        ['empfehlungen', 'zielkonflikte', 'annahmen', 'datenluecken'].forEach(function(feld) {
            if (!Array.isArray(antwort[feld])) fehler.push('„' + feld + '“ ist keine Liste.');
        });
        (antwort.empfehlungen || []).forEach(function(e, i) {
            var nr = 'Empfehlung ' + (i + 1) + ': ';
            if (!e.titel) fehler.push(nr + '„titel“ fehlt.');
            if (!self.MASSNAHMEN[e.massnahme]) fehler.push(nr + 'unbekannte Maßnahme „' + e.massnahme + '“.');
            if (!Array.isArray(e.varianten)) fehler.push(nr + '„varianten“ ist keine Liste.');
            if (self.AUFWAND.indexOf(e.aufwand) === -1) fehler.push(nr + 'ungültiger Aufwand.');
            if (self.ZEITHORIZONT.indexOf(e.zeithorizont) === -1) fehler.push(nr + 'ungültiger Zeithorizont.');
            Object.keys(self.WIRKUNGEN).forEach(function(w) {
                var wert = e.wirkung && e.wirkung[w];
                if (typeof wert !== 'number' || wert < -2 || wert > 2) fehler.push(nr + 'Wirkung „' + w + '“ fehlt oder liegt außerhalb von -2 bis +2.');
            });
        });
        return fehler;
    }
};
