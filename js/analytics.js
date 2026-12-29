// =============================================================================
// Google Analytics 4 (GA4) Tracker — Story, Recruiter, Studio, CV & Language
// Privacy-first: never sends user-typed company names or pasted job postings.
// Localhost previews are automatically excluded.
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
    if (/^(localhost|127\.|\[::1\])/.test(window.location.hostname)) return; // Local previews are not counted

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

  // Entry & Language
  trackEntry(lang, entryMode = 'intro', langSource = 'browser') {
    this.setLanguage(lang);
    this.send('portfolio_entry', {
      language: lang,
      entry_mode: entryMode,
      lang_source: langSource,
    });
  }

  trackStart(lang) {
    this.setLanguage(lang);
    this.send('select_language_start', { language: lang });
  }

  trackLanguageSwitch(fromLang, toLang, context = 'hud') {
    this.setLanguage(toLang);
    this.send('switch_language', {
      from_language: fromLang,
      to_language: toLang,
      context,
    });
  }

  // Story Mode Funnel (Chapters 1–7 + Finale)
  trackChapterView(chapter, index, lang, source = 'story') {
    this.send('chapter_view', {
      chapter_id: chapter.id,
      chapter_number: index + 1,
      year: String(chapter.year),
      company: chapter.company,
      source,
      language: lang,
    });
  }

  trackChapterComplete(chapter, index, solvedCount, lang) {
    this.send('chapter_complete', {
      chapter_id: chapter.id,
      chapter_number: index + 1,
      year: String(chapter.year),
      company: chapter.company,
      solved_count: solvedCount,
      language: lang,
    });
  }

  trackChapterSkip(chapter, index, lang) {
    this.send('chapter_skip', {
      chapter_id: chapter.id,
      chapter_number: index + 1,
      language: lang,
    });
  }

  trackChapterReplay(chapter, index, lang) {
    this.send('chapter_replay', {
      chapter_id: chapter.id,
      chapter_number: index + 1,
      language: lang,
    });
  }

  trackStoryExit(fromView, solvedCount, lang) {
    this.send('story_exit_to_studio', {
      from_view: fromView,
      solved_count: solvedCount,
      language: lang,
    });
  }

  trackFinaleView(solvedCount, lang) {
    this.send('story_finale_view', {
      solved_count: solvedCount,
      language: lang,
    });
  }

  // Recruiter View Funnel (#recruiter & #cv)
  trackRecruiterOpen(section, lang, source = 'button') {
    this.send('recruiter_view', {
      section: section || 'top',
      source,
      language: lang,
    });
  }

  trackRecruiterNav(section, lang) {
    this.send('recruiter_nav', { section, language: lang });
  }

  trackRecruiterCopy(lang) {
    this.send('recruiter_copy_summary', { language: lang });
  }

  trackVacancyCheck(kind, matchedCount, missingCount, lang) {
    // Only sends anonymous match counts — never the pasted vacancy text
    this.send('vacancy_check', {
      kind,
      matched_count: matchedCount,
      missing_count: missingCount,
      language: lang,
    });
  }

  trackRecruiterChapterJump(chapter, index, lang) {
    this.send('recruiter_chapter_jump', {
      chapter_id: chapter.id,
      chapter_number: index + 1,
      language: lang,
    });
  }

  // Studio Stations, CV Downloads, Products & Outbound Links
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

  trackCvOpenTab(lang, source = 'cv_modal') {
    this.send('open_cv_tab', {
      language: lang,
      source,
      file_name: 'Oscar_Zambrano_CV.pdf',
    });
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
