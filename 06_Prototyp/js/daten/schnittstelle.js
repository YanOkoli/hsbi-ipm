// Datenschnittstelle: Einlesen und Prüfen eines Datenpakets nach 05_Daten/datenpaket_v1.schema.json.
// Die Prüfung selbst stammt vom Teilprojekt Daten (05_Daten/pruefe_datenpaket.js, globales
// Objekt `Datenpruefung`); das Schema liegt als Kopie in js/daten/datenpaket-schema.js.
var Varianz = window.Varianz || {};
window.Varianz = Varianz;

Varianz.daten = {
    // Anzeigenamen der Blöcke in der Reihenfolge der Übersicht.
    BLOECKE: [
        { block: 'varianten', label: 'Varianten' },
        { block: 'kunden', label: 'Kunden' },
        { block: 'kosten', label: 'Kostenzeilen' },
        { block: 'auftraege', label: 'Aufträge' },
        { block: 'stueckliste', label: 'Stücklistenpositionen' },
        { block: 'arbeitsplan', label: 'Arbeitsplanschritte' },
        { block: 'kundenanforderungen', label: 'Kundenanforderungen' },
        { block: 'wettbewerb', label: 'Wettbewerbsprodukte' }
    ],

    /** @returns {{ok: boolean, fehler: string[], hinweise: string[]}} */
    pruefe: function(inhalt) {
        if (!window.Datenpruefung || !Varianz.DATENPAKET_SCHEMA) {
            return {
                ok: false,
                fehler: ['Die Datenprüfung ist nicht geladen (05_Daten/pruefe_datenpaket.js oder js/daten/datenpaket-schema.js fehlt).'],
                hinweise: []
            };
        }
        return window.Datenpruefung.pruefe(inhalt, Varianz.DATENPAKET_SCHEMA);
    },

    /** @returns {{inhalt: (object|null), ok: boolean, fehler: string[], hinweise: string[]}} */
    pruefeText: function(text, dateiname) {
        var inhalt;
        try {
            inhalt = JSON.parse(text);
        } catch (syntaxError) {
            return { inhalt: null, ok: false, fehler: ['Datei „' + dateiname + '“ ist keine gültige JSON-Datei (' + syntaxError.message + ').'], hinweise: [] };
        }
        var pruefung = Varianz.daten.pruefe(inhalt);
        return { inhalt: inhalt, ok: pruefung.ok, fehler: pruefung.fehler, hinweise: pruefung.hinweise };
    },

    leseDatei: function(datei) {
        return new Promise(function(resolve) {
            var reader = new FileReader();
            reader.onload = function(e) { resolve(Varianz.daten.pruefeText(e.target.result, datei.name)); };
            reader.onerror = function() { resolve({ inhalt: null, ok: false, fehler: ['Datei „' + datei.name + '“ konnte nicht gelesen werden.'], hinweise: [] }); };
            reader.readAsText(datei);
        });
    },

    /** Kurzüberblick über ein geprüftes Datenpaket für die Anzeige in Schritt 1. */
    uebersicht: function(inhalt) {
        var meta = inhalt.meta || {};
        var unternehmen = inhalt.unternehmen || {};
        return {
            unternehmen: unternehmen.Name || '',
            branche: unternehmen.Branche || '',
            kennzeichnung: meta.kennzeichnung || '',
            erzeugtAm: meta.erzeugt_am || '',
            beschreibung: meta.beschreibung || '',
            bloecke: Varianz.daten.BLOECKE.map(function(b) {
                return { label: b.label, anzahl: Array.isArray(inhalt[b.block]) ? inhalt[b.block].length : null };
            })
        };
    }
};
