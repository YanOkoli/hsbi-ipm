var currentSectionStep = 1;

function updateSelectStyle(selectEl) {
    if (!selectEl) return;
    if (selectEl.value === '') {
        selectEl.classList.add('text-slate-400', 'font-normal');
        selectEl.classList.remove('text-black', 'font-bold');
    } else {
        selectEl.classList.remove('text-slate-400', 'font-normal');
        selectEl.classList.add('text-black', 'font-bold');
    }
}

function goToSection(stepNumber) {
    if (stepNumber < 1 || stepNumber > 5) return;
    var isDataConsistent = Varianz.state.daten.konsistent;
    if (stepNumber > 1 && !isDataConsistent) return;

    currentSectionStep = stepNumber;

    if (stepNumber === 5) {
        var pgTarget = document.getElementById('synthese-produktgruppe-name');
        if (pgTarget) {
            var val = Varianz.state.kontext.produktgruppe.trim();
            pgTarget.textContent = val !== '' ? val : 'Ihre Produktgruppe';
        }
        zeigeEingabenZusammenfassung();
    }

    for (var i = 1; i <= 5; i++) {
        var sec = document.getElementById('section-step-' + i);
        var tab = document.getElementById('step-tab-' + i);

        if (sec) {
            if (i === stepNumber) {
                sec.classList.remove('hidden');
            } else {
                sec.classList.add('hidden');
            }
        }

        if (tab) {
            tab.classList.remove('active-step', 'disabled-step');
            if (i === stepNumber) {
                tab.classList.add('active-step');
            } else if (!isDataConsistent && i > 1) {
                tab.classList.add('disabled-step');
            }
        }
    }

    if (stepNumber === 2 && window.lifecycleChartInstance) {
        setTimeout(function() {
            window.lifecycleChartInstance.resize();
            syncXAxisButtonsAlignment(window.lifecycleChartInstance);
        }, 40);
    }

    var topAnchor = document.getElementById('wizard-top');
    if (topAnchor) {
        topAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function updateHeaderStripeOnScroll() {
    var heroSection = document.getElementById('hero-section');
    var headerEl = document.getElementById('main-header');
    var stripeEl = document.getElementById('header-scroll-stripe');
    if (!heroSection || !headerEl || !stripeEl) return;

    var heroBottom = heroSection.getBoundingClientRect().bottom;
    var headerHeight = headerEl.offsetHeight;

    if (heroBottom <= headerHeight) {
        stripeEl.classList.remove('opacity-0');
        stripeEl.classList.add('opacity-100');
    } else {
        stripeEl.classList.remove('opacity-100');
        stripeEl.classList.add('opacity-0');
    }
}

window.addEventListener('scroll', updateHeaderStripeOnScroll, { passive: true });
window.addEventListener('resize', updateHeaderStripeOnScroll);
