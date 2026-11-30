// Die ERP-Anbindung ist laut Pflichtenheft nicht im Umfang; der Button simuliert
// weiterhin abwechselnd ein konsistentes und ein inkonsistentes Ergebnis.
var erpToggleConsistent = false;

function handleErpAction() {
    document.getElementById('btn-erp').classList.add('active-btn');
    document.getElementById('btn-json').classList.remove('active-btn');

    Varianz.setze('daten', 'quelle', 'erp');
    Varianz.setze('daten', 'dateiname', null);
    Varianz.setze('daten', 'inhalt', null);

    if (erpToggleConsistent) {
        setValidationResult('consistent');
    } else {
        setValidationResult('inconsistent', "ERP-Stammsatz PG-402 / Attribut 'Spannung_800V' (Regelkonflikt #R-109)");
    }
    erpToggleConsistent = !erpToggleConsistent;
}

function handleFileSelect(event) {
    var file = event.target.files[0];
    if (!file) return;

    document.getElementById('btn-json').classList.add('active-btn');
    document.getElementById('btn-erp').classList.remove('active-btn');

    Varianz.daten.leseDatei(file).then(function(ergebnis) {
        Varianz.setze('daten', 'quelle', 'json');
        Varianz.setze('daten', 'dateiname', file.name);
        Varianz.setze('daten', 'inhalt', ergebnis.konsistent ? ergebnis.inhalt : null);

        if (ergebnis.konsistent) {
            setValidationResult('consistent');
        } else {
            setValidationResult('inconsistent', ergebnis.fehlerstelle);
        }
        event.target.value = '';
    });
}

function setValidationResult(status, locationText) {
    var idleEl = document.getElementById('output-idle');
    var inconsistentEl = document.getElementById('output-inconsistent');
    var consistentEl = document.getElementById('output-consistent');
    var arrowWrapper = document.getElementById('continue-arrow-wrapper');
    var nextBtn = document.getElementById('btn-step1-next');
    var errorLocationEl = document.getElementById('error-location');

    idleEl.classList.add('hidden');

    if (status === 'inconsistent') {
        Varianz.setze('daten', 'konsistent', false);
        Varianz.setze('daten', 'fehlerstelle', locationText || null);
        if (locationText) {
            errorLocationEl.textContent = locationText;
        }
        inconsistentEl.classList.remove('hidden');
        consistentEl.classList.add('hidden');
        arrowWrapper.classList.add('hidden');
        if (nextBtn) nextBtn.disabled = true;
        goToSection(1);
    } else if (status === 'consistent') {
        Varianz.setze('daten', 'konsistent', true);
        Varianz.setze('daten', 'fehlerstelle', null);
        inconsistentEl.classList.add('hidden');
        consistentEl.classList.remove('hidden');
        arrowWrapper.classList.remove('hidden');
        if (nextBtn) nextBtn.disabled = false;
        goToSection(currentSectionStep);
    }
}
