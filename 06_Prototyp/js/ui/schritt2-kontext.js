var lifecycleChart = null;

function initLifecycleChart() {
    if (typeof Chart === 'undefined') return;

    var annotationPlugin = window['chartjs-plugin-annotation'];
    if (annotationPlugin) {
        Chart.register(annotationPlugin);
    }

    var labels = Array.from({length: 21}, function(_, i) { return i.toString(); });
    var dataUmsatz = [5, 8, 12, 16, 20, 26, 35, 46, 58, 68, 76, 82, 85, 86, 84, 80, 74, 66, 56, 46, 36];
    var dataGewinn = [-20, -18, -16, -14, -12, -9, -4, 1, 8, 15, 22, 27, 30, 29, 26, 21, 15, 8, 1, -5, -10];
    
    var dataVerbesserung = Array(21).fill(null);
    dataVerbesserung[15] = dataUmsatz[15];
    dataVerbesserung[16] = 84;
    dataVerbesserung[17] = 88;
    dataVerbesserung[18] = 92;
    dataVerbesserung[19] = 96;
    dataVerbesserung[20] = 100;

    var xAxisAlignmentPlugin = {
        id: 'xAxisAlignment',
        afterLayout: function(chart) {
            syncXAxisButtonsAlignment(chart);
        }
    };

    if (window.lifecycleChartInstance) {
        window.lifecycleChartInstance.destroy();
    }

    var canvasEl = document.getElementById('lifecycleChart');
    if (!canvasEl) return;
    var ctx = canvasEl.getContext('2d');
    lifecycleChart = new Chart(ctx, {
        type: 'line',
        plugins: [xAxisAlignmentPlugin],
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Umsatz',
                    data: dataUmsatz,
                    borderColor: '#0284C7',
                    backgroundColor: 'rgba(2, 132, 199, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHitRadius: 10,
                    fill: false
                },
                {
                    label: 'Anstieg durch Produktverbesserung',
                    data: dataVerbesserung,
                    borderColor: '#64748B',
                    borderWidth: 3,
                    borderDash: [5, 5],
                    tension: 0.4,
                    pointRadius: 0,
                    fill: false
                },
                {
                    label: 'Gewinn',
                    data: dataGewinn,
                    borderColor: '#0D9488',
                    borderWidth: 3,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHitRadius: 10,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            scales: {
                x: {
                    display: false,
                    grid: { display: false }
                },
                y: {
                    grid: {
                        color: function(context) { return context.tick.value === 0 ? '#072140' : 'rgba(7, 33, 64, 0.06)'; },
                        lineWidth: function(context) { return context.tick.value === 0 ? 2 : 1; }
                    },
                    ticks: {
                        callback: function(value) {
                            if(value === 0) return '0';
                            if(value === -20) return 'Entw.-Kosten';
                            return '';
                        },
                        font: { family: "'Inter', sans-serif", size: 10, weight: '600' },
                        color: '#475569'
                    },
                    title: {
                        display: true,
                        text: 'Absatzmenge / Betrag',
                        color: '#072140',
                        font: { family: "'Inter', sans-serif", size: 11, weight: 'bold' }
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: '#072140',
                        font: { family: "'Inter', sans-serif", size: 11, weight: '600' },
                        usePointStyle: true,
                        boxWidth: 7,
                        padding: 10
                    }
                },
                tooltip: { enabled: false },
                annotation: {
                    annotations: {
                        activePhaseBox: {
                            type: 'box',
                            xMin: 0,
                            xMax: 5,
                            backgroundColor: 'rgba(2, 132, 199, 0.12)',
                            borderWidth: 0,
                            drawTime: 'beforeDatasetsDraw'
                        },
                        line1: { type: 'line', xMin: 5, xMax: 5, borderColor: '#CBD5E1', borderWidth: 1, borderDash: [4, 4] },
                        line2: { type: 'line', xMin: 10, xMax: 10, borderColor: '#CBD5E1', borderWidth: 1, borderDash: [4, 4] },
                        line3: { type: 'line', xMin: 15, xMax: 15, borderColor: '#CBD5E1', borderWidth: 1, borderDash: [4, 4] },
                        breakEvenPoint: {
                            type: 'point',
                            xValue: 7,
                            yValue: 1,
                            backgroundColor: '#072140',
                            radius: 4,
                            label: {
                                content: 'Break-Even',
                                display: true,
                                position: 'bottom',
                                borderRadius: 0,
                                padding: 3,
                                font: { family: "'Inter', sans-serif", size: 10, weight: 'bold' },
                                color: '#072140',
                                backgroundColor: 'rgba(244, 248, 251, 0.92)'
                            }
                        },
                        gewinnMaxPoint: {
                            type: 'point',
                            xValue: 12,
                            yValue: 30,
                            backgroundColor: '#0D9488',
                            radius: 4,
                            label: {
                                content: 'Gewinnmaximum',
                                display: true,
                                position: 'top',
                                borderRadius: 0,
                                padding: 3,
                                font: { family: "'Inter', sans-serif", size: 10, weight: 'bold' },
                                color: '#0F766E',
                                yAdjust: -5,
                                backgroundColor: 'rgba(244, 248, 251, 0.92)'
                            }
                        },
                        umsatzMaxPoint: {
                            type: 'point',
                            xValue: 13,
                            yValue: 86,
                            backgroundColor: '#0284C7',
                            radius: 4,
                            label: {
                                content: 'Umsatzmaximum',
                                display: true,
                                position: 'top',
                                borderRadius: 0,
                                padding: 3,
                                font: { family: "'Inter', sans-serif", size: 10, weight: 'bold' },
                                color: '#0369A1',
                                yAdjust: -5,
                                backgroundColor: 'rgba(244, 248, 251, 0.92)'
                            }
                        }
                    }
                }
            }
        }
    });
    window.lifecycleChartInstance = lifecycleChart;
}

