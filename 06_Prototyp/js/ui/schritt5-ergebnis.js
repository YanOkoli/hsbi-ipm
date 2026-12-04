// Schritt 5: Zusammenfassung der Eingaben, Synthese und Darstellung des Ergebnisses.
// element() und textListe() stehen in js/ui/dom-hilfen.js.

function ueberschrift(text) {
    return element('h3', 'text-xs font-bold uppercase tracking-wider text-[#072140] mt-2', text);
}

// ---------------------------------------------------------------------------
// Zusammenfassung der Eingaben
// ---------------------------------------------------------------------------

function zeigeEingabenZusammenfassung() {
    var s = Varianz.state;
    var B = Varianz.PROMPT_BAUSTEINE;
    var liste = document.getElementById('eingaben-zusammenfassung');
    if (!liste) return;
    liste.replaceChildren();

    var fehlend = Varianz.fehlendePflichtfelder().map(function(p) { return p.feld; });
    var phase = B.lebenszyklus.werte[Varianz.LEBENSZYKLUSPHASEN[s.kontext.lebenszyklusphase]];
    var abwicklung = s.kontext.auftragsabwicklung >= 0 ? B.auftragsabwicklung.werte[Varianz.AUFTRAGSABWICKLUNG[s.kontext.auftragsabwicklung]] : null;
    var pmPreset = B.projektmanagement.presets[s.projektmanagement.preset];

    var zeilen = [
        ['Daten', s.daten.dateiname ? s.daten.dateiname : 'keine Datei eingelesen'],
        ['Unternehmenstyp', s.kontext.unternehmenstyp, 'unternehmenstyp'],
        ['Marktpositionierung', s.kontext.marktpositionierung, 'marktpositionierung'],
        ['Branche', s.kontext.branche, 'branche'],
        ['Produktgruppe', s.kontext.produktgruppe.trim(), 'produktgruppe'],
        ['Produktsituation', phase ? phase.label : ''],
        ['Auftragsabwicklung', abwicklung ? abwicklung.label : 'keine Auswahl'],
        ['Make or Buy', 'Stufe ' + s.strategien.makeOrBuy + ' von 5'],
        ['Radikalität', 'Stufe ' + s.strategien.radikalitaet + ' von 5'],
        ['Nachhaltigkeit', 'Stufe ' + s.strategien.nachhaltigkeit + ' von 5'],
        ['Losgrößenflexibilität', 'Stufe ' + s.strategien.losgroessenflexibilitaet + ' von 5'],
        ['Zielsystem Umsetzung', (pmPreset ? pmPreset.label : 'individuell') + ' (Q ' + s.projektmanagement.qualitaet + ' / K ' + s.projektmanagement.kosten + ' / T ' + s.projektmanagement.zeit + ')']
    ];

    zeilen.forEach(function(z) {
        var fehlt = z[2] && fehlend.indexOf(z[2]) !== -1;
        var zeile = element('div', 'flex justify-between gap-4 border-b border-slate-200 py-1.5');
        zeile.appendChild(element('dt', 'text-slate-600', z[0]));
        zeile.appendChild(element('dd', fehlt ? 'font-bold text-red-700' : 'font-semibold text-[#072140] text-right', fehlt ? 'fehlt (Pflichtfeld)' : z[1]));
        liste.appendChild(zeile);
    });

    document.getElementById('pflicht-hinweis').classList.add('hidden');
}

function zeigePflichtHinweis(fehlend) {
    var hinweis = document.getElementById('pflicht-hinweis');
    hinweis.replaceChildren();
    hinweis.appendChild(document.createTextNode('Bitte ergänzen Sie zuerst: ' + fehlend.map(function(p) { return p.label; }).join(', ') + '. '));
    var link = element('button', 'underline cursor-pointer', 'Zum Kontext');
    link.type = 'button';
    link.addEventListener('click', function() { goToSection(2); });
    hinweis.appendChild(link);
    hinweis.classList.remove('hidden');
}

// ---------------------------------------------------------------------------
// Synthese
// ---------------------------------------------------------------------------

function aktuellesFormat() {
    var select = document.getElementById('ergebnis-format-select');
    return select && select.value ? select.value : 'Ergebnismatrix';
}

