// =============================================================================
// Story panel: intro, chapter (problem → play → result) and finale
// =============================================================================

import { CHAPTERS, STORY_UI } from '../data/story.js';
import { PROFILE } from '../data/profile.js';
import { RECRUITER } from '../data/recruiter.js';

const $ = (id) => document.getElementById(id);

export class StoryUI {
  constructor({ analytics, onStart, onStudio, onChapter, onAct, onHold, onContact, onCompany, onRecruiter, isHoldGame }) {
    Object.assign(this, { analytics, onStart, onStudio, onChapter, onAct, onHold, onContact, onCompany, onRecruiter, isHoldGame });
    this.el = $('story');
    this.rail = $('rail');
    this.lang = 'es';
    this.view = null; // { name, i }
    this.solved = new Set();
    this.company = '';
    window.addEventListener('pointerup', () => this.onHold(false));
    window.addEventListener('pointercancel', () => this.onHold(false));
    window.addEventListener('blur', () => this.onHold(false));
  }

  get t() { return STORY_UI[this.lang]; }

  get tech() { return new Set([...this.solved].flatMap((i) => CHAPTERS[i].tech)); }

  setLang(lang) {
    this.lang = lang;
    if (this.view) this[this.view.name](this.view.i);
  }

  show(name, i, color, html) {
    this.view = { name, i };
    this.el.style.setProperty('--ch', color);
    this.el.innerHTML = html;
    this.el.scrollTop = 0;
    this.el.classList.remove('hidden');
    this.drawRail();
  }

  hide() {
    this.view = null;
    this.el.classList.add('hidden');
    this.rail.classList.add('hidden');
  }

  drawRail() {
    const on = this.view && (this.view.name === 'chapter' || this.view.name === 'result');
    this.rail.classList.toggle('hidden', !on);
    if (!on) return;
    this.rail.innerHTML = CHAPTERS.map((c, i) => {
      const cls = i === this.view.i ? 'now' : this.solved.has(i) ? 'done' : '';
      return `<button type="button" class="${cls}" style="--c:${c.color}" aria-label="${this.t.chapter} ${i + 1}, ${c.year}, ${c.company}"${i === this.view.i ? ' aria-current="step"' : ''}>${c.year}</button>`;
    }).join('');
    [...this.rail.children].forEach((b, i) => b.addEventListener('click', () => this.onChapter(i, 'rail')));
  }

  intro() {
    const { t } = this;
    this.show('intro', 0, '#ffd66b', `
      <h1>${t.introTitle}</h1>
      <p>${t.introText}</p>
      <button type="button" class="go" id="st-start">${t.introStart}</button>
      <button type="button" id="st-recruiter">${RECRUITER.ui[this.lang].open}</button>
      <button type="button" class="quiet" id="st-studio">${t.introSkip}</button>
      <p class="meta">${t.introMeta}</p>`);
    $('st-start').addEventListener('click', this.onStart);
    $('st-recruiter').addEventListener('click', () => this.onRecruiter(undefined, 'intro'));
    $('st-studio').addEventListener('click', () => {
      this.analytics?.trackStoryExit('intro', this.solved.size, this.lang);
      this.onStudio();
    });
  }

  head(i) {
    const c = CHAPTERS[i];
    return `<div class="head"><div class="year">${c.year}</div>
      <div class="where"><b>${c.company}</b>${c.role[this.lang]}, ${c.place}</div></div>`;
  }