function syncXAxisButtonsAlignment(chart) {
    var container = document.getElementById('xaxis-buttons-container');
    if (!container || !chart || !chart.chartArea) return;
    var leftPad = Math.max(0, chart.chartArea.left);
    var rightPad = Math.max(0, chart.width - chart.chartArea.right);
    container.style.paddingLeft = leftPad + 'px';
    container.style.paddingRight = rightPad + 'px';
}

function selectPhase(phaseIndex) {
    Varianz.setze('kontext', 'lebenszyklusphase', phaseIndex);
    document.querySelectorAll('.xaxis-phase-btn').forEach(function(btn, idx) {
        if (idx === phaseIndex) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    var phaseRanges = [
        { min: 0, max: 5 },
        { min: 5, max: 10 },
        { min: 10, max: 15 },
        { min: 15, max: 20 }
    ];
    
    if (lifecycleChart && lifecycleChart.options.plugins.annotation) {
        lifecycleChart.options.plugins.annotation.annotations.activePhaseBox.xMin = phaseRanges[phaseIndex].min;
        lifecycleChart.options.plugins.annotation.annotations.activePhaseBox.xMax = phaseRanges[phaseIndex].max;
        lifecycleChart.update();
    }
}

var selectedIndex = 1;

function selectStrategy(index) {
    var rows = document.querySelectorAll('.strategy-row');
    
    if (selectedIndex === index) {
        selectedIndex = -1;
        Varianz.setze('kontext', 'auftragsabwicklung', -1);
        rows.forEach(function(row) {
            row.classList.remove('opacity-35', 'bg-[#E0F2FE]', 'z-10', 'border-[#0284C7]');
            row.classList.add('border-b-slate-200');
            
            var typeBtn = row.querySelector('.strategy-type-btn');
            if (typeBtn) typeBtn.classList.remove('active');

            var oppBg = row.querySelector('.opp-bg');
            if (oppBg) {
                oppBg.classList.remove('bg-[#072140]', 'border-[#072140]');
                oppBg.classList.add('bg-white', 'border-slate-300');
                var label = oppBg.querySelector('span');
                if (label) label.classList.replace('text-white', 'text-[#072140]');
            }
        });
        return;
    }
    
    selectedIndex = index;
    Varianz.setze('kontext', 'auftragsabwicklung', index);
    rows.forEach(function(row, i) {
        var oppBg = row.querySelector('.opp-bg');
        var typeBtn = row.querySelector('.strategy-type-btn');
        
        if (i === index) {
            row.classList.remove('opacity-35', 'border-b-slate-200');
            row.classList.add('bg-[#E0F2FE]', 'z-10', 'border-[#0284C7]');
            
            if (typeBtn) typeBtn.classList.add('active');

            if (oppBg) {
                oppBg.classList.remove('bg-white', 'border-slate-300');
                oppBg.classList.add('bg-[#072140]', 'border-[#072140]');
                var label = oppBg.querySelector('span');
                if (label) label.classList.replace('text-[#072140]', 'text-white');
            }
        } else {
            row.classList.remove('bg-[#E0F2FE]', 'z-10', 'border-[#0284C7]');
            row.classList.add('opacity-35', 'border-b-slate-200');
            
            if (typeBtn) typeBtn.classList.remove('active');

            if (oppBg) {
                oppBg.classList.remove('bg-[#072140]', 'border-[#072140]');
                oppBg.classList.add('bg-white', 'border-slate-300');
                var label = oppBg.querySelector('span');
                if (label) label.classList.replace('text-white', 'text-[#072140]');
            }
        }
    });
}

function initKontextEingaben() {
    var felder = {
        'unternehmenstyp-select': 'unternehmenstyp',
        'marktpositionierung-select': 'marktpositionierung',
        'branche-select': 'branche',
        'produktgruppe-input': 'produktgruppe'
    };
    Object.keys(felder).forEach(function(id) {
        var el = document.getElementById(id);
        if (!el) return;
        var uebernehmen = function() { Varianz.setze('kontext', felder[id], el.value); };
        el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', uebernehmen);
        uebernehmen();
    });

    Varianz.PFLICHTFELDER.forEach(function(p) {
        var label = document.querySelector('label[for="' + p.elementId + '"]');
        if (label) label.appendChild(element('span', 'text-red-700 ml-1', '*'));
    });
}