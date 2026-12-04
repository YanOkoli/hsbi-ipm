// Schnittstelle zum KI-Modell. Aktuell nur Demo-Modus: Es wird kein Modell aufgerufen.
// Stattdessen leiten feste Regeln Maßnahmen aus den berechneten Kennzahlen ab
// (js/analyse/kennzahlen.js) und liefern sie im Antwortformat (js/ki/antwortformat.js).
// Eine echte Anbindung läuft später über ein kleines Backend, damit kein API-Schlüssel
// im Browser liegt, und muss dieselbe Struktur liefern.
var Varianz = window.Varianz || {};
window.Varianz = Varianz;

// Größtes zulässiges Mehrvolumen eines Ersatzformats je Radikalitätsstufe in %; eigene Festlegung.
Varianz.DEMO_MEHRVOLUMEN_GRENZE = { 1: 0, 2: 15, 3: 25, 4: 40, 5: 60 };

Varianz.demoRegeln = {
    kurz: function(id) {
        return id.split('_')[0];
    },

    zahl: function(wert, stellen) {
        return wert.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
    },

    db2Text: function(v) {
        return v.db2TEUR === null ? 'nicht berechenbar' : Varianz.demoRegeln.zahl(v.db2TEUR, 1) + ' TEUR';
    },

    // Kennzahlen-Satz einer Variante für Begründungen.
    eckdaten: function(v) {
        var R = Varianz.demoRegeln;
        return 'Umsatz ' + R.zahl(v.umsatzTEUR, 1) + ' TEUR (ABC ' + v.abcUmsatz + '), DB II ' + R.db2Text(v);
    },

    schluesselText: function(v) {
        return v.schluesselkunden.length > 0
            ? ' Betrifft ' + v.schluesselkunden.length + ' Schlüsselkunden (' + v.schluesselkunden.join(', ') + ').'
            : '';
    },

    /** Leitet Maßnahmen im Antwortformat ab; Varianten werden je Lauf höchstens einmal entfernt. */
    massnahmen: function(kz, radikalitaet) {
        var R = Varianz.demoRegeln;
        var grenze = Varianz.DEMO_MEHRVOLUMEN_GRENZE[radikalitaet];
        var empfehlungen = [];
        var entfernt = {};
        var ziel = {};
        var V = kz.varianten.slice().sort(function(a, b) { return a.umsatzTEUR - b.umsatzTEUR; });
        var nachId = {};
        kz.varianten.forEach(function(v) { nachId[v.variante] = v; });

        function offen(v) { return !entfernt[v.variante] && !ziel[v.variante]; }
        function entferne(v) { entfernt[v.variante] = true; }

        function bestesErsatz(v, nurGleichesFormat) {
            return v.ersatz.filter(function(e) {
                return !entfernt[e.variante] && e.ersparnisTEUR !== null && e.ersparnisTEUR > 0 &&
                    (nurGleichesFormat ? e.mehrvolumenPct === 0 && !e.gleicheWelle : e.mehrvolumenPct <= grenze + 0.001);
            })[0] || null;
        }

        function ersetze(v, e, massnahme, anlass, aufwand, zeithorizont) {
            var w = nachId[e.variante];
            var titel = { ersetzen: ' durch ' + R.kurz(w.variante) + ' ersetzen', zusammenlegen: ' mit ' + R.kurz(w.variante) + ' zusammenlegen', standardisieren: ' auf ' + R.kurz(w.variante) + ' vereinheitlichen' };
            var kostenText = e.mehrkostenEURJeStk < 0
                ? 'zuzüglich ' + R.zahl(-e.mehrkostenEURJeStk, 3) + ' EUR geringerer Stückkosten'
                : 'abzüglich ' + R.zahl(e.mehrkostenEURJeStk, 3) + ' EUR Mehrkosten je Stück';
            empfehlungen.push({
                titel: R.kurz(v.variante) + titel[massnahme],
                massnahme: massnahme,
                varianten: [v.variante, w.variante],
                begruendung: anlass + ': ' + R.eckdaten(v) + '. ' + R.kurz(w.variante) + ' hat mindestens gleiche Innenmaße (+' +
                    R.zahl(e.mehrvolumenPct, 0) + ' % Volumen) und ' + (e.gleicheWelle ? 'dieselbe' : 'eine festere') + ' Welle. ' +
                    'Rechnerische Ersparnis rund ' + R.zahl(e.ersparnisTEUR, 1) + ' TEUR/Jahr (wegfallende Komplexitäts- und Lagerkosten ' +
                    kostenText + ').' + R.schluesselText(v),
                wirkung: { markt: e.mehrvolumenPct > 0 ? -1 : 0, kosten: 1, komplexitaet: 1, nachhaltigkeit: e.mehrvolumenPct > 0 ? -1 : 0 },
                aufwand: aufwand,
                zeithorizont: zeithorizont
            });
            entferne(v);
            ziel[w.variante] = true;
        }

        // Stufe 1: Altlasten bereinigen.
        V.filter(function(v) { return v.status === 'Auslauf'; }).forEach(function(v) {
            empfehlungen.push({
                titel: R.kurz(v.variante) + ' als Auslaufvariante abschließen',
                massnahme: 'streichen',
                varianten: [v.variante],
                begruendung: 'Status Auslauf; ' + R.eckdaten(v) + '. Restabrufe bedienen, danach aus dem Sortiment nehmen.' + R.schluesselText(v),
                wirkung: { markt: 0, kosten: v.db2TEUR !== null && v.db2TEUR < 0 ? 1 : 0, komplexitaet: 1, nachhaltigkeit: 0 },
                aufwand: 'gering',
                zeithorizont: 'kurzfristig'
            });
            entferne(v);
        });
        V.filter(function(v) { return offen(v) && v.absatzStk === 0 && v.status !== 'Zukunft'; }).forEach(function(v) {
            empfehlungen.push({
                titel: R.kurz(v.variante) + ' ohne Absatz streichen',
                massnahme: 'streichen',
                varianten: [v.variante],
                begruendung: 'Kein Absatz im Betrachtungsjahr, die Variante verursacht aber Komplexitäts- und Lagerkosten.',
                wirkung: { markt: 0, kosten: 1, komplexitaet: 1, nachhaltigkeit: 0 },
                aufwand: 'gering',
                zeithorizont: 'kurzfristig'
            });
            entferne(v);
        });
        var gleicheSpezifikation = {};
        V.forEach(function(v) {
            if (!v.format || entfernt[v.variante]) return;
            var f = v.format;
            var s = [f.laenge, f.breite, f.hoehe, f.welle, f.fefco, f.druck].join('|');
            (gleicheSpezifikation[s] = gleicheSpezifikation[s] || []).push(v);
        });
        Object.keys(gleicheSpezifikation).forEach(function(s) {
            var gruppe = gleicheSpezifikation[s];
            if (gruppe.length < 2) return;
            var behalten = gruppe[gruppe.length - 1];
            empfehlungen.push({
                titel: 'Doppelte Spezifikation in ' + R.kurz(behalten.variante) + ' zusammenführen',
                massnahme: 'zusammenlegen',
                varianten: gruppe.map(function(v) { return v.variante; }),
                begruendung: 'Gleiche Innenmaße, Welle, FEFCO-Typ und Druck ohne erkennbaren eigenen Kundennutzen; die umsatzstärkste Variante bleibt bestehen.',
                wirkung: { markt: 0, kosten: 1, komplexitaet: 1, nachhaltigkeit: 0 },
                aufwand: 'gering',
                zeithorizont: 'kurzfristig'
            });
            gruppe.slice(0, -1).forEach(entferne);
            ziel[behalten.variante] = true;
        });

        // Stufe 2: C-Varianten mit wirtschaftlichem Ersatz.
        if (radikalitaet >= 2) {
            V.filter(function(v) { return offen(v) && v.status === 'Standard' && v.abcUmsatz === 'C'; }).forEach(function(v) {
                var e = bestesErsatz(v, false);
                if (e) ersetze(v, e, 'ersetzen', 'C-Variante', 'gering', 'kurzfristig');
            });
        }
        // Stufe 3: negative DB II mit wirtschaftlichem Ersatz zusammenlegen.
        if (radikalitaet >= 3) {
            V.filter(function(v) { return offen(v) && v.status === 'Standard' && v.db2TEUR !== null && v.db2TEUR < 0; }).forEach(function(v) {
                var e = bestesErsatz(v, false);
                if (e) ersetze(v, e, 'zusammenlegen', 'Negativer DB II', 'mittel', 'mittelfristig');
            });
        }
        // Stufe 4: Wellenart bei gleichen Innenmaßen vereinheitlichen und verlustbringende Sonderlocken einstellen.
        if (radikalitaet >= 4) {
            V.filter(function(v) { return offen(v) && v.status === 'Standard'; }).forEach(function(v) {
                var e = bestesErsatz(v, true);
                if (e) ersetze(v, e, 'standardisieren', 'Gleiches Format mit anderer Welle', 'mittel', 'mittelfristig');
            });
            V.filter(function(v) { return offen(v) && v.status === 'Sonderlocke' && v.abcUmsatz === 'C' && v.db2TEUR !== null && v.db2TEUR < 0; }).forEach(function(v) {
                empfehlungen.push({
                    titel: 'Sonderlocke ' + R.kurz(v.variante) + ' einstellen',
                    massnahme: 'streichen',
                    varianten: [v.variante],
                    begruendung: 'Sonderlocke; ' + R.eckdaten(v) + ', DB I je Fertigungsstunde ' +
                        (v.db1JeStundeEUR === null ? 'nicht berechenbar' : R.zahl(v.db1JeStundeEUR, 0) + ' EUR') +
                        '. Kein Ersatz im Standardsortiment: ' + v.kunden + ' Kunden auf Standardformate umstellen oder als Sonderanfertigung mit Aufpreis anbieten.' + R.schluesselText(v),
                    wirkung: { markt: -1, kosten: 1, komplexitaet: 1, nachhaltigkeit: 0 },
                    aufwand: 'mittel',
                    zeithorizont: 'mittelfristig'
                });
                entferne(v);
            });
        }
        // Ab Stufe 3: verbleibende Varianten mit negativem DB II ohne wirtschaftlichen Ersatz.
        if (radikalitaet >= 3) {
            var verlust = kz.varianten.filter(function(v) {
                return !entfernt[v.variante] && (v.status === 'Standard' || v.status === 'Sonderlocke') && v.db2TEUR !== null && v.db2TEUR < 0;
            });
            if (verlust.length > 0) {
                empfehlungen.push({
                    titel: 'Varianten mit negativem DB II nachkalkulieren',
                    massnahme: 'beibehalten',
                    varianten: verlust.map(function(v) { return v.variante; }),
                    begruendung: 'Kein wirtschaftlicher Ersatz innerhalb von ' + grenze + ' % Mehrvolumen: ' +
                        verlust.map(function(v) { return R.kurz(v.variante) + ' (DB II ' + R.db2Text(v) + ')'; }).join(', ') +
                        '. Preis, Mindestbestellmenge oder Bündelung von Aufträgen prüfen; der DB II beruht auf der Obergrenze von einem Rüstvorgang je Auftrag.',
                    wirkung: { markt: 0, kosten: 1, komplexitaet: 0, nachhaltigkeit: 0 },
                    aufwand: 'gering',
                    zeithorizont: 'kurzfristig'
                });
            }
        }
        // Stufe 5: Sortiment auf die Formate der A-Varianten ausrichten.
        if (radikalitaet >= 5) {
            var aVarianten = kz.varianten.filter(function(v) { return v.abcUmsatz === 'A'; });
            var anteil = aVarianten.reduce(function(s, v) { return s + v.umsatzTEUR; }, 0) / kz.portfolio.umsatzTEUR * 100;
            empfehlungen.push({
                titel: 'Sortiment auf die Grundformate der A-Varianten ausrichten',
                massnahme: 'standardisieren',
                varianten: aVarianten.map(function(v) { return v.variante; }),
                begruendung: aVarianten.length + ' A-Varianten erzielen ' + R.zahl(anteil, 0) + ' % des Umsatzes. Diese Formate als Lagerprogramm führen, die übrigen ' +
                    (kz.varianten.length - aVarianten.length) + ' Varianten nur noch auftragsbezogen fertigen oder schrittweise auf die Grundformate umstellen.',
                wirkung: { markt: -1, kosten: 1, komplexitaet: 2, nachhaltigkeit: 0 },
                aufwand: 'hoch',
                zeithorizont: 'langfristig'
            });
        }
        return empfehlungen;
    }
};

