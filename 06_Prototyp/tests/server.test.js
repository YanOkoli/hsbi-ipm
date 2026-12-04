'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createServer, statischeDatei } = require('../server');

async function mitServer(options, pruefung) {
    const server = createServer(options);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const adresse = server.address();
    try {
        await pruefung(`http://127.0.0.1:${adresse.port}`);
    } finally {
        await new Promise((resolve, reject) => server.close((fehler) => fehler ? reject(fehler) : resolve()));
    }
}

test('Lokaler Server stellt die App und nur den benötigten Datenprüfer bereit', async () => {
    assert.equal(statischeDatei('/06_Prototyp/js/../server.js'), null);
    await mitServer({ env: {} }, async (basis) => {
        const app = await fetch(basis + '/');
        assert.equal(app.status, 200);
        assert.equal(new URL(app.url).pathname, '/06_Prototyp/');
        assert.match(await app.text(), /vArIanz/);

        const pruefer = await fetch(basis + '/05_Daten/pruefe_datenpaket.js');
        assert.equal(pruefer.status, 200);
        assert.match(await pruefer.text(), /pruefe/);

        assert.equal((await fetch(basis + '/.env')).status, 404);
        assert.equal((await fetch(basis + '/05_Daten/datenpaket_kartonagen.json')).status, 404);
    });
});

test('Synthese sendet den Prompt mit API-Key an OpenRouter und liefert nur das geprüfte Antwortformat', async () => {
    const modellAntwort = {
        zusammenfassung: 'Zusammenfassung',
        empfehlungen: [{
            titel: 'K01 beibehalten',
            massnahme: 'beibehalten',
            varianten: ['K01'],
            begruendung: 'Begründung',
            wirkung: { markt: 0, kosten: 1, komplexitaet: 0, nachhaltigkeit: 0 },
            aufwand: 'gering',
            zeithorizont: 'kurzfristig'
        }],
        zielkonflikte: [],
        annahmen: [],
        datenluecken: []
    };
    let anfrage;
    await mitServer({
        env: { OPENROUTER_API_KEY: 'test-key', OPENROUTER_MODEL: 'provider/test-model' },
        fetchImpl: async (url, init) => {
            anfrage = { url, init };
            return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(modellAntwort) } }] }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }
    }, async (basis) => {
        const response = await fetch(basis + '/api/synthesize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: 'Analysiere das Portfolio.', variantenIds: ['K01'] })
        });
        assert.equal(response.status, 200);
        const body = await response.json();
        assert.equal(body.modus, 'live');
        assert.deepEqual(body.empfehlungen[0].varianten, ['K01']);
        assert.equal(anfrage.url, 'https://openrouter.ai/api/v1/chat/completions');
        assert.equal(anfrage.init.headers.Authorization, 'Bearer test-key');
        const requestBody = JSON.parse(anfrage.init.body);
        assert.equal(requestBody.model, 'provider/test-model');
        assert.equal(requestBody.max_tokens, 12000);
        assert.deepEqual(requestBody.reasoning, { max_tokens: 2000 });
        assert.equal('response_format' in requestBody, false);
        assert.match(requestBody.messages[0].content, /Antworte ausschließlich als JSON-Objekt/);
        assert.equal(requestBody.messages[1].content, 'Analysiere das Portfolio.');
        assert.equal(JSON.stringify(body).includes('test-key'), false);
    });
});

test('Synthese lehnt fehlende Zugangsdaten und erfundene Varianten-IDs ab', async () => {
    await mitServer({ env: {} }, async (basis) => {
        const response = await fetch(basis + '/api/synthesize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: 'Prompt', variantenIds: [] })
        });
        assert.equal(response.status, 503);
        assert.match((await response.json()).fehler, /OPENROUTER_API_KEY/);
    });

    await mitServer({
        env: { OPENROUTER_API_KEY: 'test-key', OPENROUTER_MODEL: 'provider/test-model' },
        fetchImpl: async () => new Response(JSON.stringify({
            choices: [{ message: { content: JSON.stringify({
                zusammenfassung: 'Zusammenfassung',
                empfehlungen: [{
                    titel: 'Unbekannte Variante', massnahme: 'streichen', varianten: ['NICHT-DA'], begruendung: 'Grund',
                    wirkung: { markt: 0, kosten: 0, komplexitaet: 0, nachhaltigkeit: 0 }, aufwand: 'gering', zeithorizont: 'kurzfristig'
                }],
                zielkonflikte: [], annahmen: [], datenluecken: []
            }) } }]
        }), { status: 200 })
    }, async (basis) => {
        const response = await fetch(basis + '/api/synthesize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: 'Prompt', variantenIds: ['K01'] })
        });
        assert.equal(response.status, 502);
        assert.match((await response.json()).fehler, /Antwortformat/);
    });
});

