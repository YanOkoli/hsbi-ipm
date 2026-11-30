// Datenschnittstelle: Einlesen und Prüfen der Produktgruppen-Daten.
// Platzhalter: Hier wird das abgestimmte JSON-Schema eingehängt (siehe
// 02_Planung/frontend_umsetzungsplan.md, Phase 1). Bis dahin gilt nur die
// Grobprüfung aus dem ursprünglichen Prototyp.
var Varianz = window.Varianz || {};
window.Varianz = Varianz;

Varianz.daten = {
    /**
     * Prüft eingelesene Daten.
     * @returns {{konsistent: boolean, fehlerstelle: (string|null)}}
     */
    pruefe: function(inhalt, dateiname) {
        var leer = inhalt === null || typeof inhalt !== 'object' ||
            (Array.isArray(inhalt) ? inhalt.length === 0 : Object.keys(inhalt).length === 0);

        if (leer || inhalt.konsistent === false || inhalt.consistent === false || inhalt.error) {
            return {
                konsistent: false,
                fehlerstelle: (inhalt && (inhalt.stelle || inhalt.errorLocation)) ||
                    ("Datei '" + dateiname + "' / Fehlende Pflichtattribute in Produktgruppe")
            };
        }
        return { konsistent: true, fehlerstelle: null };
    },

    leseDatei: function(datei) {
        return new Promise(function(resolve) {
            var reader = new FileReader();
            reader.onload = function(e) {
                var inhalt;
                try {
                    inhalt = JSON.parse(e.target.result);
                } catch (syntaxError) {
                    resolve({ inhalt: null, konsistent: false, fehlerstelle: "Datei '" + datei.name + "' (" + syntaxError.message + ")" });
                    return;
                }
                var pruefung = Varianz.daten.pruefe(inhalt, datei.name);
                resolve({ inhalt: inhalt, konsistent: pruefung.konsistent, fehlerstelle: pruefung.fehlerstelle });
            };
            reader.readAsText(datei);
        });
    }
};