  chapter(i) {
    const { t, lang } = this;
    const c = CHAPTERS[i];
    this.show('chapter', i, c.color, `
      ${this.head(i)}
      <h2>${c.title[lang]}</h2>
      <p>${c.problem[lang]}</p>
      <div class="mission">
        <p>${c.mission[lang]}</p>
        <div class="meter"><i id="st-meter"></i></div>
        <div class="status" id="st-status" role="status"></div>
        <button type="button" class="act" id="st-act">${c.action[lang]}</button>
      </div>
      <div class="row">
        <button type="button" class="quiet" id="st-skip">${t.skip}</button>
        <button type="button" class="quiet" id="st-exit">${t.exit}</button>
      </div>`);
    const act = $('st-act');
    if (this.isHoldGame(i)) {
      act.addEventListener('pointerdown', () => this.onHold(true));
      act.addEventListener('contextmenu', (e) => e.preventDefault());
      act.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) this.onHold(true); }
      });
      act.addEventListener('keyup', () => this.onHold(false));
      // Screen readers send a plain click with no pointer or key events
      act.addEventListener('click', (e) => { if (e.detail === 0) this.onAct(); });
    } else act.addEventListener('click', this.onAct);
    $('st-skip').addEventListener('click', () => {
      this.analytics?.trackChapterSkip(CHAPTERS[i], i, this.lang);
      this.next(i);
    });
    $('st-exit').addEventListener('click', () => {
      this.analytics?.trackStoryExit(`chapter_${CHAPTERS[i].id}`, this.solved.size, this.lang);
      this.onStudio();
    });
  }

  progress(n, total, text, warn) {
    const m = $('st-meter');
    if (!m) return;
    m.style.transform = `scaleX(${Math.min(1, n / total)})`;
    this.status(text ?? `${n} / ${total}`, warn);
  }

  status(text, warn) {
    const s = $('st-status');
    if (!s || s.textContent === text) return;
    // Fast counters would flood a screen reader
    s.setAttribute('aria-live', /\d{3}|%/.test(text) ? 'off' : 'polite');
    s.textContent = text;
    s.classList.toggle('warn', Boolean(warn));
  }

  note(key) {
    const c = CHAPTERS[this.view?.i];
    if (c) this.status(key === 'wrong' ? c.wrong[this.lang] : this.t[key], true);
  }

  held(on) { $('st-act')?.classList.toggle('held', on); }

  result(i) {
    const { t, lang } = this;
    const c = CHAPTERS[i];
    const last = i === CHAPTERS.length - 1;
    this.show('result', i, c.color, `
      ${this.head(i)}
      <h2>${c.result[lang]}</h2>
      <ul class="facts">${c.facts[lang].map((f) => `<li>${f}</li>`).join('')}</ul>
      <p class="meta">${t.unlocked}</p>
      <ul class="tech">${c.tech.map((x) => `<li>${x}</li>`).join('')}</ul>
      <div class="row result-row">
        <button type="button" class="go" id="st-next">${last ? t.finish : `${t.next} ${CHAPTERS[i + 1].year}`}</button>
        <button type="button" class="quiet" id="st-replay">${t.replay}</button>
      </div>`);
    $('st-next').addEventListener('click', () => this.next(i));
    $('st-replay').addEventListener('click', () => {
      this.analytics?.trackChapterReplay(CHAPTERS[i], i, this.lang);
      this.onChapter(i, 'replay');
    });
    $('st-next').focus({ preventScroll: true });
  }

  next(i) {
    if (i + 1 < CHAPTERS.length) this.onChapter(i + 1);
    else this.onStudio('finale');
  }

  finale() {
    const { t } = this;
    this.show('finale', 0, '#ffd66b', `
      <h1>${t.finaleTitle}</h1>
      <p>${t.finaleText}</p>
      <label for="st-company">${t.finaleLabel}<input id="st-company" maxlength="60" autocomplete="organization" placeholder="${t.finalePlaceholder}" /></label>
      <a class="go" id="st-mail">${t.finaleCta}</a>
      <div class="row">
        <button type="button" class="quiet" id="st-cv">${t.finaleCv}</button>
        <button type="button" class="quiet" id="st-stay">${t.finaleStay}</button>
      </div>`);
    const input = $('st-company');
    const mail = $('st-mail');
    const sync = () => {
      this.company = input.value.trim();
      this.onCompany(this.company);
      mail.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(t.mailSubject(this.company))}&body=${encodeURIComponent(t.mailBody(this.company))}`;
    };
    input.value = this.company;
    input.addEventListener('input', sync);
    sync();
    mail.addEventListener('click', () => this.onContact());
    $('st-cv').addEventListener('click', () => this.onRecruiter('cv', 'finale'));
    $('st-stay').addEventListener('click', () => {
      this.analytics?.trackStoryExit('finale', this.solved.size, this.lang);
      this.onStudio();
    });
  }
}
