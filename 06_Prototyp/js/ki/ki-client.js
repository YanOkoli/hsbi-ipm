// Schnittstelle zum KI-Modell. Aktuell nur Demo-Modus: Es wird kein Modell aufgerufen.
// Eine echte Anbindung läuft später über ein kleines Backend, damit kein API-Schlüssel
// im Browser liegt; sie muss dieselbe Antwortstruktur liefern.
var Varianz = window.Varianz || {};
window.Varianz = Varianz;

Varianz.kiClient = {
    modus: 'demo',

    /**
     * @returns {Promise<{modus: string, zusammenfassung: string, empfehlungen: Array, annahmen: Array}>}
     */
    synthetisiere: function(promptPaket) {
        return new Promise(function(resolve) {
            setTimeout(function() {
                resolve({
                    modus: 'demo',
                    zusammenfassung: 'Demo-Modus: Es ist kein KI-Modell angebunden. Angezeigt wird der Prompt, der an das Modell gehen würde.',
                    empfehlungen: [],
                    annahmen: promptPaket.offenePunkte.slice()
                });
            }, 600);
        });
    }
};
