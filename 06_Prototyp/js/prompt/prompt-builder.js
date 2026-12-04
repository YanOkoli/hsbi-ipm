// Baut aus dem Zustand den Prompt für das KI-Modell und sammelt dabei offene Punkte
// (fehlende Eingaben, fehlende Textbausteine, noch nicht abgestimmte Entwurfstexte).
var Varianz = window.Varianz || {};
window.Varianz = Varianz;

Varianz.promptBuilder = {
    stufeAusProzent: function(wert) {
        if (wert >= 70) return 'hoch';
        if (wert >= 40) return 'mittel';
        return 'niedrig';
    },

    baue: function(state) {
        var B = Varianz.PROMPT_BAUSTEINE;
        var offenePunkte = [];
        var entwuerfe = [];
        var abschnitte = [];

        function merkeEntwurf(name) {
            if (entwuerfe.indexOf(name) === -1) entwuerfe.push(name);
        }

        function abschnitt(titel, label, text) {
            abschnitte.push('## ' + titel + '\n' + label + (text ? '\n' + text : ''));
        }

        function auswahl(baustein, schluessel, eingabeName) {
            if (schluessel === '' || schluessel === null || schluessel === undefined) {
                offenePunkte.push(eingabeName + ': keine Auswahl getroffen.');
                return;
            }
            var eintrag = baustein.werte[schluessel] || { label: schluessel, text: null };
            if (!eintrag.text) {
                offenePunkte.push(baustein.titel + ' „' + eintrag.label + '“: kein Textbaustein vorhanden.');
            } else if (baustein.entwurf || eintrag.entwurf) {
                merkeEntwurf(baustein.titel + ' (' + eintrag.label + ')');
            }
            abschnitt(baustein.titel, eintrag.label, eintrag.text);
        }

        function stufe(baustein, wert) {
            var text = baustein.stufen[wert];
            if (!text) {
                offenePunkte.push(baustein.titel + ' Stufe ' + wert + ': kein Textbaustein vorhanden.');
            } else if (baustein.entwurf) {
                merkeEntwurf(baustein.titel);
            }
            abschnitt(baustein.titel, 'Stufe ' + wert + ' (' + baustein.skala + ')', text);
        }

        var k = state.kontext;
        var produktgruppe = k.produktgruppe.trim();
        if (!produktgruppe) offenePunkte.push('Produktgruppenbezeichnung: nicht ausgefüllt.');

        abschnitte.push(
            'Du unterstützt ein Unternehmen beim Variantenmanagement für die Produktgruppe „' +
            (produktgruppe || 'unbenannt') + '“. Wäge Marktvarianz und wettbewerbsfähige Produktion ab. ' +
            'Begründe jede Empfehlung, kennzeichne Annahmen und Datenlücken und erfinde keine fehlenden Daten. ' +
            'Deine Ausgabe ist eine Empfehlung; die Entscheidung trifft der Mensch.'
        );

        auswahl(B.unternehmenstyp, k.unternehmenstyp, 'Unternehmenstyp');
        auswahl(B.marktpositionierung, k.marktpositionierung, 'Marktpositionierung');

        if (k.branche) abschnitt('Branche', k.branche, null);
        else offenePunkte.push('Branche: keine Auswahl getroffen.');

        auswahl(B.lebenszyklus, Varianz.LEBENSZYKLUSPHASEN[k.lebenszyklusphase], 'Produktsituation');
        auswahl(B.auftragsabwicklung, k.auftragsabwicklung >= 0 ? Varianz.AUFTRAGSABWICKLUNG[k.auftragsabwicklung] : '', 'Auftragsabwicklungsstrategie');

        var s = state.strategien;
        stufe(B.makeOrBuy, s.makeOrBuy);
        stufe(B.radikalitaet, s.radikalitaet);
        stufe(B.nachhaltigkeit, s.nachhaltigkeit);
        stufe(B.losgroessenflexibilitaet, s.losgroessenflexibilitaet);

        var pm = state.projektmanagement;
        var P = B.projektmanagement;
        var preset = P.presets[pm.preset];
        var pmZeilen = [P.einleitung, ''];
        if (preset) pmZeilen.push('Profil: ' + preset.label + ' – ' + preset.text);
        ['qualitaet', 'kosten', 'zeit'].forEach(function(achse) {
            var a = P.achsen[achse];
            var stufeText = Varianz.promptBuilder.stufeAusProzent(pm[achse]);
            pmZeilen.push('- ' + a.label + ': ' + stufeText + ' (' + pm[achse] + ' %). ' + a[stufeText]);
        });
        abschnitte.push('## ' + P.titel + '\n' + pmZeilen.join('\n'));
        if (P.entwurf) merkeEntwurf(P.titel);

        abschnitte.push('## Analyseaufträge\n' + B.analyseauftraege.map(function(a) { return '- ' + a; }).join('\n'));
        abschnitte.push('## Antwortformat\n' + Varianz.antwortformat.beschreibungFuerPrompt());

        if (!state.daten.inhalt) {
            offenePunkte.push('Daten: keine Produktgruppen-Daten eingelesen (JSON-Schema noch nicht eingebunden).');
        }
        if (entwuerfe.length > 0) {
            offenePunkte.push('Ergänzte Textbausteine (fachlich geprüft, Quellen hinterlegt), Freigabe durch das Team offen: ' + entwuerfe.join(', ') + '.');
        }

        return {
            prompt: abschnitte.join('\n\n'),
            offenePunkte: offenePunkte
        };
    }
};
