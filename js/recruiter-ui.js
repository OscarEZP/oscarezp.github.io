// =============================================================================
// Recruiter view: screening facts, problems → proof, vacancy check and CV
// Opens over any mode. Direct links: #recruiter and #cv
// =============================================================================

import { RECRUITER } from '../data/recruiter.js';
import { PROFILE } from '../data/profile.js';
import { CHAPTERS } from '../data/story.js';

export function checkVacancy(text) {
  return {
    yes: RECRUITER.skills.filter(([, re]) => re.test(text)),
    no: RECRUITER.missing.filter(([, re]) => re.test(text)),
  };
}

export class RecruiterUI {
  constructor({ analytics, onChapter, onToggle, onLang }) {
    Object.assign(this, { analytics, onChapter, onToggle, onLang });
    this.el = document.getElementById('recruiter');
    this.lang = 'es';
    this.vacancy = '';
    this.checked = false;
    this.el.addEventListener('close', () => {
      if (/^#(recruiter|cv)$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
      this.onToggle(false);
    });
    // Keep the studio's shortcuts from reacting to keys typed here
    this.el.addEventListener('keydown', (e) => e.stopPropagation());
  }

  get t() { return RECRUITER.ui[this.lang]; }
  get isOpen() { return this.el.open; }
  $(id) { return this.el.querySelector(`#${id}`); }

  open(section, source = 'button') {
    if (!this.el.open) {
      this.render();
      this.el.showModal();
      this.onToggle(true);
      this.analytics.trackRecruiterOpen(section || 'top', this.lang, source);
    }
    history.replaceState(null, '', section === 'cv' ? '#cv' : '#recruiter');
    this.el.scrollTop = 0;
    if (section === 'cv') this.$('rc-cv').scrollIntoView();
    else this.$('rc-name').focus({ preventScroll: true });
  }

  setLang(lang) {
    this.lang = lang;
    if (!this.el.open) return;
    const y = this.el.scrollTop;
    this.render();
    this.el.scrollTop = y;
    this.$('rc-lang').focus({ preventScroll: true });
  }

  summary() {
    const { t, lang } = this;
    return [
      `${PROFILE.name}. ${t.role}`,
      ...RECRUITER.facts.map((f) => `${f.q[lang]}: ${f.a[lang]}`),
      '',
      `${t.proofs}:`,
      ...RECRUITER.problems.map((p) => `- ${p.need[lang]}. ${p.proof[lang]}`),
      '',
      `Email: ${PROFILE.email}`,
      `LinkedIn: ${PROFILE.linkedin}`,
      `CV: ${PROFILE.website}#cv`,
    ].join('\n');
  }

  render() {
    const { t, lang } = this;
    const mail = `mailto:${PROFILE.email}?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(t.body)}`;
    this.el.setAttribute('aria-labelledby', 'rc-name');
    this.el.innerHTML = `
      <aside class="rc-side">
        <div class="rc-id">
          <img src="${PROFILE.photoPath}" alt="" width="84" height="84" />
          <div><h1 id="rc-name" tabindex="-1">${PROFILE.name}</h1><p>${t.role}</p></div>
          <button type="button" class="rc-x" id="rc-x" aria-label="${t.close}">✕</button>
        </div>
        <dl>${RECRUITER.facts.map((f) => `<div><dt>${f.q[lang]}</dt><dd>${f.a[lang]}</dd></div>`).join('')}</dl>
        <div class="rc-actions">
          <a class="main" id="rc-mail" href="${mail}">${t.mail}</a>
          <a id="rc-dl" href="${PROFILE.cvPdfPath}" download="${PROFILE.cvFileName}">${t.cv}</a>
          <button type="button" id="rc-copy">${t.copy}</button>
        </div>
        <p class="rc-links"><a href="mailto:${PROFILE.email}">${PROFILE.email}</a><a href="${PROFILE.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="${PROFILE.github}" target="_blank" rel="noopener noreferrer">GitHub</a></p>
      </aside>
      <div class="rc-main">
        <nav class="rc-nav">
          ${['rc-help', 'rc-fit', 'rc-cv'].map((id, i) => `<button type="button" data-to="${id}">${t.nav[i]}</button>`).join('')}
          <button type="button" class="rc-lang" id="rc-lang">${lang === 'es' ? 'English' : 'Español'}</button>
          <button type="button" class="rc-close" id="rc-close">${t.close}</button>
        </nav>
        <section id="rc-help">
          <h2>${t.title}</h2>
          <p class="lead">${t.lead}</p>
          <ul class="rc-problems">${RECRUITER.problems.map((p) => {
            const c = CHAPTERS[p.chapter];
            return `<li style="--c:${c.color}">
              <h3>${p.need[lang]}</h3>
              <p>${p.help[lang]}</p>
              <div class="proof"><p>${p.proof[lang]}</p>
              <button type="button" data-chapter="${p.chapter}" aria-label="${t.see}: ${c.company}, ${c.year}">${t.see}</button></div>
            </li>`;
          }).join('')}</ul>
        </section>
        <section id="rc-fit" class="rc-fit">
          <h2>${t.fitTitle}</h2>
          <p class="lead">${t.fitLead}</p>
          <label for="rc-text">${t.fitLabel}</label>
          <textarea id="rc-text" rows="6" spellcheck="false"></textarea>
          <div class="rc-row"><button type="button" class="main" id="rc-check">${t.fitButton}</button><button type="button" id="rc-example">${t.fitExample}</button></div>
          <div id="rc-result" role="status"></div>
        </section>
        <section id="rc-cv">
          <div class="rc-cvhead"><div><h2>${t.cvTitle}</h2><p class="lead">${t.cvLead}</p></div>
          <div class="rc-row"><a class="main" id="rc-dl2" href="${PROFILE.cvPdfPath}" download="${PROFILE.cvFileName}">${t.cv}</a><a id="rc-tab" href="${PROFILE.cvPdfPath}" target="_blank" rel="noopener noreferrer">${t.tab}</a></div></div>
          ${RECRUITER.pages.map((src, i) => `<img class="rc-page" src="${src}" width="1500" height="2121" loading="lazy" alt="${t.cvTitle}, ${t.page} ${i + 1}" />`).join('')}
        </section>
      </div>`;

    const on = (id, fn) => this.$(id).addEventListener('click', fn);
    on('rc-lang', this.onLang);
    on('rc-close', () => this.el.close());
    on('rc-x', () => this.el.close());
    on('rc-mail', () => this.analytics.trackOutboundClick('interview_email', 'mailto', lang));
    on('rc-dl', () => this.analytics.trackCvDownload(lang, 'recruiter'));
    on('rc-dl2', () => this.analytics.trackCvDownload(lang, 'recruiter_cv'));
    on('rc-tab', () => this.analytics.trackCvOpenTab(lang, 'recruiter_cv'));
    on('rc-copy', async () => {
      this.analytics.trackRecruiterCopy(lang);
      try {
        await navigator.clipboard.writeText(this.summary());
        this.$('rc-copy').textContent = t.copied;
        setTimeout(() => { const b = this.$('rc-copy'); if (b) b.textContent = this.t.copy; }, 2200);
      } catch (_) {
        window.prompt(t.copy, this.summary()); // Clipboard blocked: let the visitor copy by hand
      }
    });
    this.el.querySelectorAll('.rc-links a').forEach((a) => a.addEventListener('click', () => {
      const label = a.href.startsWith('mailto:') ? 'recruiter_email' : `recruiter_${a.textContent.trim().toLowerCase()}`;
      this.analytics.trackOutboundClick(label, a.href, lang);
    }));
    this.el.querySelectorAll('[data-to]').forEach((b) => b.addEventListener('click', () => {
      this.analytics.trackRecruiterNav(b.dataset.to, lang);
      this.$(b.dataset.to).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
    this.el.querySelectorAll('[data-chapter]').forEach((b) => b.addEventListener('click', () => {
      const idx = Number(b.dataset.chapter);
      this.analytics.trackRecruiterChapterJump(CHAPTERS[idx], idx, lang);
      this.el.close();
      this.onChapter(idx, 'recruiter');
    }));
    const text = this.$('rc-text');
    text.value = this.vacancy;
    text.addEventListener('input', () => { this.vacancy = text.value; });
    on('rc-check', () => {
      this.checked = true;
      const res = this.showFit();
      this.analytics.trackVacancyCheck('custom', res.yes.length, res.no.length, lang);
    });
    on('rc-example', () => {
      this.vacancy = text.value = t.example;
      this.checked = true;
      const res = this.showFit();
      this.analytics.trackVacancyCheck('example', res.yes.length, res.no.length, lang);
    });
    if (this.checked) this.showFit();
  }

  showFit() {
    const { t, lang } = this;
    const { yes, no } = checkVacancy(this.vacancy);
    const total = yes.length + no.length;
    // Only our own dictionary is rendered, never the pasted text
    this.$('rc-result').innerHTML = !total ? `<p>${t.none}</p>` : `
      <p class="count">${t.count(yes.length, total)}</p>
      ${yes.length ? `<h3>${t.yes}</h3><ul class="hits">${yes.map(([n, , w]) => `<li><b>${n}</b> ${(w && w[lang]) || w || t.listed}</li>`).join('')}</ul>` : ''}
      ${no.length ? `<h3>${t.no}</h3><ul class="hits no">${no.map(([n]) => `<li><b>${n}</b></li>`).join('')}</ul>` : ''}
      <p class="note">${t.fitNote}</p>`;
    return { yes, no };
  }
}
