var triangleState = {
    quality: 66,
    cost: 65,
    time: 64
};

var ORIGIN = { x: 350, y: 285 };
var MAX_RADIUS = 190;
var ANGLES = {
    quality: -Math.PI / 2,
    cost: (5 * Math.PI) / 6,
    time: Math.PI / 6
};

function getAxisCoords(axis, percent) {
    var r = (percent / 100) * MAX_RADIUS;
    var angle = ANGLES[axis];
    return {
        x: +(ORIGIN.x + r * Math.cos(angle)).toFixed(1),
        y: +(ORIGIN.y + r * Math.sin(angle)).toFixed(1)
    };
}

function applyPreset(presetName) {
    if (presetName === 'schnellschuss') {
        triangleState.quality = 25;
        triangleState.cost = 82;
        triangleState.time = 88;
    } else if (presetName === 'overengineering') {
        triangleState.quality = 95;
        triangleState.cost = 50;
        triangleState.time = 50;
    } else if (presetName === 'express') {
        triangleState.quality = 85;
        triangleState.time = 85;
        triangleState.cost = 25;
    } else if (presetName === 'gutguenstig') {
        triangleState.quality = 85;
        triangleState.cost = 85;
        triangleState.time = 25;
    } else if (presetName === 'ausgewogen') {
        triangleState.quality = 66;
        triangleState.cost = 65;
        triangleState.time = 64;
    }

    clearPresetHighlight();
    var btn = document.getElementById('btn-preset-' + presetName);
    if (btn) {
        btn.classList.add('active-preset');
    }

    Varianz.setze('projektmanagement', 'preset', presetName);
    Varianz.setze('projektmanagement', 'qualitaet', triangleState.quality);
    Varianz.setze('projektmanagement', 'kosten', triangleState.cost);
    Varianz.setze('projektmanagement', 'zeit', triangleState.time);

    updateTriangleUI();
}

function clearPresetHighlight() {
    document.querySelectorAll('.preset-btn').forEach(function(btn) {
        btn.classList.remove('active-preset');
    });
}

function updateTriangleUI() {
    var qCoords = getAxisCoords('quality', triangleState.quality);
    var cCoords = getAxisCoords('cost', triangleState.cost);
    var tCoords = getAxisCoords('time', triangleState.time);

    var poly = document.getElementById('activePolygon');
    if (poly) {
        poly.setAttribute('points', qCoords.x + ',' + qCoords.y + ' ' + cCoords.x + ',' + cCoords.y + ' ' + tCoords.x + ',' + tCoords.y);
    }

    updateVertex('Quality', qCoords);
    updateVertex('Cost', cCoords);
    updateVertex('Time', tCoords);
}

function updateVertex(name, coords) {
    var circle = document.getElementById('point' + name);
    if (!circle) return;

    circle.setAttribute('cx', coords.x);
    circle.setAttribute('cy', coords.y);
}
