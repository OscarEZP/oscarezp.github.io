// =============================================================================
// Google Analytics 4 (GA4) Tracker — Language, CV Downloads, Stations & Clicks
// Configure your GA4 Measurement ID (G-XXXXXXXXXX) in data/profile.js
// =============================================================================

export class GameAnalytics {
  constructor(measurementId = '') {
    this.id = (measurementId || '').trim();
    this.ready = false;

    if (this.id && /^G-[A-Z0-9]+$/i.test(this.id)) {
      this.init(this.id);
    }
  }

  init(measurementId) {
    // If index.html already initialized gtag.js, reuse it without firing a duplicate page_view
    if (typeof window.gtag === 'function' && document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${measurementId}"]`)) {
      this.ready = true;
      return;
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() {
      window.dataLayer.push(arguments);
    };

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);

    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      send_page_view: true,
      anonymize_ip: true,
    });
    this.ready = true;
  }

  send(eventName, params = {}) {
    if (!this.ready || typeof window.gtag !== 'function') return;
    window.gtag('event', eventName, params);
  }

  setLanguage(lang) {
    if (!this.ready || typeof window.gtag !== 'function') return;
    window.gtag('set', 'user_properties', { preferred_language: lang });
  }

  trackStart(lang) {
    this.setLanguage(lang);
    this.send('select_language_start', { language: lang });
  }

  trackLanguageSwitch(fromLang, toLang) {
    this.setLanguage(toLang);
    this.send('switch_language', { from_language: fromLang, to_language: toLang });
  }

  trackStationView(stationId, lang) {
    this.send('view_station', { station_id: stationId, language: lang });
  }

  trackCvDownload(lang, source = 'hud') {
    this.send('download_cv', {
      language: lang,
      source,
      file_name: 'Oscar_Zambrano_CV.pdf',
    });
  }

  trackCvOpenTab(lang) {
    this.send('open_cv_tab', { language: lang, file_name: 'Oscar_Zambrano_CV.pdf' });
  }

  trackProductClick(productName, url, lang) {
    this.send('click_product', {
      product_name: productName,
      link_url: url,
      language: lang,
    });
  }

  trackOutboundClick(label, url, lang) {
    this.send('click_outbound', {
      link_label: label,
      link_url: url,
      language: lang,
    });
  }

  trackInteraction(target, detail, lang) {
    this.send('interact_3d', {
      target,
      detail,
      language: lang,
    });
  }
}
