var STRATEGIE_REGLER = {
    'strat-slider-1': 'makeOrBuy',
    'strat-slider-2': 'radikalitaet',
    'strat-slider-4': 'nachhaltigkeit',
    'strat-slider-5': 'losgroessenflexibilitaet'
};

function initStrategieRegler() {
    Object.keys(STRATEGIE_REGLER).forEach(function(id) {
        var regler = document.getElementById(id);
        if (!regler) return;
        var uebernehmen = function() { Varianz.setze('strategien', STRATEGIE_REGLER[id], parseInt(regler.value, 10)); };
        regler.addEventListener('input', uebernehmen);
        uebernehmen();
    });
}
