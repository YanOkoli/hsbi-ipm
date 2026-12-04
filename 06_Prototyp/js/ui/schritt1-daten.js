// Schritt 1: Datenpaket einlesen, prüfen und als Übersicht anzeigen.
// Die ERP-Anbindung ist laut Pflichtenheft nicht im Umfang; der Button zeigt nur einen
// Hinweis und ändert weder Daten noch Prüfstatus.

var MAX_ANGEZEIGTE_FEHLER = 10;

function zeigeAusgabe(id) {
    ['output-idle', 'output-info', 'output-inconsistent', 'output-consistent'].forEach(function(el) {
        document.getElementById(el).classList.toggle('hidden', el !== id);
    });
}

function handleErpAction() {
    zeigeAusgabe('output-info');
}

function handleFileSelect(event) {
    var datei = event.target.files[0];
    if (!datei) return;

    document.getElementById('btn-json').classList.add('active-btn');
    document.getElementById('btn-erp').classList.remove('active-btn');

    Varianz.daten.leseDatei(datei).then(function(ergebnis) {
        Varianz.setze('daten', 'quelle', 'json');
        Varianz.setze('daten', 'dateiname', datei.name);
        Varianz.setze('daten', 'inhalt', ergebnis.ok ? ergebnis.inhalt : null);
        Varianz.setze('daten', 'kennzahlen', ergebnis.ok ? Varianz.kennzahlen.berechne(ergebnis.inhalt) : null);
        Varianz.setze('daten', 'konsistent', ergebnis.ok);
        Varianz.setze('daten', 'fehler', ergebnis.fehler);
        Varianz.setze('daten', 'hinweise', ergebnis.hinweise);

        if (ergebnis.ok) {
            zeigeDatenUebersicht(Varianz.daten.uebersicht(ergebnis.inhalt), ergebnis.hinweise);
        } else {
            zeigeDatenFehler(datei.name, ergebnis.fehler);
        }

        document.getElementById('continue-arrow-wrapper').classList.toggle('hidden', !ergebnis.ok);
        document.getElementById('btn-step1-next').disabled = !ergebnis.ok;
        goToSection(1);
        event.target.value = '';
    });
}

function zeigeDatenFehler(dateiname, fehler) {
    document.getElementById('fehler-datei').textContent = 'Datei „' + dateiname + '“: ' + fehler.length + ' Fehler' +
        (fehler.length > MAX_ANGEZEIGTE_FEHLER ? ', die ersten ' + MAX_ANGEZEIGTE_FEHLER + ' werden angezeigt.' : '.');
    var liste = document.getElementById('fehler-liste');
    liste.replaceChildren();
    fehler.slice(0, MAX_ANGEZEIGTE_FEHLER).forEach(function(f) { liste.appendChild(element('li', '', f)); });
    zeigeAusgabe('output-inconsistent');
}

function zeigeDatenUebersicht(u, hinweise) {
    var ziel = document.getElementById('daten-uebersicht');
    ziel.replaceChildren();

    ziel.appendChild(element('p', 'text-base font-semibold text-[#072140]',
        u.unternehmen + (u.branche ? ' · ' + u.branche : '') + (u.erzeugtAm ? ' · erzeugt am ' + u.erzeugtAm : '')));

    if (u.kennzeichnung === 'SYNTHETIC') {
        ziel.appendChild(element('p', 'border-l-4 border-amber-500 bg-amber-50 p-3 text-sm font-semibold text-amber-900',
            'Kennzeichnung SYNTHETIC: Die Daten beruhen ganz oder teilweise auf Modellannahmen. Ergebnisse veranschaulichen die Methode und sind keine Aussage über einen realen Markt.'));
    } else if (u.kennzeichnung === 'REFERENZ') {
        ziel.appendChild(element('p', 'text-sm text-slate-600', 'Kennzeichnung REFERENZ: aus öffentlichen Quellen abgeleitet.'));
    }

    var bloecke = element('dl', 'grid grid-cols-2 md:grid-cols-4 gap-3');
    u.bloecke.forEach(function(b) {
        var kachel = element('div', 'border border-slate-200 bg-[#F8FAFC] px-3 py-2');
        kachel.appendChild(element('dt', 'text-xs text-slate-500', b.label));
        kachel.appendChild(element('dd', b.anzahl === null ? 'text-sm text-slate-400' : 'text-lg font-bold text-[#072140]',
            b.anzahl === null ? 'nicht enthalten' : b.anzahl.toLocaleString('de-DE')));
        bloecke.appendChild(kachel);
    });
    ziel.appendChild(bloecke);

    if (u.beschreibung) {
        ziel.appendChild(element('p', 'text-xs text-slate-600 leading-relaxed', u.beschreibung));
    }
    if (hinweise.length > 0) {
        ziel.appendChild(element('p', 'text-xs font-bold uppercase tracking-wider text-[#072140]', 'Hinweise der Prüfung'));
        ziel.appendChild(textListe(hinweise));
    }
    zeigeAusgabe('output-consistent');
}
