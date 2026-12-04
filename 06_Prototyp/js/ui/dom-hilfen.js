// Gemeinsame DOM-Hilfen der Oberfläche. Inhalte werden mit textContent gesetzt, damit
// Daten aus hochgeladenen Dateien und Nutzereingaben nicht als HTML interpretiert werden.

function element(tag, klassen, text) {
    var el = document.createElement(tag);
    if (klassen) el.className = klassen;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
}

function textListe(eintraege, klassen) {
    var ul = element('ul', 'list-disc pl-6 space-y-1 ' + (klassen || 'text-sm text-slate-700'));
    eintraege.forEach(function(e) { ul.appendChild(element('li', '', e)); });
    return ul;
}