function triggerErgebnisSynthese() {
    var fehlend = Varianz.fehlendePflichtfelder();
    if (fehlend.length > 0) {
        zeigePflichtHinweis(fehlend);
        return;
    }
    document.getElementById('pflicht-hinweis').classList.add('hidden');

    var container = document.getElementById('ergebnis-loading-container');
    var spinner = document.getElementById('ergebnis-spinner');
    var ausgabe = document.getElementById('ergebnis-ausgabe');
    var exportLeiste = document.getElementById('ergebnis-export');

    Varianz.setze('ergebnis', 'format', aktuellesFormat());
    document.getElementById('selected-format-label').textContent = Varianz.state.ergebnis.format;

    spinner.classList.remove('hidden');
    ausgabe.classList.add('hidden');
    exportLeiste.classList.add('hidden');
    container.classList.remove('hidden');
    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    var promptPaket = Varianz.promptBuilder.baue(Varianz.state);
    Varianz.kiClient.synthetisiere(promptPaket, Varianz.state).then(function(antwort) {
        Varianz.setze('ergebnis', 'antwort', antwort);
        Varianz.setze('ergebnis', 'prompt', promptPaket.prompt);
        zeigeErgebnis();
        ausgabe.classList.remove('hidden');
        exportLeiste.classList.remove('hidden');
    }).catch(function(fehler) {
        ausgabe.replaceChildren();
        ausgabe.appendChild(element('p', 'border-l-4 border-red-700 bg-white p-4 font-semibold text-red-900',
            'Die KI-Anfrage ist fehlgeschlagen: ' + fehler.message));
        ausgabe.classList.remove('hidden');
    }).finally(function() {
        spinner.classList.add('hidden');
    });
}

function handleFormatWechsel() {
    if (!Varianz.state.ergebnis.antwort) return;
    Varianz.setze('ergebnis', 'format', aktuellesFormat());
    document.getElementById('selected-format-label').textContent = Varianz.state.ergebnis.format;
    zeigeErgebnis();
}

function exportiereErgebnisJson() {
    var e = Varianz.state.ergebnis;
    if (!e.antwort) return;
    var paket = {
        erstelltAm: new Date().toISOString(),
        eingaben: { kontext: Varianz.state.kontext, strategien: Varianz.state.strategien, projektmanagement: Varianz.state.projektmanagement, datei: Varianz.state.daten.dateiname },
        kennzahlen: Varianz.state.daten.kennzahlen,
        antwort: e.antwort,
        prompt: e.prompt
    };
    var blob = new Blob([JSON.stringify(paket, null, 2)], { type: 'application/json' });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'varianz-ergebnis.json';
    link.click();
    URL.revokeObjectURL(link.href);
}

// ---------------------------------------------------------------------------
// Darstellung
// ---------------------------------------------------------------------------

var WIRKUNG_SYMBOL = { '2': '++', '1': '+', '0': '○', '-1': '−', '-2': '−−' };

function wirkungZelle(wert) {
    var farbe = wert > 0 ? 'text-emerald-700' : (wert < 0 ? 'text-red-700' : 'text-slate-400');
    return element('td', 'px-3 py-2 text-center font-mono font-bold ' + farbe, WIRKUNG_SYMBOL[String(wert)]);
}

function wirkungText(wirkung) {
    var F = Varianz.antwortformat;
    return Object.keys(F.WIRKUNGEN).map(function(w) {
        return F.WIRKUNGEN[w] + ' ' + WIRKUNG_SYMBOL[String(wirkung[w])];
    }).join(', ');
}

function variantenText(varianten) {
    return varianten.length > 0 ? varianten.join(', ') : '–';
}

function zeigeMatrix(ziel, antwort) {
    var F = Varianz.antwortformat;
    var tabelle = element('table', 'w-full text-sm border-collapse');
    var kopf = element('tr', 'bg-[#072140] text-white text-left');
    ['#', 'Maßnahme', 'Varianten'].concat(Object.keys(F.WIRKUNGEN).map(function(w) { return F.WIRKUNGEN[w]; }), ['Aufwand', 'Zeithorizont']).forEach(function(t, i) {
        kopf.appendChild(element('th', 'px-3 py-2 font-semibold' + (i > 2 && i < 7 ? ' text-center' : ''), t));
    });
    var thead = element('thead');
    thead.appendChild(kopf);
    tabelle.appendChild(thead);

    var tbody = element('tbody');
    antwort.empfehlungen.forEach(function(e, i) {
        var zeile = element('tr', 'border-b border-slate-200 align-top');
        zeile.appendChild(element('td', 'px-3 py-2 font-mono text-slate-500', String(i + 1)));
        var massnahme = element('td', 'px-3 py-2');
        massnahme.appendChild(element('div', 'font-semibold text-[#072140]', e.titel));
        massnahme.appendChild(element('div', 'text-xs text-slate-500', F.MASSNAHMEN[e.massnahme]));
        zeile.appendChild(massnahme);
        zeile.appendChild(element('td', 'px-3 py-2 font-mono text-xs', variantenText(e.varianten)));
        Object.keys(F.WIRKUNGEN).forEach(function(w) { zeile.appendChild(wirkungZelle(e.wirkung[w])); });
        zeile.appendChild(element('td', 'px-3 py-2', e.aufwand));
        zeile.appendChild(element('td', 'px-3 py-2', e.zeithorizont));
        tbody.appendChild(zeile);
    });
    tabelle.appendChild(tbody);

    var rahmen = element('div', 'overflow-x-auto');
    rahmen.appendChild(tabelle);
    ziel.appendChild(rahmen);
    ziel.appendChild(element('p', 'text-xs text-slate-500', 'Wirkung: ++ stark verbessernd, + verbessernd, ○ neutral, − verschlechternd, −− stark verschlechternd.'));
}