test('Synthese zeigt bei ungültigem OpenRouter-Body Content-Type und eine bereinigte Vorschau', async () => {
    await mitServer({
        env: { OPENROUTER_API_KEY: 'test-key', OPENROUTER_MODEL: 'provider/test-model' },
        fetchImpl: async () => new Response('<html>upstream unavailable sk-or-v1-secret</html>', {
            status: 200,
            headers: { 'Content-Type': 'text/html' }
        })
    }, async (basis) => {
        const response = await fetch(basis + '/api/synthesize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: 'Prompt', variantenIds: [] })
        });
        assert.equal(response.status, 502);
        const body = await response.json();
        assert.match(body.fehler, /Content-Type: text\/html/);
        assert.match(body.fehler, /\[API-Schlüssel entfernt\]/);
        assert.equal(body.fehler.includes('sk-or-v1-secret'), false);
    });
});

test('Synthese meldet einen Timeout während des Antwort-Bodys eindeutig', async () => {
    await mitServer({
        env: { OPENROUTER_API_KEY: 'test-key', OPENROUTER_MODEL: 'provider/test-model', OPENROUTER_TIMEOUT_MS: '15000' },
        fetchImpl: async () => ({
            ok: true,
            status: 200,
            headers: new Headers({ 'Content-Type': 'application/json' }),
            text: async () => { throw Object.assign(new Error('The operation was aborted due to timeout'), { name: 'TimeoutError' }); }
        })
    }, async (basis) => {
        const response = await fetch(basis + '/api/synthesize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: 'Prompt', variantenIds: [] })
        });
        assert.equal(response.status, 504);
        assert.match((await response.json()).fehler, /Zeitlimit von 15 Sekunden überschritten/);
    });
});

test('Synthese erklärt leeren Modelltext bei erreichtem Ausgabelimit', async () => {
    await mitServer({
        env: { OPENROUTER_API_KEY: 'test-key', OPENROUTER_MODEL: 'provider/test-model' },
        fetchImpl: async () => new Response(JSON.stringify({
            choices: [{ finish_reason: 'length', message: { role: 'assistant', content: null, reasoning: 'intern' } }],
            usage: { prompt_tokens: 100, completion_tokens: 8000 }
        }), { status: 200 })
    }, async (basis) => {
        const response = await fetch(basis + '/api/synthesize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: 'Prompt', variantenIds: [] })
        });
        assert.equal(response.status, 502);
        assert.match((await response.json()).fehler, /Ausgabelimit erreicht/);
    });
});

test('Synthese kann Textblöcke aus einer Content-Array-Antwort lesen', async () => {
    const modellAntwort = {
        zusammenfassung: 'Zusammenfassung', empfehlungen: [], zielkonflikte: [], annahmen: [], datenluecken: []
    };
    await mitServer({
        env: { OPENROUTER_API_KEY: 'test-key', OPENROUTER_MODEL: 'provider/test-model' },
        fetchImpl: async () => new Response(JSON.stringify({
            choices: [{ finish_reason: 'stop', message: { content: [{ type: 'text', text: JSON.stringify(modellAntwort) }] } }]
        }), { status: 200 })
    }, async (basis) => {
        const response = await fetch(basis + '/api/synthesize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: 'Prompt', variantenIds: [] })
        });
        assert.equal(response.status, 200);
        assert.equal((await response.json()).zusammenfassung, 'Zusammenfassung');
    });
});

test('Synthese extrahiert JSON aus Nemotron-typischem Erklärungstext und Codeblock', async () => {
    const modellAntwort = {
        zusammenfassung: 'Zusammenfassung mit geschweifter { Klammer',
        empfehlungen: [], zielkonflikte: [], annahmen: [], datenluecken: []
    };
    await mitServer({
        env: { OPENROUTER_API_KEY: 'test-key', OPENROUTER_MODEL: 'provider/test-model' },
        fetchImpl: async () => new Response(JSON.stringify({
            choices: [{ finish_reason: 'stop', message: { content: `Ergebnis:\n\`\`\`json\n${JSON.stringify(modellAntwort)}\n\`\`\`` } }]
        }), { status: 200 })
    }, async (basis) => {
        const response = await fetch(basis + '/api/synthesize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: 'Prompt', variantenIds: [] })
        });
        assert.equal(response.status, 200);
        assert.equal((await response.json()).zusammenfassung, modellAntwort.zusammenfassung);
    });
});

test('Synthese weist abgeschnittene JSON-Antworten als erreichtes Ausgabelimit aus', async () => {
    await mitServer({
        env: { OPENROUTER_API_KEY: 'test-key', OPENROUTER_MODEL: 'provider/test-model' },
        fetchImpl: async () => new Response(JSON.stringify({
            choices: [{ finish_reason: 'length', message: { content: '{"zusammenfassung":"unvollständig' } }]
        }), { status: 200 })
    }, async (basis) => {
        const response = await fetch(basis + '/api/synthesize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: 'Prompt', variantenIds: [] })
        });
        assert.equal(response.status, 502);
        assert.match((await response.json()).fehler, /JSON-Antwort abgeschnitten/);
    });
});
