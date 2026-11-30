window.addEventListener('DOMContentLoaded', function() {
    initLifecycleChart();
    selectedIndex = -1;
    selectStrategy(1);
    applyPreset('ausgewogen');
    initKontextEingaben();
    initStrategieRegler();
    updateHeaderStripeOnScroll();
    document.querySelectorAll('select').forEach(function(sel) {
        updateSelectStyle(sel);
    });
});