function zeigeBulletpoints(ziel, antwort) {
    var F = Varianz.antwortformat;
    var liste = element('ul', 'space-y-4');
    antwort.empfehlungen.forEach(function(e) {
        var punkt = element('li', 'border-l-4 border-[#0284C7] pl-4');
        punkt.appendChild(element('div', 'font-semibold text-[#072140]', e.titel + ' (' + F.MASSNAHMEN[e.massnahme] + ')'));
        punkt.appendChild(textListe([
            e.begruendung,
            'Varianten: ' + variantenText(e.varianten),
            'Wirkung: ' + wirkungText(e.wirkung),
            'Aufwand ' + e.aufwand + ', ' + e.zeithorizont
        ]));
        liste.appendChild(punkt);
    });
    ziel.appendChild(liste);
}

function zeigeBericht(ziel, antwort) {
    var F = Varianz.antwortformat;
    var produktgruppe = Varianz.state.kontext.produktgruppe.trim();
    ziel.appendChild(element('h2', 'text-xl font-bold text-[#072140]', 'Bericht: Variantenempfehlung für ' + produktgruppe));
    ziel.appendChild(element('p', 'text-slate-700', antwort.zusammenfassung));
    antwort.empfehlungen.forEach(function(e, i) {
        ziel.appendChild(element('h4', 'font-bold text-[#072140] mt-4', (i + 1) + '. ' + e.titel));
        ziel.appendChild(element('p', 'text-slate-700 leading-relaxed',
            'Maßnahme: ' + F.MASSNAHMEN[e.massnahme] + '. Betroffene Varianten: ' + variantenText(e.varianten) + '. ' +
            e.begruendung + ' Erwartete Wirkung: ' + wirkungText(e.wirkung) + '. ' +
            'Der Umsetzungsaufwand ist ' + e.aufwand + ', die Wirkung tritt ' + e.zeithorizont + ' ein.'));
    });
}

function zahl(wert, stellen) {
    return wert === null || wert === undefined ? '–' : wert.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
}

function zeigeKennzahlen(ziel, kz) {
    var details = element('details', 'border border-slate-200 bg-white');
    details.appendChild(element('summary', 'cursor-pointer px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#072140]', 'Kennzahlen je Variante (im Code berechnet)'));

    var spalten = ['Variante', 'Status', 'Umsatz TEUR', 'ABC', 'DB I TEUR', 'DB II TEUR', 'Std./Jahr', 'DB I je Std. EUR', 'Kunden', 'Hauptkunde %', 'Nächster Ersatz'];
    var tabelle = element('table', 'w-full text-xs border-collapse');
    var kopf = element('tr', 'bg-[#072140] text-white text-left');
    spalten.forEach(function(s) { kopf.appendChild(element('th', 'px-2 py-1.5 font-semibold', s)); });
    var thead = element('thead');
    thead.appendChild(kopf);
    tabelle.appendChild(thead);

    var tbody = element('tbody');
    kz.varianten.slice().sort(function(a, b) { return b.umsatzTEUR - a.umsatzTEUR; }).forEach(function(v) {
        var ersatz = v.ersatz[0];
        var zeile = element('tr', 'border-b border-slate-200');
        [
            v.variante, v.status, zahl(v.umsatzTEUR, 1), v.abcUmsatz, zahl(v.db1TEUR, 1), zahl(v.db2TEUR, 1),
            zahl(v.stunden, 0), zahl(v.db1JeStundeEUR, 0), zahl(v.kunden, 0), zahl(v.hauptkundeAnteilPct, 0),
            ersatz ? ersatz.variante.split('_')[0] + ' (+' + zahl(ersatz.mehrvolumenPct, 0) + ' %)' : '–'
        ].forEach(function(wert, i) {
            var klasse = 'px-2 py-1 ' + (i === 0 ? 'font-mono' : (i >= 2 && i !== 3 && i !== 10 ? 'text-right' : ''));
            if (i === 5 && v.db2TEUR !== null && v.db2TEUR < 0) klasse += ' font-bold text-red-700';
            zeile.appendChild(element('td', klasse, wert));
        });
        tbody.appendChild(zeile);
    });
    tabelle.appendChild(tbody);

    var rahmen = element('div', 'overflow-x-auto p-4 space-y-3');
    rahmen.appendChild(tabelle);
    var p = kz.portfolio;
    var zeilen = ['Portfolio: Umsatz ' + zahl(p.umsatzTEUR, 1) + ' TEUR, DB I ' + zahl(p.db1TEUR, 1) + ' TEUR, DB II ' + zahl(p.db2TEUR, 1) +
        ' TEUR, ABC ' + p.abcUmsatz.A + '/' + p.abcUmsatz.B + '/' + p.abcUmsatz.C + ', ' + p.formate.anzahlFormate + ' Formate.'];
    if (p.arbeitsplaetze.length > 0) {
        zeilen.push('Zeitbedarf je Arbeitsplatz (ohne Kapazitätsangabe): ' + p.arbeitsplaetze.map(function(a) { return a.arbeitsplatz + ' ' + zahl(a.stunden, 0) + ' h'; }).join(', ') + '.');
    }
    if (p.gleichteile) {
        zeilen.push('Gleichteilequote ' + zahl(p.gleichteile.gleichteilquotePct, 0) + ' % (' + p.gleichteile.komponenten + ' Komponenten); Einzelteile: ' +
            (p.gleichteile.einzelteile.map(function(e) { return e.komponente + ' in ' + e.variante.split('_')[0]; }).join(', ') || 'keine') + '.');
    }
    rahmen.appendChild(textListe(zeilen, 'text-xs text-slate-700'));
    details.appendChild(rahmen);
    ziel.appendChild(details);
}

