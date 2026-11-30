// Schritt 5: Zusammenfassung der Eingaben, Synthese und Darstellung des Ergebnisses.
// Alle Inhalte werden mit textContent gesetzt, damit Nutzereingaben nicht als HTML interpretiert werden.

function element(tag, klassen, text) {
    var el = document.createElement(tag);
    if (klassen) el.className = klassen;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
}

function ueberschrift(text) {
    return element('h3', 'text-xs font-bold uppercase tracking-wider text-[#072140] mt-2', text);
}

function textListe(eintraege, klassen) {
    var ul = element('ul', 'list-disc pl-6 space-y-1 ' + (klassen || 'text-sm text-slate-700'));
    eintraege.forEach(function(e) { ul.appendChild(element('li', '', e)); });
    return ul;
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
        spinner.classList.add('hidden');
        ausgabe.classList.remove('hidden');
        exportLeiste.classList.remove('hidden');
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
            'Demo-Modus: Es ist kein KI-Modell angebunden. Die Maßnahmen sind Beispiele und nicht aus echten Daten berechnet.'));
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

    var details = element('details', 'border border-slate-200 bg-[#F8FAFC]');
    details.appendChild(element('summary', 'cursor-pointer px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#072140]', 'Prompt-Vorschau'));
    details.appendChild(element('pre', 'whitespace-pre-wrap text-xs leading-relaxed p-4 font-mono text-slate-800 max-h-[480px] overflow-auto', Varianz.state.ergebnis.prompt));
    ausgabe.appendChild(details);
}
