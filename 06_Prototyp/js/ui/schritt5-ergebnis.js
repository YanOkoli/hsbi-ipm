function triggerErgebnisSynthese() {
    var loadingContainer = document.getElementById('ergebnis-loading-container');
    var formatSelect = document.getElementById('ergebnis-format-select');
    var formatLabel = document.getElementById('selected-format-label');
    var spinner = document.getElementById('ergebnis-spinner');
    var ausgabe = document.getElementById('ergebnis-ausgabe');

    Varianz.setze('ergebnis', 'format', formatSelect ? formatSelect.value : '');
    if (formatLabel) {
        formatLabel.textContent = Varianz.state.ergebnis.format !== '' ? Varianz.state.ergebnis.format : 'Standard';
    }

    spinner.classList.remove('hidden');
    ausgabe.classList.add('hidden');
    loadingContainer.classList.remove('hidden');
    loadingContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    var promptPaket = Varianz.promptBuilder.baue(Varianz.state);
    Varianz.kiClient.synthetisiere(promptPaket).then(function(antwort) {
        zeigeErgebnis(antwort, promptPaket);
        spinner.classList.add('hidden');
        ausgabe.classList.remove('hidden');
    });
}

// Baut die Ausgabe mit textContent auf, damit Nutzereingaben nicht als HTML interpretiert werden.
function zeigeErgebnis(antwort, promptPaket) {
    var ausgabe = document.getElementById('ergebnis-ausgabe');
    ausgabe.replaceChildren();

    function element(tag, klassen, text) {
        var el = document.createElement(tag);
        if (klassen) el.className = klassen;
        if (text !== undefined) el.textContent = text;
        return el;
    }

    ausgabe.appendChild(element('p', 'border-l-4 border-[#0284C7] bg-[#F4F8FB] p-4 font-semibold text-[#072140]', antwort.zusammenfassung));

    if (antwort.empfehlungen.length > 0) {
        var empfehlungen = element('ul', 'list-disc pl-6 space-y-1 text-[#072140]');
        antwort.empfehlungen.forEach(function(e) { empfehlungen.appendChild(element('li', '', e)); });
        ausgabe.appendChild(element('h3', 'text-xs font-bold uppercase tracking-wider text-[#072140]', 'Empfehlungen'));
        ausgabe.appendChild(empfehlungen);
    }

    if (antwort.annahmen.length > 0) {
        var offen = element('ul', 'list-disc pl-6 space-y-1 text-sm text-slate-700');
        antwort.annahmen.forEach(function(a) { offen.appendChild(element('li', '', a)); });
        ausgabe.appendChild(element('h3', 'text-xs font-bold uppercase tracking-wider text-[#072140]', 'Offene Punkte und Annahmen'));
        ausgabe.appendChild(offen);
    }

    ausgabe.appendChild(element('h3', 'text-xs font-bold uppercase tracking-wider text-[#072140]', 'Prompt-Vorschau'));
    ausgabe.appendChild(element('pre', 'whitespace-pre-wrap text-xs leading-relaxed bg-[#F8FAFC] border border-slate-200 p-4 font-mono text-slate-800 max-h-[480px] overflow-auto', promptPaket.prompt));
}
