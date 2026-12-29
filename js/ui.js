// =============================================================================
// Interactive RPG Game UI Controller (Bilingual ES/EN, Modals, Dialogue & HUD)
// =============================================================================

import { PROFILE, UI_STRINGS } from '../data/profile.js';

export const STATION_IDS = ['career', 'skills', 'github', 'cv', 'hobbies', 'contact'];

export class GameUI {
  constructor({ audio, analytics, onSelectStation, onResetCamera, onToggleFace, onToggleTheme, onClickOscar }) {
    this.audio = audio;
    this.analytics = analytics;
    this.onSelectStation = onSelectStation;
    this.onResetCamera = onResetCamera;
    this.onToggleFace = onToggleFace;
    this.onToggleTheme = onToggleTheme;
    this.onClickOscar = onClickOscar;

    this.lang = 'es';
    this.faceMode = 'avatar';
    this.isNight = false;
    this.activeStation = null;
    this.visited = new Set();
    this.xp = 0;
    this.typeTimer = null;

    // DOM elements
    this.elStart = document.getElementById('start-screen');
    this.elHud = document.getElementById('hud-top');
    this.elDock = document.getElementById('dialogue-dock');
    this.elHotspots = document.getElementById('hotspots-layer');
    this.elModal = document.getElementById('modal-overlay');
    this.elModalEyebrow = document.getElementById('modal-eyebrow');
    this.elModalTitle = document.getElementById('modal-title');
    this.elModalSubtitle = document.getElementById('modal-subtitle');
    this.elModalContent = document.getElementById('modal-content');
    this.elDialogueText = document.getElementById('dialogue-text');
    this.elDialogueAvatar = document.getElementById('dialogue-avatar');
    this.elHudAvatar = document.getElementById('hud-avatar-mini');
    this.elQuickNav = document.getElementById('quick-nav');
    this.elTooltip = document.getElementById('hover-tooltip');
    this.elToasts = document.getElementById('toast-container');

    this.hotspotPins = {};
    this.bindControls();
  }

  t() {
    return UI_STRINGS[this.lang];
  }

