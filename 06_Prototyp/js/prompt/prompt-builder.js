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

        if (state.daten.inhalt && state.daten.kennzahlen) {
            abschnitte.push(Varianz.promptBuilder.datenAbschnitt(state.daten.inhalt, state.daten.kennzahlen));
        }
        abschnitte.push('## Analyseaufträge\n' + B.analyseauftraege.map(function(a) { return '- ' + a; }).join('\n'));
        abschnitte.push('## Antwortformat\n' + Varianz.antwortformat.beschreibungFuerPrompt());

        if (!state.daten.inhalt) {
            offenePunkte.push('Daten: kein Datenpaket eingelesen.');
        }
        if (entwuerfe.length > 0) {
            offenePunkte.push('Ergänzte Textbausteine (fachlich geprüft, Quellen hinterlegt), Freigabe durch das Team offen: ' + entwuerfe.join(', ') + '.');
        }

        return {
            prompt: abschnitte.join('\n\n'),
            offenePunkte: offenePunkte
        };
    },

    // Zahlen ohne Tausendertrennzeichen, damit „2.617“ nicht als Dezimalzahl gelesen wird.
    zahl: function(wert, stellen) {
        if (wert === null || wert === undefined) return '–';
        return wert.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen, useGrouping: false });
    },

    datenAbschnitt: function(inhalt, kz) {
        var z = Varianz.promptBuilder.zahl;
        var meta = inhalt.meta || {};
        var u = inhalt.unternehmen || {};
        var p = kz.portfolio;
        var zeilen = [
            '## Daten und Kennzahlen (im Code berechnet)',
            'Datenpaket: ' + (u.Name || 'unbenannt') + (u.Branche ? ' (' + u.Branche + ')' : '') +
                ', Kennzeichnung ' + (meta.kennzeichnung || 'unbekannt') + (meta.erzeugt_am ? ', erzeugt am ' + meta.erzeugt_am : '') + '.',
            'Verwende ausschließlich diese Werte und Varianten-IDs. Rechne sie nicht neu und schätze keine fehlenden Werte; fehlende Werte sind mit „–“ markiert. ' +
                'Geldwerte in Tsd. EUR pro Jahr. Für „viel Kapazität, wenig Gewinn“ nutze DB I je Fertigungsstunde; Kapazitätsgrenzen sind nicht bekannt.',
            '',
            'Portfolio: ' + p.anzahlVarianten + ' Varianten, Umsatz ' + z(p.umsatzTEUR, 1) + ', DB I ' + z(p.db1TEUR, 1) + ', DB II ' + z(p.db2TEUR, 1) +
                ', ABC nach Umsatz A/B/C = ' + p.abcUmsatz.A + '/' + p.abcUmsatz.B + '/' + p.abcUmsatz.C + ', ' + p.formate.anzahlFormate +
                ' Formate, Wellenarten ' + p.formate.wellenarten.join(', ') + '.'
        ];
        if (p.gleichteile) {
            zeilen.push('Stückliste: Gleichteilequote ' + z(p.gleichteile.gleichteilquotePct, 0) + ' % bei ' + p.gleichteile.komponenten + ' Komponenten; Einzelteile: ' +
                (p.gleichteile.einzelteile.map(function(e) { return e.komponente + ' (' + e.bezeichnung + ') nur in ' + e.variante; }).join(', ') || 'keine') + '.');
        }
        if (p.formate.gleicheInnenmasse.length > 0) {
            zeilen.push('Gleiche Innenmaße mit unterschiedlicher Ausführung: ' + p.formate.gleicheInnenmasse.map(function(f) { return f.format + ' (' + f.varianten.join(', ') + ')'; }).join('; ') + '.');
        }
        if (p.arbeitsplaetze.length > 0) {
            zeilen.push('Zeitbedarf je Arbeitsplatz in Stunden pro Jahr: ' + p.arbeitsplaetze.map(function(a) { return a.arbeitsplatz + ' ' + z(a.stunden, 0); }).join(', ') + '.');
        }

        zeilen.push('', '| Variante | Status | Format | Umsatz | ABC Umsatz | ABC DB I | Marge % | DB I | DB II | Std./Jahr | DB I je Std. (EUR) | Kunden | Hauptkunde % | Schlüsselkunden (Anzahl) | Variantenbildung | Ersatzkandidaten (Mehrvolumen, Ersparnis) |',
            '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
        kz.varianten.forEach(function(v) {
            var f = v.format;
            zeilen.push('| ' + [
                v.variante, v.status, f ? f.laenge + 'x' + f.breite + 'x' + f.hoehe + ' ' + (f.welle || '') : '–',
                z(v.umsatzTEUR, 1), v.abcUmsatz, v.abcDb, z(v.margePct, 1), z(v.db1TEUR, 1), z(v.db2TEUR, 1),
                z(v.stunden, 0), z(v.db1JeStundeEUR, 0), z(v.kunden, 0), z(v.hauptkundeAnteilPct, 0),
                v.schluesselkunden.length, v.variantenbildung || '–',
                v.ersatz.slice(0, 2).map(function(e) { return e.variante + ' (+' + z(e.mehrvolumenPct, 0) + ' %, ' + z(e.ersparnisTEUR, 1) + ')'; }).join('; ') || '–'
            ].join(' | ') + ' |');
        });

        zeilen.push('', 'Rechenannahmen:');
        kz.annahmen.forEach(function(a) { zeilen.push('- ' + a); });
        if (kz.datenluecken.length > 0) {
            zeilen.push('', 'Datenlücken:');
            kz.datenluecken.forEach(function(d) { zeilen.push('- ' + d); });
        }
        return zeilen.join('\n');
    }
};