function zeigeErgebnis() {
    var antwort = Varianz.state.ergebnis.antwort;
    var ausgabe = document.getElementById('ergebnis-ausgabe');
    ausgabe.replaceChildren();

    var formatFehler = Varianz.antwortformat.pruefe(antwort);
    if (formatFehler.length > 0) {
        ausgabe.appendChild(element('p', 'border-l-4 border-red-700 bg-white p-4 font-semibold text-red-900', 'Die Antwort der KI entspricht nicht dem Antwortformat:'));
        ausgabe.appendChild(textListe(formatFehler, 'text-sm text-red-900'));
        return;
    }

    if (antwort.modus === 'demo') {
        ausgabe.appendChild(element('p', 'border-l-4 border-amber-500 bg-amber-50 p-4 text-sm font-semibold text-amber-900',
            'Demo-Modus: Es ist kein KI-Modell angebunden. Die Maßnahmen sind mit festen Regeln aus den berechneten Kennzahlen abgeleitet; die Einordnung durch ein KI-Modell fehlt.'));
    }

    var format = Varianz.state.ergebnis.format;
    if (format !== 'Bericht') {
        ausgabe.appendChild(element('p', 'font-semibold text-[#072140]', antwort.zusammenfassung));
    }

    if (antwort.empfehlungen.length === 0) {
        ausgabe.appendChild(element('p', 'text-slate-600', 'Keine Empfehlungen.'));
    } else if (format === 'Bulletpoints') {
        zeigeBulletpoints(ausgabe, antwort);
    } else if (format === 'Bericht') {
        zeigeBericht(ausgabe, antwort);
    } else {
        zeigeMatrix(ausgabe, antwort);
    }

    if (antwort.zielkonflikte.length > 0) {
        ausgabe.appendChild(ueberschrift('Zielkonflikte'));
        ausgabe.appendChild(textListe(antwort.zielkonflikte));
    }
    if (antwort.datenluecken.length > 0) {
        ausgabe.appendChild(ueberschrift('Datenlücken'));
        ausgabe.appendChild(textListe(antwort.datenluecken));
    }
    if (antwort.annahmen.length > 0) {
        ausgabe.appendChild(ueberschrift('Annahmen und offene Punkte'));
        ausgabe.appendChild(textListe(antwort.annahmen));
    }
    if (Varianz.state.daten.kennzahlen) {
        zeigeKennzahlen(ausgabe, Varianz.state.daten.kennzahlen);
    }

    var details = element('details', 'border border-slate-200 bg-[#F8FAFC]');
    details.appendChild(element('summary', 'cursor-pointer px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#072140]', 'Prompt-Vorschau'));
    details.appendChild(element('pre', 'whitespace-pre-wrap text-xs leading-relaxed p-4 font-mono text-slate-800 max-h-[480px] overflow-auto', Varianz.state.ergebnis.prompt));
    ausgabe.appendChild(details);
}