  bindControls() {
    document.getElementById('btn-start-es').addEventListener('click', () => this.startGame('es'));
    document.getElementById('btn-start-en').addEventListener('click', () => this.startGame('en'));

    document.getElementById('btn-lang-toggle').addEventListener('click', () => {
      this.audio.playClick();
      const prev = this.lang;
      const next = this.lang === 'es' ? 'en' : 'es';
      this.setLanguage(next);
      this.analytics?.trackLanguageSwitch(prev, next);
    });

    document.getElementById('btn-face-toggle').addEventListener('click', () => {
      this.audio.playClick();
      this.faceMode = this.faceMode === 'avatar' ? 'photo' : 'avatar';
      this.onToggleFace(this.faceMode);
      const src = this.faceMode === 'avatar' ? PROFILE.avatarPath : PROFILE.photoPath;
      this.elDialogueAvatar.src = src;
      this.elHudAvatar.src = src;
      this.updateHudLabels();
      this.analytics?.trackInteraction('face_mode', this.faceMode, this.lang);
    });

    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      this.audio.playClick();
      this.isNight = !this.isNight;
      this.onToggleTheme(this.isNight);
      this.updateHudLabels();
      this.analytics?.trackInteraction('theme', this.isNight ? 'night' : 'sunset', this.lang);
    });

    document.getElementById('btn-audio-toggle').addEventListener('click', () => {
      const on = this.audio.toggle();
      this.updateAudioButton(on);
    });

    document.getElementById('btn-hud-home').addEventListener('click', () => {
      this.audio.playClick();
      this.closeModal();
      this.onResetCamera();
    });

    document.getElementById('btn-hud-cv').addEventListener('click', () => {
      this.audio.playAchievement();
      this.addXp(150);
      this.analytics?.trackCvDownload(this.lang, 'hud');
      this.showToast(
        this.lang === 'es' ? '📄 ¡CV Descargado! (+150 XP)' : '📄 CV Downloaded! (+150 XP)'
      );
    });

    document.getElementById('btn-modal-close').addEventListener('click', () => {
      this.audio.playClose();
      this.closeModal();
      this.onResetCamera();
    });

    document.getElementById('dialogue-avatar-btn').addEventListener('click', () => {
      this.onClickOscar();
    });
  }

  startGame(lang) {
    this.lang = lang;
    this.analytics?.trackStart(lang);
    this.audio.playStartGame();
    this.elStart.classList.add('hidden');
    this.elHud.classList.remove('hidden');
    this.elDock.classList.remove('hidden');
    this.elHotspots.classList.remove('hidden');

    this.buildHotspotPins();
    this.renderQuickNav();
    this.updateHudLabels();
    this.say(this.t().dialogueWelcome);
    this.onResetCamera(true);
  }

  setLanguage(lang) {
    this.lang = lang;
    document.documentElement.lang = lang;
    this.updateHudLabels();
    this.buildHotspotPins();
    this.renderQuickNav();
    this.elDialogueText.textContent = this.t().dialogueWelcome;
    if (this.activeStation) {
      this.renderModalContent(this.activeStation);
    }
  }

  updateHudLabels() {
    const s = this.t();
    document.getElementById('hud-title').textContent = s.hudTitle;
    document.getElementById('hud-cv-label').textContent = s.downloadCv;
    document.getElementById('btn-lang-toggle').textContent = this.lang === 'es' ? '🌐 ES → EN' : '🌐 EN → ES';
    document.getElementById('btn-face-toggle').textContent = `🧑 ${this.faceMode === 'avatar' ? s.faceAvatar : s.facePhoto}`;
    document.getElementById('btn-theme-toggle').textContent = this.isNight ? `🌙 ${s.nightMode}` : `🌅 ${s.dayMode}`;
    document.getElementById('dialogue-speaker').textContent = s.dialogueSpeaker;
    document.getElementById('dialogue-role').textContent = s.dialogueRole;
    document.getElementById('dialogue-hint').textContent = s.actions.clickOscarHint;
    document.getElementById('modal-close-label').textContent = s.closeModal;
    this.updateProgress();
    this.updateAudioButton(this.audio.enabled);
  }

  updateAudioButton(on) {
    const s = this.t();
    document.getElementById('btn-audio-toggle').textContent = on ? `🔊 ${s.soundOn}` : `🔇 ${s.soundOff}`;
  }

  updateProgress() {
    const s = this.t();
    const count = this.visited.size;
    const total = STATION_IDS.length;
    document.getElementById('hud-progress-label').textContent = `${s.discovered}: ${count}/${total}`;
    document.getElementById('hud-xp').textContent = `${this.xp} XP`;
    document.getElementById('hud-progress-fill').style.width = `${Math.round((count / total) * 100)}%`;
  }

  addXp(points) {
    this.xp += points;
    this.updateProgress();
  }

  showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span style="font-size:20px">🏆</span>
      <div>
        <div class="toast-title">${this.t().actions.achievementUnlocked}</div>
        <div class="toast-body">${message}</div>
      </div>
    `;
    this.elToasts.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-16px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 320);
    }, 3400);
  }

  say(text) {
    if (this.typeTimer) clearInterval(this.typeTimer);
    this.elDialogueText.textContent = '';
    let idx = 0;
    this.typeTimer = setInterval(() => {
      idx += 2;
      this.elDialogueText.textContent = text.slice(0, idx);
      if (idx % 6 === 0) this.audio.playTypeBlip();
      if (idx >= text.length) {
        clearInterval(this.typeTimer);
        this.typeTimer = null;
      }
    }, 18);
  }

  buildHotspotPins() {
    this.elHotspots.innerHTML = '';
    this.hotspotPins = {};
    const stations = this.t().stations;

    STATION_IDS.forEach((id) => {
      const info = stations[id];
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = `hotspot-pin${this.visited.has(id) ? ' visited' : ''}`;
      pin.innerHTML = `
        <span class="hotspot-key">${info.key}</span>
        <span>${info.icon} ${info.short}</span>
        ${this.visited.has(id) ? '<span class="hotspot-check">✓</span>' : ''}
      `;
      pin.addEventListener('click', () => this.onSelectStation(id));
      this.elHotspots.appendChild(pin);
      this.hotspotPins[id] = pin;
    });
  }

  updateHotspotPositions(projectedMap) {
    const modalOpen = !this.elModal.classList.contains('hidden');
    Object.entries(this.hotspotPins).forEach(([id, pin]) => {
      const p = projectedMap[id];
      if (!p || !p.visible || modalOpen) {
        pin.style.opacity = '0';
        pin.style.pointerEvents = 'none';
      } else {
        pin.style.opacity = '1';
        pin.style.pointerEvents = 'auto';
        pin.style.left = `${p.x}px`;
        pin.style.top = `${p.y}px`;
      }
    });
  }

  renderQuickNav() {
    const s = this.t();
    this.elQuickNav.innerHTML = '';

    STATION_IDS.forEach((id) => {
      const info = s.stations[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nav-chip${this.activeStation === id ? ' active' : ''}${this.visited.has(id) ? ' visited' : ''}`;
      btn.innerHTML = `<span>${info.icon}</span><span>${info.short}</span>`;
      btn.addEventListener('click', () => this.onSelectStation(id));
      this.elQuickNav.appendChild(btn);
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'nav-chip';
    resetBtn.innerHTML = `<span>🏠</span><span>${s.overviewBtn}</span>`;
    resetBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.closeModal();
      this.onResetCamera();
    });
    this.elQuickNav.appendChild(resetBtn);
  }

  showTooltip(text, x, y) {
    if (!text) {
      this.elTooltip.classList.add('hidden');
      return;
    }
    this.elTooltip.textContent = text;
    this.elTooltip.style.left = `${x}px`;
    this.elTooltip.style.top = `${y}px`;
    this.elTooltip.classList.remove('hidden');
  }

  openStation(id) {
    if (!STATION_IDS.includes(id)) return;
    this.activeStation = id;
    this.analytics?.trackStationView(id, this.lang);
    const isNew = !this.visited.has(id);
    if (isNew) {
      this.visited.add(id);
      this.addXp(100);
      this.audio.playAchievement();
      const label = this.t().stations[id].label;
      this.showToast(`${label} (+100 XP)`);
      if (this.visited.size === STATION_IDS.length) {
        setTimeout(() => {
          this.addXp(300);
          this.showToast(
            this.lang === 'es'
              ? '🌟 ¡100% Explorado! Maestro del Estudio (+300 XP)'
              : '🌟 100% Explored! Studio Master (+300 XP)'
          );
        }, 1200);
      }
    } else {
      this.audio.playOpen();
    }

    this.buildHotspotPins();
    this.renderQuickNav();
    this.renderModalContent(id);
    this.elModal.classList.remove('hidden');
    this.elDock.classList.add('hidden');
  }

  closeModal() {
    this.activeStation = null;
    this.elModal.classList.add('hidden');
    if (this.elStart.classList.contains('hidden')) {
      this.elDock.classList.remove('hidden');
    }
    this.renderQuickNav();
  }

  renderModalContent(id) {
    const s = this.t();
    const header = s.modalHeaders[id];
    const station = s.stations[id];
    const L = this.lang;

    this.elModalEyebrow.textContent = `${station.icon} ${station.label}`;
    this.elModalTitle.textContent = header.title;
    this.elModalSubtitle.textContent = header.subtitle;

    if (id === 'career') {
      const journeyLabel = L === 'es' ? 'RECORRIDO PROFESIONAL (CLIC EN UN AÑO PARA SALTAR)' : 'CAREER JOURNEY (CLICK A YEAR TO JUMP)';
      this.elModalContent.innerHTML = `
        <div class="stats-grid">
          ${PROFILE.stats.map((st) => `
            <div class="stat-card">
              <div class="stat-value">${st.value}</div>
              <div class="stat-label">${st.label[L]}</div>
            </div>
          `).join('')}
        </div>
        <div class="summary-box">${PROFILE.summary[L]}</div>

        <div class="timeline-rail-wrap">
          <div class="timeline-rail-label">${journeyLabel}</div>
          <div class="timeline-rail">
            ${[...PROFILE.career].reverse().map((job, idx) => `
              <button type="button" class="timeline-jump-btn${idx === PROFILE.career.length - 1 ? ' active' : ''}" data-jump-job="${job.id}" style="--node-color:${job.color}">
                <span class="jump-dot"></span>
                <span class="jump-year">${job.year}</span>
                <span class="jump-co">${job.flag} ${job.company.split(' ')[0]}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="career-timeline">
          ${PROFILE.career.map((job) => `
            <div class="timeline-item" id="job-node-${job.id}" style="--node-color:${job.color}">
              <div class="timeline-marker">
                <div class="timeline-year-pill">${job.year}</div>
                <div class="timeline-dot"></div>
              </div>
              <article class="quest-card timeline-card" style="border-left-color: ${job.color}">
                <div class="quest-top">
                  <div>
                    <div class="quest-company">${job.flag} ${job.company}</div>
                    <div class="quest-role">${job.role[L]}</div>
                    <div class="quest-meta">📅 ${job.period[L]} &nbsp;·&nbsp; 📍 ${job.location[L]}</div>
                  </div>
                  <span class="quest-badge" style="color:${job.color}">${job.badge} · +${job.xp} XP</span>
                </div>
                <ul class="quest-list">
                  ${job.highlights[L].map((h) => `<li>${h}</li>`).join('')}
                </ul>
                <div class="tag-row">
                  ${job.tech.map((t) => `<span class="tech-tag">${t}</span>`).join('')}
                </div>
              </article>
            </div>
          `).join('')}
        </div>
      `;

      // Interactive jump buttons on the horizontal timeline rail
      this.elModalContent.querySelectorAll('[data-jump-job]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.audio.playClick();
          const targetId = btn.getAttribute('data-jump-job');
          this.analytics?.trackInteraction('career_timeline_jump', targetId, this.lang);
          this.elModalContent.querySelectorAll('[data-jump-job]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const el = document.getElementById(`job-node-${targetId}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.classList.add('highlight-pulse');
            setTimeout(() => el.classList.remove('highlight-pulse'), 1100);
          }
        });
      });
    } else if (id === 'skills') {
      this.elModalContent.innerHTML = `
        ${PROFILE.skills.map((grp) => `
          <div class="quest-card">
            <div class="quest-company">${grp.icon} ${grp.category[L]}</div>
            <div class="tag-row">
              ${grp.items.map((item) => `<span class="tech-tag">${item}</span>`).join('')}
            </div>
          </div>
        `).join('')}

        <div class="section-heading">🎓 ${s.actions.educationTitle}</div>
        ${PROFILE.education.map((ed) => `
          <div class="quest-card" style="border-left-color:#fbbf24">
            <div class="quest-company">${ed.title[L]}</div>
            <div class="quest-role">${ed.institution}</div>
            <div class="quest-meta">📅 ${ed.period} · 📍 ${ed.location[L]}</div>
          </div>
        `).join('')}

        <div class="section-heading">🏅 ${s.actions.certsTitle}</div>
        ${PROFILE.certifications.map((c) => `
          <div class="quest-card" style="border-left-color:${c.done ? '#34d399' : '#818cf8'}">
            <div class="quest-top">
              <div>
                <div class="quest-company">${c.name}</div>
                <div class="quest-meta">${c.issuer}</div>
              </div>
              <span class="quest-badge">${c.status[L]}</span>
            </div>
          </div>
        `).join('')}

        <div class="section-heading">🗣️ ${s.actions.languagesTitle}</div>
        ${PROFILE.languages.map((lang) => `
          <div class="lang-bar-item">
            <div class="lang-bar-top">
              <span>${lang.name[L]}</span>
              <span style="color:var(--accent)">${lang.level[L]}</span>
            </div>
            <div class="lang-bar-track">
              <div class="lang-bar-fill" style="width:${lang.pct}%"></div>
            </div>
          </div>
        `).join('')}
      `;
    } else if (id === 'github') {
      this.elModalContent.innerHTML = `
        <div class="section-heading">${s.actions.productsHeading}</div>
        ${PROFILE.products.map((prod) => `
          <article class="quest-card" style="border-left-color:#34d399">
            <div class="quest-top">
              <div>
                <div class="quest-company">${prod.name}</div>
                <div class="quest-meta">🌐 ${prod.domain} &nbsp;·&nbsp; <span style="color:#34d399;font-weight:700">${prod.badge[L]}</span></div>
              </div>
              <a class="btn-link primary" style="padding:7px 12px;font-size:12px" href="${prod.url}" target="_blank" rel="noopener noreferrer" data-track-product="${prod.name}">
                ↗ ${s.actions.visitProduct}
              </a>
            </div>
            <p style="margin-top:9px;font-size:13px;line-height:1.54;color:#cbd5e1">${prod.description[L]}</p>
            <div class="tag-row">
              ${prod.tech.map((t) => `<span class="tech-tag">${t}</span>`).join('')}
            </div>
          </article>
        `).join('')}

        <div class="section-heading">${s.actions.projectsHeading}</div>
        <div class="summary-box" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div>
            <div style="font-size:16px;font-weight:800;color:#fff">github.com/OscarEZP</div>
            <div style="font-size:12px;color:#94a3b8;margin-top:2px">TypeScript · NestJS · Node.js · GCP · AI/RAG · Terraform</div>
          </div>
          <a class="btn-link primary" href="${PROFILE.github}" target="_blank" rel="noopener noreferrer" data-track-outbound="github_profile">
            🚀 ${s.actions.openGithub}
          </a>
        </div>

        ${PROFILE.githubProjects.map((p) => `
          <article class="quest-card" style="border-left-color:${p.featured ? '#38bdf8' : '#818cf8'}">
            <div class="quest-top">
              <div>
                <div class="quest-company">${p.name}</div>
                <div class="quest-meta">${p.type[L]} · ${p.year}</div>
              </div>
              <a class="btn-link" style="padding:6px 11px;font-size:11.5px" href="${p.url}" target="_blank" rel="noopener noreferrer" data-track-outbound="repo_${p.name}">
                ↗ ${s.actions.openRepo}
              </a>
            </div>
            <p style="margin-top:9px;font-size:13px;line-height:1.54;color:#cbd5e1">${p.description[L]}</p>
            <div class="tag-row">
              ${p.tech.map((t) => `<span class="tech-tag">${t}</span>`).join('')}
            </div>
          </article>
        `).join('')}
      `;

      this.elModalContent.querySelectorAll('[data-track-product]').forEach((a) => {
        a.addEventListener('click', () => {
          this.analytics?.trackProductClick(a.getAttribute('data-track-product'), a.href, this.lang);
        });
      });
      this.elModalContent.querySelectorAll('[data-track-outbound]').forEach((a) => {
        a.addEventListener('click', () => {
          this.analytics?.trackOutboundClick(a.getAttribute('data-track-outbound'), a.href, this.lang);
        });
      });
    } else if (id === 'cv') {
      this.elModalContent.innerHTML = `
        <div class="action-row">
          <a id="modal-download-cv" class="btn-link primary" href="${PROFILE.cvPdfPath}" download="${PROFILE.cvFileName}">
            ⬇️ ${s.actions.downloadPdf}
          </a>
          <a id="modal-open-cv-tab" class="btn-link" href="${PROFILE.cvPdfPath}" target="_blank" rel="noopener noreferrer">
            🔎 ${s.actions.openPdfTab}
          </a>
        </div>
        <div class="quest-card" style="border-left-color:#34d399">
          <div class="quest-company">${PROFILE.name} — ${PROFILE.cvFileName}</div>
          <div class="quest-role">${PROFILE.headline[L]}</div>
          <div class="quest-meta">📍 ${PROFILE.location[L]} · 📧 ${PROFILE.email} · 📱 ${PROFILE.phone}</div>
          <p style="margin-top:8px;font-size:12.5px;line-height:1.5;color:#cbd5e1">${PROFILE.summary[L]}</p>
        </div>
        <iframe class="cv-frame" src="${PROFILE.cvPdfPath}" title="Oscar Zambrano CV PDF"></iframe>
      `;
      const dlBtn = document.getElementById('modal-download-cv');
      if (dlBtn) {
        dlBtn.addEventListener('click', () => {
          this.audio.playAchievement();
          this.addXp(150);
          this.analytics?.trackCvDownload(this.lang, 'cv_modal');
          this.showToast(L === 'es' ? '📄 ¡CV Descargado! (+150 XP)' : '📄 CV Downloaded! (+150 XP)');
        });
      }
      const openTabBtn = document.getElementById('modal-open-cv-tab');
      if (openTabBtn) {
        openTabBtn.addEventListener('click', () => {
          this.analytics?.trackCvOpenTab(this.lang);
        });
      }
    } else if (id === 'hobbies') {
      this.elModalContent.innerHTML = `
        <div class="hobby-grid">
          ${PROFILE.hobbies.map((h) => `
            <div class="hobby-card">
              <div class="hobby-icon">${h.icon}</div>
              <div style="flex:1">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
                  <div class="quest-company">${h.title[L]}</div>
                  ${h.badge ? `<span class="quest-badge">${h.badge[L]}</span>` : ''}
                </div>
                <p style="margin-top:6px;font-size:13px;line-height:1.54;color:#cbd5e1">${h.description[L]}</p>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (id === 'contact') {
      this.elModalContent.innerHTML = `
        <div class="contact-hero">
          <img src="${PROFILE.photoPath}" alt="Oscar Zambrano" class="contact-photo" />
          <div>
            <div class="quest-company" style="font-size:19px">${PROFILE.name}</div>
            <div class="quest-role">${PROFILE.headline[L]}</div>
            <div class="quest-meta">📍 ${PROFILE.location[L]} · 🟢 ${PROFILE.availability[L]}</div>
          </div>
        </div>

        <div class="contact-list">
          <div class="contact-item">
            <span>📧 <strong>${PROFILE.email}</strong></span>
            <button id="btn-copy-email" class="btn-link" style="padding:6px 12px;font-size:12px" type="button">
              📋 ${s.actions.copyEmail}
            </button>
          </div>
          <div class="contact-item">
            <span>📱 <strong>${PROFILE.phone}</strong></span>
            <a class="btn-link" style="padding:6px 12px;font-size:12px" href="mailto:${PROFILE.email}">
              ✉️ ${s.actions.sendEmail}
            </a>
          </div>
          <div class="contact-item">
            <span>💻 <strong>github.com/OscarEZP</strong></span>
            <a class="btn-link" style="padding:6px 12px;font-size:12px" href="${PROFILE.github}" target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          </div>
          <div class="contact-item">
            <span>💼 <strong>linkedin.com/in/oscarezp</strong></span>
            <a class="btn-link" style="padding:6px 12px;font-size:12px" href="${PROFILE.linkedin}" target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
          </div>
        </div>

        <div class="action-row" style="margin-top:4px">
          <a id="contact-download-cv" class="btn-link primary" href="${PROFILE.cvPdfPath}" download="${PROFILE.cvFileName}">
            ⬇️ ${s.actions.downloadPdf}
          </a>
        </div>
      `;

      const contactCvBtn = document.getElementById('contact-download-cv');
      if (contactCvBtn) {
        contactCvBtn.addEventListener('click', () => {
          this.analytics?.trackCvDownload(this.lang, 'contact_modal');
        });
      }
      this.elModalContent.querySelectorAll('a[target="_blank"], a[href^="mailto:"]').forEach((a) => {
        a.addEventListener('click', () => {
          this.analytics?.trackOutboundClick(a.textContent.trim(), a.href, this.lang);
        });
      });

      const copyBtn = document.getElementById('btn-copy-email');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(PROFILE.email);
          } catch (_) {}
          this.audio.playClick();
          this.analytics?.trackInteraction('copy_email', PROFILE.email, this.lang);
          copyBtn.textContent = `✅ ${s.actions.copied}`;
          setTimeout(() => {
            copyBtn.textContent = `📋 ${s.actions.copyEmail}`;
          }, 2200);
        });
      }
    }
  }
}
