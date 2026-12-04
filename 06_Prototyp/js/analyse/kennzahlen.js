// Kennzahlen je Variante und für das Portfolio, nachvollziehbar im Code berechnet (ohne KI).
// Grundlage ist ein geprüftes Datenpaket nach Schema v1.0. Annahmen der Rechnung stehen in
// `annahmen`, fehlende Grundlagen in `datenluecken`; beides wird im Ergebnis und im Prompt ausgewiesen.
var Varianz = window.Varianz || {};
window.Varianz = Varianz;

Varianz.kennzahlen = {
    // Klassengrenze über den kumulierten Anteil vor der Variante: A bis 80 %, B bis 95 %, C Rest.
    ABC_GRENZEN: { A: 0.8, B: 0.95 },
    // Festigkeitsrang der Wellenarten für den Ersatzvergleich; eigene Festlegung des Projekts.
    WELLEN_RANG: { E: 1, B: 2, C: 3, EB: 4, BC: 5 },
    MARGEN_TOLERANZ_PP: 1,

    berechne: function(daten) {
        var K = Varianz.kennzahlen;
        var annahmen = [];
        var datenluecken = [];

        var kosten = {};
        (daten.kosten || []).forEach(function(k) { kosten[k.Variante] = k; });
        var schluesselkunden = {};
        (daten.kunden || []).forEach(function(k) { if (k.Schluesselkunde) schluesselkunden[k.Kunde_ID] = true; });

        var hatAuftraege = Array.isArray(daten.auftraege);
        var auftraegeJeVariante = {};
        (daten.auftraege || []).forEach(function(a) {
            var info = auftraegeJeVariante[a.Variante] || (auftraegeJeVariante[a.Variante] = { anzahl: 0, umsatzJeKunde: {} });
            info.anzahl += 1;
            info.umsatzJeKunde[a.Kunde_ID] = (info.umsatzJeKunde[a.Kunde_ID] || 0) + a.Menge_Stk * a.Preis_EUR_je_Stk;
        });

        var schritteJeVariante = {};
        (daten.arbeitsplan || []).forEach(function(s) {
            (schritteJeVariante[s.Variante] = schritteJeVariante[s.Variante] || []).push(s);
        });
        var stundenJeArbeitsplatz = {};

        var varianten = daten.varianten.map(function(v) {
            var k = kosten[v.Variante] || null;
            var info = auftraegeJeVariante[v.Variante] || { anzahl: 0, umsatzJeKunde: {} };
            var anzahlAuftraege = hatAuftraege ? info.anzahl : null;

            var db1 = v.Umsatz_TEUR * v.Marge_Pct / 100;
            var ruest = k && anzahlAuftraege !== null ? anzahlAuftraege * k.Ruestkosten_EUR_je_Auftrag / 1000 : null;
            var lager = k && typeof k.Lagerkosten_EUR_je_Jahr === 'number' ? k.Lagerkosten_EUR_je_Jahr / 1000 : null;
            var komplex = k && typeof k.Komplexitaetskosten_EUR_je_Jahr === 'number' ? k.Komplexitaetskosten_EUR_je_Jahr / 1000 : null;

            // Zeitbedarf: Stückzeit für den Jahresabsatz plus Rüstzeit je Auftrag, über alle Arbeitsgänge.
            var stunden = null;
            var schritte = schritteJeVariante[v.Variante];
            if (schritte && anzahlAuftraege !== null) {
                stunden = 0;
                schritte.forEach(function(s) {
                    var h = v.Absatz_Stk * s.Stueckzeit_s / 3600 + anzahlAuftraege * s.Ruestzeit_min / 60;
                    var platz = s.Arbeitsplatz || s.Prozessschritt;
                    stunden += h;
                    stundenJeArbeitsplatz[platz] = (stundenJeArbeitsplatz[platz] || 0) + h;
                });
            }

            var kundenIds = Object.keys(info.umsatzJeKunde);
            var kundenUmsatz = kundenIds.reduce(function(s, id) { return s + info.umsatzJeKunde[id]; }, 0);
            var groessterKunde = kundenIds.reduce(function(m, id) { return Math.max(m, info.umsatzJeKunde[id]); }, 0);

            return {
                variante: v.Variante,
                bezeichnung: v.Bezeichnung || v.Variante,
                status: v.Status,
                umsatzTEUR: v.Umsatz_TEUR,
                absatzStk: v.Absatz_Stk,
                margePct: v.Marge_Pct,
                ruestkostenIndex: v.Ruestkosten_Index,
                db1TEUR: db1,
                anzahlAuftraege: anzahlAuftraege,
                ruestkostenTEUR: ruest,
                lagerkostenTEUR: lager,
                komplexitaetskostenTEUR: komplex,
                db2TEUR: ruest === null || lager === null || komplex === null ? null : db1 - ruest - lager - komplex,
                stunden: stunden,
                db1JeStundeEUR: stunden ? db1 * 1000 / stunden : null,
                kunden: hatAuftraege ? kundenIds.length : (typeof v.Anzahl_Kunden === 'number' ? v.Anzahl_Kunden : null),
                hauptkundeAnteilPct: kundenUmsatz > 0 ? groessterKunde / kundenUmsatz * 100 :
                    (typeof v.Hauptkunde_Anteil_Pct === 'number' ? v.Hauptkunde_Anteil_Pct : null),
                schluesselkunden: kundenIds.filter(function(id) { return schluesselkunden[id]; }),
                variantenbildung: v.Variantenbildung_Schritt || null,
                stueckkostenEUR: k ? k.Materialkosten_EUR_je_Stk + k.Fertigungskosten_EUR_je_Stk : null,
                format: v.Laenge_mm && v.Breite_mm && v.Hoehe_mm ? {
                    laenge: v.Laenge_mm, breite: v.Breite_mm, hoehe: v.Hoehe_mm,
                    welle: v.Wellenart || null, fefco: v.FEFCO_Typ || null, druck: v.Druck || null
                } : null,
                abcUmsatz: null,
                abcDb: null,
                ersatz: []
            };
        });

        K.klassifiziere(varianten, 'umsatzTEUR', 'abcUmsatz');
        K.klassifiziere(varianten, 'db1TEUR', 'abcDb');
        varianten.forEach(function(v) { v.ersatz = K.ersatzKandidaten(v, varianten); });

        function summe(feld) {
            if (varianten.some(function(v) { return v[feld] === null; })) return null;
            return varianten.reduce(function(s, v) { return s + v[feld]; }, 0);
        }
        var abc = { A: 0, B: 0, C: 0 };
        varianten.forEach(function(v) { abc[v.abcUmsatz] += 1; });

        var portfolio = {
            anzahlVarianten: varianten.length,
            umsatzTEUR: summe('umsatzTEUR'),
            db1TEUR: summe('db1TEUR'),
            db2TEUR: summe('db2TEUR'),
            stunden: summe('stunden'),
            abcUmsatz: abc,
            arbeitsplaetze: Object.keys(stundenJeArbeitsplatz).map(function(p) {
                return { arbeitsplatz: p, stunden: stundenJeArbeitsplatz[p] };
            }).sort(function(a, b) { return b.stunden - a.stunden; }),
            gleichteile: K.gleichteile(daten.stueckliste),
            formate: K.formate(varianten)
        };

        // Annahmen der Rechnung
        if (daten.meta && daten.meta.kennzeichnung === 'SYNTHETIC') {
            annahmen.push('Das Datenpaket ist als SYNTHETIC gekennzeichnet: Die Werte beruhen ganz oder teilweise auf Modellannahmen.');
        }
        annahmen.push(K.pruefeMarge(daten.varianten, kosten));
        if (hatAuftraege) {
            annahmen.push('Rüstvorgänge: Je Kundenauftrag wird ein eigener Fertigungsauftrag gerüstet (keine Bündelung). Rüstkosten, Rüstzeiten, DB II und Zeitbedarf sind damit eine Obergrenze.');
        }
        annahmen.push('ABC-Klassen nach kumuliertem Anteil an Umsatz bzw. DB I: A bis 80 %, B bis 95 %, C Rest.');
        annahmen.push('Ersatzkandidat einer Variante ist eine Standardvariante mit mindestens gleichen Innenmaßen, gleichem FEFCO-Typ und Druck sowie mindestens gleich fester Welle (Rang E < B < C < EB < BC); ob Kunden tatsächlich ausweichen, ist fachlich zu prüfen.');
        annahmen.push('Ersparnis eines Ersatzes bei unverändertem Verkaufspreis: Komplexitäts- und Lagerkosten der ersetzten Variante abzüglich der Mehrkosten der Ersatzvariante (Material und Fertigung) für den Absatz der ersetzten Variante. Rüstkosten bleiben unverändert, weil die Aufträge weiter gefertigt werden.');
        annahmen.push('Die Blöcke kundenanforderungen und wettbewerb fließen noch nicht in die Bewertung ein.');

        // Fehlende Grundlagen
        if (!hatAuftraege) datenluecken.push('Block auftraege fehlt: ohne Anzahl der Aufträge keine Rüstkosten, kein DB II und kein Zeitbedarf.');
        if (!Array.isArray(daten.arbeitsplan)) {
            datenluecken.push('Block arbeitsplan fehlt: kein Zeitbedarf und kein Deckungsbeitrag je Fertigungsstunde.');
        } else {
            datenluecken.push('Kapazitäten je Arbeitsplatz fehlen im Datenpaket: Zeitbedarf und Deckungsbeitrag je Fertigungsstunde sind berechnet, eine Auslastung oder Engpassbewertung ist nicht möglich.');
        }
        if (!portfolio.gleichteile) datenluecken.push('Block stueckliste fehlt: keine Gleichteileanalyse.');
        var ohneKosten = varianten.filter(function(v) { return !kosten[v.variante]; }).map(function(v) { return v.variante; });
        if (ohneKosten.length > 0) datenluecken.push('Keine Kostenzeile für ' + ohneKosten.join(', ') + ': kein DB II.');

        return { varianten: varianten, portfolio: portfolio, annahmen: annahmen, datenluecken: datenluecken };
    },

    klassifiziere: function(varianten, feld, ziel) {
        var grenzen = Varianz.kennzahlen.ABC_GRENZEN;
        var gesamt = varianten.reduce(function(s, v) { return s + Math.max(v[feld], 0); }, 0);
        var kumuliert = 0;
        varianten.slice().sort(function(a, b) { return b[feld] - a[feld]; }).forEach(function(v) {
            var anteilVorher = gesamt > 0 ? kumuliert / gesamt : 1;
            v[ziel] = anteilVorher < grenzen.A ? 'A' : (anteilVorher < grenzen.B ? 'B' : 'C');
            kumuliert += Math.max(v[feld], 0);
        });
    },

    ersatzKandidaten: function(v, varianten) {
        var rang = Varianz.kennzahlen.WELLEN_RANG;
        var f = v.format;
        if (!f || !rang[f.welle]) return [];
        var volumen = f.laenge * f.breite * f.hoehe;
        return varianten.filter(function(w) {
            var g = w.format;
            return w !== v && w.status === 'Standard' && g && rang[g.welle] >= rang[f.welle] &&
                g.laenge >= f.laenge && g.breite >= f.breite && g.hoehe >= f.hoehe &&
                g.fefco === f.fefco && g.druck === f.druck;
        }).map(function(w) {
            var g = w.format;
            var mehrkosten = v.stueckkostenEUR !== null && w.stueckkostenEUR !== null ? w.stueckkostenEUR - v.stueckkostenEUR : null;
            var fixkosten = v.komplexitaetskostenTEUR === null || v.lagerkostenTEUR === null ? null : v.komplexitaetskostenTEUR + v.lagerkostenTEUR;
            return {
                variante: w.variante,
                gleicheWelle: g.welle === f.welle,
                mehrvolumenPct: (g.laenge * g.breite * g.hoehe / volumen - 1) * 100,
                mehrkostenEURJeStk: mehrkosten,
                ersparnisTEUR: mehrkosten === null || fixkosten === null ? null : fixkosten - mehrkosten * v.absatzStk / 1000
            };
        }).sort(function(a, b) { return a.mehrvolumenPct - b.mehrvolumenPct; });
    },

    // Gleichteilequote: Anteil der Stücklistenpositionen, deren Komponente in mindestens zwei Varianten vorkommt.
    gleichteile: function(stueckliste) {
        if (!Array.isArray(stueckliste) || stueckliste.length === 0) return null;
        var komponenten = {};
        stueckliste.forEach(function(z) {
            var k = komponenten[z.Komponente_ID] || (komponenten[z.Komponente_ID] = { bezeichnung: z.Komponente, varianten: {} });
            k.varianten[z.Variante] = true;
        });
        function anzahlVarianten(id) { return Object.keys(komponenten[id].varianten).length; }
        var mehrfach = stueckliste.filter(function(z) { return anzahlVarianten(z.Komponente_ID) > 1; }).length;
        return {
            positionen: stueckliste.length,
            komponenten: Object.keys(komponenten).length,
            gleichteilquotePct: mehrfach / stueckliste.length * 100,
            einzelteile: Object.keys(komponenten).filter(function(id) { return anzahlVarianten(id) === 1; }).map(function(id) {
                return { komponente: id, bezeichnung: komponenten[id].bezeichnung, variante: Object.keys(komponenten[id].varianten)[0] };
            })
        };
    },

    formate: function(varianten) {
        var gruppen = {};
        var wellen = {};
        varianten.forEach(function(v) {
            if (!v.format) return;
            var schluessel = v.format.laenge + 'x' + v.format.breite + 'x' + v.format.hoehe;
            (gruppen[schluessel] = gruppen[schluessel] || []).push(v.variante);
            if (v.format.welle) wellen[v.format.welle] = true;
        });
        return {
            anzahlFormate: Object.keys(gruppen).length,
            wellenarten: Object.keys(wellen),
            gleicheInnenmasse: Object.keys(gruppen).filter(function(s) { return gruppen[s].length > 1; }).map(function(s) {
                return { format: s, varianten: gruppen[s] };
            })
        };
    },

    // Prüft, ob Marge_Pct nur Material- und Fertigungskosten abdeckt; sonst würde DB II Kosten doppelt abziehen.
    pruefeMarge: function(varianten, kosten) {
        var toleranz = Varianz.kennzahlen.MARGEN_TOLERANZ_PP;
        var pruefbar = varianten.filter(function(v) { return kosten[v.Variante] && typeof v.Preis_EUR === 'number' && v.Preis_EUR > 0; });
        var abweichend = pruefbar.filter(function(v) {
            var k = kosten[v.Variante];
            var marge = (v.Preis_EUR - k.Materialkosten_EUR_je_Stk - k.Fertigungskosten_EUR_je_Stk) / v.Preis_EUR * 100;
            return Math.abs(marge - v.Marge_Pct) > toleranz;
        }).map(function(v) { return v.Variante; });

        if (pruefbar.length === 0) {
            return 'Ob Marge_Pct bereits Rüst-, Lager- oder Komplexitätskosten enthält, ist ohne Preis und Kostenzeile nicht prüfbar; DB II kann Kosten doppelt abziehen.';
        }
        if (abweichend.length > 0) {
            return 'Marge_Pct weicht bei ' + abweichend.join(', ') + ' um mehr als ' + toleranz + ' Prozentpunkt von (Preis − Material − Fertigung) / Preis ab; DB II kann dort Kosten doppelt abziehen.';
        }
        return 'Marge_Pct entspricht (Preis − Material − Fertigung) / Preis: DB I ist der Deckungsbeitrag nach variablen Stückkosten, DB II zieht Rüst-, Lager- und Komplexitätskosten ohne Doppelzählung ab.';
    }
};