Varianz.kiClient = {
    modus: 'live',

    synthetisiere: function(promptPaket, state) {
        if (Varianz.kiClient.modus === 'demo') {
            return new Promise(function(resolve) {
                setTimeout(function() { resolve(Varianz.kiClient.demoAntwort(promptPaket, state)); }, 600);
            });
        }

        var variantenIds = state.daten.kennzahlen
            ? state.daten.kennzahlen.varianten.map(function(v) { return v.variante; })
            : [];
        return fetch('/api/synthesize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: promptPaket.prompt, variantenIds: variantenIds })
        }).then(function(response) {
            return response.json().catch(function() { return {}; }).then(function(body) {
                if (!response.ok) throw new Error(body.fehler || 'Die KI-Anfrage ist fehlgeschlagen.');
                return body;
            });
        });
    },

    demoAntwort: function(promptPaket, state) {
        var R = Varianz.demoRegeln;
        var kz = state.daten.kennzahlen;
        var pm = state.projektmanagement;
        var stufe = Varianz.promptBuilder.stufeAusProzent;
        var radikalitaet = state.strategien.radikalitaet;
        var reihenfolge = { kurzfristig: 0, mittelfristig: 1, langfristig: 2, gering: 0, mittel: 1, hoch: 2 };

        if (!kz) {
            return {
                modus: 'demo',
                zusammenfassung: 'Kein Datenpaket eingelesen – ohne Daten leitet der Demo-Modus keine Maßnahmen ab.',
                empfehlungen: [],
                zielkonflikte: [],
                annahmen: promptPaket.offenePunkte,
                datenluecken: ['Es ist kein Datenpaket eingelesen; Kennzahlen wie Absatz, Deckungsbeitrag und Rüstaufwand fehlen.']
            };
        }

        var empfehlungen = R.massnahmen(kz, radikalitaet);

        // Das Magische Dreieck bestimmt die Reihenfolge: Termin- vor Kostenziel, sonst in Regelreihenfolge.
        if (stufe(pm.zeit) === 'hoch') {
            empfehlungen.sort(function(a, b) { return reihenfolge[a.zeithorizont] - reihenfolge[b.zeithorizont]; });
        } else if (stufe(pm.kosten) === 'hoch') {
            empfehlungen.sort(function(a, b) { return reihenfolge[a.aufwand] - reihenfolge[b.aufwand]; });
        }

        var nachId = {};
        kz.varianten.forEach(function(v) { nachId[v.variante] = v; });
        var zielkonflikte = [];
        empfehlungen.forEach(function(e) {
            if (stufe(pm.kosten) === 'hoch' && e.aufwand === 'hoch') {
                zielkonflikte.push('„' + e.titel + '“ hat hohen Umsetzungsaufwand und steht im Konflikt mit dem Kostenziel.');
            }
            if (stufe(pm.zeit) === 'hoch' && e.zeithorizont === 'langfristig') {
                zielkonflikte.push('„' + e.titel + '“ wirkt erst langfristig und steht im Konflikt mit dem Terminziel.');
            }
            var betroffen = nachId[e.varianten[0]];
            if (e.wirkung.markt < 0 && betroffen && betroffen.schluesselkunden.length > 0) {
                zielkonflikte.push('„' + e.titel + '“ senkt die Marktabdeckung bei ' + betroffen.schluesselkunden.length + ' Schlüsselkunden; Umstellung vorab abstimmen.');
            } else if (e.wirkung.markt < 0) {
                zielkonflikte.push('„' + e.titel + '“ senkt die Marktabdeckung; Kundenbindung prüfen.');
            }
        });

        var zukunft = kz.varianten.filter(function(v) { return v.status === 'Zukunft'; }).map(function(v) { return R.kurz(v.variante); });
        var annahmen = kz.annahmen.concat([
            'Radikalitätsstufe ' + radikalitaet + ': Ersatzformate dürfen höchstens ' + Varianz.DEMO_MEHRVOLUMEN_GRENZE[radikalitaet] +
                ' % mehr Volumen haben (eigene Festlegung); ein Ersatz wird nur vorgeschlagen, wenn er rechnerisch spart.',
            'Nachhaltigkeit nur über den Materialeinsatz bewertet (größeres Ersatzformat = mehr Wellpappe); Emissions- und Ressourcendaten fehlen.',
            'Im Demo-Modus wirken nur Radikalität und Zielsystem auf die Maßnahmen; die übrigen Eingaben gehen in den Prompt für das KI-Modell ein.'
        ]);
        if (zukunft.length > 0) {
            annahmen.push('Zukunftsvarianten (' + zukunft.join(', ') + ') werden nicht bereinigt, solange sie im Pilotabsatz sind.');
        }

        var p = kz.portfolio;
        var aVarianten = kz.varianten.filter(function(v) { return v.abcUmsatz === 'A'; });
        var aAnteil = aVarianten.reduce(function(s, v) { return s + v.umsatzTEUR; }, 0) / p.umsatzTEUR * 100;
        return {
            modus: 'demo',
            zusammenfassung: 'Demo-Modus ohne KI-Modell: ' + empfehlungen.length + ' Maßnahmen regelbasiert aus den Kennzahlen abgeleitet (Radikalitätsstufe ' +
                radikalitaet + '). Portfolio mit ' + p.anzahlVarianten + ' Varianten: Umsatz ' + R.zahl(p.umsatzTEUR, 1) + ' TEUR, DB I ' +
                R.zahl(p.db1TEUR, 1) + ' TEUR' + (p.db2TEUR === null ? '' : ', DB II ' + R.zahl(p.db2TEUR, 1) + ' TEUR') +
                '. ' + aVarianten.length + ' A-Varianten erzielen ' + R.zahl(aAnteil, 0) + ' % des Umsatzes.',
            empfehlungen: empfehlungen,
            zielkonflikte: zielkonflikte,
            annahmen: annahmen.concat(promptPaket.offenePunkte),
            datenluecken: kz.datenluecken.slice()
        };
    }
};
