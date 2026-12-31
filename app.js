(() => {
  const muscleMap = Object.fromEntries(MUSCLES.map((m) => [m.id, m]));
  const categories = ['Tots', 'Cap i coll', 'Tronc', 'Braços', 'Cames'];

  const state = {
    selectedId: 'biceps',
    viewFilter: 'both',
    showInternal: true,
    catalogCategory: 'Tots',
    catalogSearch: '',
    quizIndex: 0,
    quizScore: 0,
    quizAnswered: false,
    locateDeck: [],
    locateIndex: 0,
    locateScore: 0,
    locateMistakes: 0,
    locateLocked: false,
    autoBreathTimer: null
  };

  /* -------------------------------------------------
   * UTILITATS
   * ------------------------------------------------- */
  function normalize(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function viewLabel(m) {
    if (m.isInternal) return 'Vista frontal (intern)';
    return m.view === 'front' ? 'Vista frontal' : 'Vista posterior';
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /* -------------------------------------------------
   * GENERADOR SVG DEL COS HUMÀ (DAVANT I DARRERE)
   * ------------------------------------------------- */
  function getBodySilhouettePaths() {
    return `
      <!-- Silueta base del cos humà -->
      <g class="body-base" fill="#E2E8F0" stroke="#475569" stroke-width="2" stroke-linejoin="round">
        <!-- Orelles -->
        <ellipse cx="100" cy="54" rx="5" ry="9" />
        <ellipse cx="160" cy="54" rx="5" ry="9" />
        <!-- Cap -->
        <ellipse cx="130" cy="52" rx="28" ry="34" />
        <!-- Coll -->
        <path d="M 114 82 L 114 108 L 146 108 L 146 82 Z" />
        <!-- Tronc + espatlles -->
        <path d="M 114 104 L 78 112 C 66 116 62 128 65 142 L 76 168 L 86 226 L 80 268 C 80 276 92 280 130 280 C 168 280 180 276 180 268 L 174 226 L 184 168 L 195 142 C 198 128 194 116 182 112 L 146 104 Z" />
        <!-- Braç esquerre (pantalla) -->
        <path d="M 76 118 C 60 124 55 146 53 176 L 44 218 L 36 258 L 28 282 C 26 289 34 294 40 289 L 47 278 L 52 258 L 64 216 L 74 176 L 78 148 Z" />
        <!-- Braç dret (pantalla) -->
        <path d="M 184 118 C 200 124 205 146 207 176 L 216 218 L 224 258 L 232 282 C 234 289 226 294 220 289 L 213 278 L 208 258 L 196 216 L 186 176 L 182 148 Z" />
        <!-- Cama esquerra -->
        <path d="M 82 268 L 84 328 L 90 374 L 84 422 L 88 468 L 76 486 C 72 492 78 498 92 498 L 106 498 C 114 498 116 492 114 484 L 108 466 L 114 420 L 116 374 L 126 306 L 129 278 Z" />
        <!-- Cama dreta -->
        <path d="M 178 268 L 176 328 L 170 374 L 176 422 L 172 468 L 184 486 C 188 492 182 498 168 498 L 154 498 C 146 498 144 492 146 484 L 152 466 L 146 420 L 144 374 L 134 306 L 131 278 Z" />
      </g>
    `;
  }

  function createBodySVG(view, prefix) {
    const isFront = view === 'front';
    const title = isFront ? 'Vista frontal' : 'Vista posterior';

    const frontMuscles = `
      <!-- Músculs facials -->
      <g class="muscle-region" data-muscle="facials" role="button" tabindex="0" aria-label="Músculs facials">
        <path d="M 111 37 Q 130 27 149 37 Q 146 48 130 46 Q 114 48 111 37 Z" />
        <ellipse cx="117" cy="59" rx="7" ry="5" />
        <ellipse cx="143" cy="59" rx="7" ry="5" />
        <path d="M 119 71 Q 130 78 141 71 Q 130 73 119 71 Z" />
      </g>

      <!-- Esternoclidomastoïdal -->
      <g class="muscle-region" data-muscle="esternocleidomastoidal" role="button" tabindex="0" aria-label="Esternoclidomastoïdal">
        <path d="M 113 78 L 122 84 L 128 114 L 118 112 Z" />
        <path d="M 147 78 L 138 84 L 132 114 L 142 112 Z" />
      </g>

      <!-- Pectoral -->
      <g class="muscle-region" data-muscle="pectoral" role="button" tabindex="0" aria-label="Pectoral">
        <path d="M 85 119 C 98 113 118 114 128 122 L 128 158 C 110 162 90 158 83 146 C 79 138 80 125 85 119 Z" />
        <path d="M 175 119 C 162 113 142 114 132 122 L 132 158 C 150 162 170 158 177 146 C 181 138 180 125 175 119 Z" />
      </g>

      <!-- Diafragma (intern) -->
      <g class="muscle-region is-internal" data-muscle="diafragma" role="button" tabindex="0" aria-label="Diafragma">
        <path d="M 94 176 Q 130 158 166 176 Q 130 172 94 176 Z" />
        <path d="M 94 176 Q 130 162 166 176 L 164 185 Q 130 174 96 185 Z" />
      </g>

      <!-- Abdominals -->
      <g class="muscle-region" data-muscle="abdominals" role="button" tabindex="0" aria-label="Abdominals">
        <rect x="111" y="186" width="17" height="19" rx="5" />
        <rect x="132" y="186" width="17" height="19" rx="5" />
        <rect x="111" y="209" width="17" height="19" rx="5" />
        <rect x="132" y="209" width="17" height="19" rx="5" />
        <rect x="112" y="232" width="16" height="26" rx="6" />
        <rect x="132" y="232" width="16" height="26" rx="6" />
      </g>

      <!-- Bíceps -->
      <g class="muscle-region" data-muscle="biceps" role="button" tabindex="0" aria-label="Bíceps">
        <ellipse cx="64" cy="162" rx="8" ry="24" transform="rotate(9 64 162)" />
        <ellipse cx="196" cy="162" rx="8" ry="24" transform="rotate(-9 196 162)" />
      </g>

      <!-- Quàdriceps -->
      <g class="muscle-region" data-muscle="quadriceps" role="button" tabindex="0" aria-label="Quàdriceps">
        <path d="M 88 282 C 92 278 118 280 124 294 C 127 316 122 346 112 368 C 102 374 93 368 90 352 C 85 330 85 298 88 282 Z" />
        <path d="M 172 282 C 168 278 142 280 136 294 C 133 316 138 346 148 368 C 158 374 167 368 170 352 C 175 330 175 298 172 282 Z" />
      </g>
    `;

    const backMuscles = `
      <!-- Trapezi (part alta de l'esquena i coll) -->
      <g class="muscle-region" data-muscle="trapezi" role="button" tabindex="0" aria-label="Trapezi">
        <path d="M 118 84 L 142 84 L 146 106 L 178 122 L 154 140 L 130 168 L 106 140 L 82 122 L 114 106 Z" />
      </g>

      <!-- Músculs del dors (part mitjana i lateral de l'esquena, diferent del trapezi!) -->
      <g class="muscle-region" data-muscle="dors" role="button" tabindex="0" aria-label="Músculs del dors">
        <path d="M 85 138 L 105 142 L 127 171 L 127 228 L 96 226 L 84 180 Z" />
        <path d="M 175 138 L 155 142 L 133 171 L 133 228 L 164 226 L 176 180 Z" />
      </g>

      <!-- Tríceps (darrere del braç) -->
      <g class="muscle-region" data-muscle="triceps" role="button" tabindex="0" aria-label="Tríceps">
        <path d="M 65 138 C 54 148 50 176 54 195 L 66 196 C 72 178 73 154 65 138 Z" />
        <path d="M 195 138 C 206 148 210 176 206 195 L 194 196 C 188 178 187 154 195 138 Z" />
      </g>

      <!-- Glutis -->
      <g class="muscle-region" data-muscle="glutis" role="button" tabindex="0" aria-label="Glutis">
        <path d="M 85 242 C 94 232 122 232 128 248 L 128 282 C 110 292 86 286 83 266 Z" />
        <path d="M 175 242 C 166 232 138 232 132 248 L 132 282 C 150 292 174 286 177 266 Z" />
      </g>

      <!-- Isquiotibials -->
      <g class="muscle-region" data-muscle="isquiotibials" role="button" tabindex="0" aria-label="Isquiotibials">
        <path d="M 88 292 C 102 296 116 294 124 292 L 118 364 C 108 370 96 368 91 360 Z" />
        <path d="M 172 292 C 158 296 144 294 136 292 L 142 364 C 152 370 164 368 169 360 Z" />
      </g>

      <!-- Bessó -->
      <g class="muscle-region" data-muscle="besso" role="button" tabindex="0" aria-label="Bessó">
        <path d="M 90 384 C 98 376 110 378 114 390 C 118 408 114 432 104 446 C 98 446 92 436 88 418 C 85 404 86 392 90 384 Z" />
        <path d="M 170 384 C 162 376 150 378 146 390 C 142 408 146 432 156 446 C 162 446 168 436 172 418 C 175 404 174 392 170 384 Z" />
      </g>
    `;

    // Línies decoratives subtils (ex. columna a la vista posterior)
    const decorativeLines = isFront
      ? `
        <g stroke="#94A3B8" stroke-width="1.2" fill="none" opacity="0.55" pointer-events="none">
          <circle cx="118" cy="50" r="1.8" fill="#64748B" />
          <circle cx="142" cy="50" r="1.8" fill="#64748B" />
          <path d="M 130 118 L 130 156" />
          <circle cx="130" cy="238" r="1.5" fill="#64748B" />
          <path d="M 95 376 Q 103 380 111 376" />
          <path d="M 149 376 Q 157 380 165 376" />
        </g>
      `
      : `
        <g stroke="#94A3B8" stroke-width="1.3" fill="none" opacity="0.55" pointer-events="none">
          <path d="M 130 88 L 130 236" stroke-dasharray="3 3" />
          <path d="M 97 446 L 97 472" stroke-width="3" stroke="#cbd5e1" />
          <path d="M 163 446 L 163 472" stroke-width="3" stroke="#cbd5e1" />
        </g>
      `;

    return `
      <div class="body-wrap" data-body-view="${view}">
        <span class="body-label">${title}</span>
        <svg viewBox="0 0 260 510" class="body-svg" id="${prefix}-${view}" role="group" aria-label="${title} del sistema muscular">
          ${getBodySilhouettePaths()}
          ${decorativeLines}
          ${isFront ? frontMuscles : backMuscles}
        </svg>
      </div>
    `;
  }

  /* -------------------------------------------------
   * RENDERITZAT INICIAL: HERO + TIPUS DE MÚSCULS
   * ------------------------------------------------- */
  function renderHeroPreview() {
    const container = document.getElementById('heroPreview');
    container.innerHTML = createBodySVG('front', 'hero') + createBodySVG('back', 'hero');

    const cycle = ['biceps', 'triceps', 'pectoral', 'trapezi', 'quadriceps', 'dors', 'besso', 'diafragma'];
    let idx = 0;

    function highlightHero(id) {
      container.querySelectorAll('.muscle-region').forEach((el) => {
        el.classList.toggle('is-selected', el.dataset.muscle === id);
      });
    }

    highlightHero(cycle[0]);
    setInterval(() => {
      idx = (idx + 1) % cycle.length;
      highlightHero(cycle[idx]);
    }, 1800);

    container.querySelectorAll('.muscle-region').forEach((el) => {
      el.addEventListener('click', () => {
        selectMuscle(el.dataset.muscle, true);
      });
    });
  }

  function renderMuscleTypes() {
    const grid = document.getElementById('muscleTypesGrid');
    grid.innerHTML = MUSCLE_TYPES.map(
      (t) => `
      <article class="type-card">
        <div class="type-card-top">
          <span class="type-icon" aria-hidden="true">${t.icon}</span>
          <span class="type-badge">${t.badge}</span>
        </div>
        <h3>${t.title}</h3>
        <p>${t.description}</p>
        <div class="type-examples">
          ${t.examples.map((ex) => `<span>${ex}</span>`).join('')}
        </div>
      </article>
    `
    ).join('');
  }

  /* -------------------------------------------------
   * SIMULADORS INTERACTIUS
   * ------------------------------------------------- */
  function setupArmSimulator() {
    const range = document.getElementById('armRange');
    const flexBtn = document.getElementById('armFlexBtn');
    const extendBtn = document.getElementById('armExtendBtn');
    const forearm = document.getElementById('simForearm');
    const biceps = document.getElementById('simBiceps');
    const triceps = document.getElementById('simTriceps');
    const bicepsTendon = document.getElementById('simBicepsTendon');
    const bicepsState = document.getElementById('simBicepsState');
    const tricepsState = document.getElementById('simTricepsState');
    const feedback = document.getElementById('armFeedback');

    function updateArm(val) {
      const t = val / 100; // 0 = estirat (cap avall/dreta), 1 = doblegat (flexionat cap amunt/dreta)
      const angle = 72 - t * 88; // +72° estirat cap avall → -16° doblegat cap amunt
      forearm.setAttribute('transform', `rotate(${angle.toFixed(1)} 145 142)`);

      // Bíceps: es fa curt i gruixut quan flexionem (dreta de l'húmer)
      const bBulge = 166 + t * 28;
      const bTop = 60 + t * 8;
      biceps.setAttribute(
        'd',
        `M 156 ${bTop.toFixed(1)} C ${bBulge.toFixed(1)} 88 ${bBulge.toFixed(1)} 118 156 136 L 154 ${bTop.toFixed(1)} Z`
      );
      bicepsTendon.setAttribute('x2', (163 - t * 4).toFixed(1));
      bicepsTendon.setAttribute('y2', (143 - t * 2).toFixed(1));

      // Tríceps: es fa gruixut quan estirem (esquerra de l'húmer)
      const trBulge = 122 - (1 - t) * 26;
      const trTop = 60 + (1 - t) * 6;
      triceps.setAttribute(
        'd',
        `M 134 ${trTop.toFixed(1)} C ${trBulge.toFixed(1)} 88 ${trBulge.toFixed(1)} 118 134 136 L 136 ${trTop.toFixed(1)} Z`
      );

      if (t >= 0.55) {
        biceps.setAttribute('fill', '#EF4444');
        biceps.setAttribute('stroke', '#991B1B');
        triceps.setAttribute('fill', '#94A3B8');
        triceps.setAttribute('stroke', '#475569');
        bicepsState.textContent = 'Contret (es fa curt)';
        bicepsState.setAttribute('fill', '#DC2626');
        tricepsState.textContent = 'Relaxat (s’estira)';
        tricepsState.setAttribute('fill', '#64748B');
        feedback.innerHTML = '<strong>Flexió:</strong> el <strong>bíceps es contreu</strong> per doblegar el braç i el <strong>tríceps es relaxa</strong>.';
        flexBtn.classList.add('active');
        extendBtn.classList.remove('active');
      } else if (t <= 0.45) {
        biceps.setAttribute('fill', '#94A3B8');
        biceps.setAttribute('stroke', '#475569');
        triceps.setAttribute('fill', '#EF4444');
        triceps.setAttribute('stroke', '#991B1B');
        bicepsState.textContent = 'Relaxat (s’estira)';
        bicepsState.setAttribute('fill', '#64748B');
        tricepsState.textContent = 'Contret (es fa curt)';
        tricepsState.setAttribute('fill', '#DC2626');
        feedback.innerHTML = '<strong>Extensió:</strong> el <strong>tríceps es contreu</strong> per estirar el braç i el <strong>bíceps es relaxa</strong>.';
        extendBtn.classList.add('active');
        flexBtn.classList.remove('active');
      } else {
        biceps.setAttribute('fill', '#F59E0B');
        triceps.setAttribute('fill', '#F59E0B');
        bicepsState.textContent = 'Equilibri';
        tricepsState.textContent = 'Equilibri';
        feedback.innerHTML = 'Posició intermèdia: els dos músculs equilibren la postura del colze.';
        flexBtn.classList.remove('active');
        extendBtn.classList.remove('active');
      }
    }

    range.addEventListener('input', () => updateArm(Number(range.value)));
    flexBtn.addEventListener('click', () => {
      range.value = '88';
      updateArm(88);
    });
    extendBtn.addEventListener('click', () => {
      range.value = '8';
      updateArm(8);
    });

    updateArm(Number(range.value));
  }

  function setupBreathSimulator() {
    const inhaleBtn = document.getElementById('inhaleBtn');
    const exhaleBtn = document.getElementById('exhaleBtn');
    const autoBtn = document.getElementById('autoBreathBtn');
    const lungGroup = document.getElementById('lungGroup');
    const diaphragm = document.getElementById('simDiaphragm');
    const airArrows = document.getElementById('airArrows');
    const breathLabel = document.getElementById('breathLabel');
    const airLabel = document.getElementById('airLabel');
    const feedback = document.getElementById('breathFeedback');

    let inhaling = true;

    function setPhase(isInhale) {
      inhaling = isInhale;
      inhaleBtn.classList.toggle('active', isInhale);
      exhaleBtn.classList.toggle('active', !isInhale);

      if (isInhale) {
        lungGroup.setAttribute('transform', 'translate(160 112) scale(1.08)');
        diaphragm.setAttribute('d', 'M 78 176 Q 160 186 242 176');
        airArrows.innerHTML = `
          <path d="M 160 4 L 160 28" />
          <path d="M 153 21 L 160 29 L 167 21" />
        `;
        breathLabel.textContent = 'Diafragma: baixa (es contreu)';
        airLabel.textContent = "L'aire entra als pulmons";
        feedback.innerHTML = '<strong>Inspiració:</strong> el diafragma baixa, deixa més espai al pit i els pulmons s’omplen d’aire.';
      } else {
        lungGroup.setAttribute('transform', 'translate(160 114) scale(0.88)');
        diaphragm.setAttribute('d', 'M 80 166 Q 160 144 240 166');
        airArrows.innerHTML = `
          <path d="M 160 28 L 160 4" />
          <path d="M 153 12 L 160 4 L 167 12" />
        `;
        breathLabel.textContent = 'Diafragma: puja (es relaxa)';
        airLabel.textContent = "L'aire surt dels pulmons";
        feedback.innerHTML = '<strong>Exhalació:</strong> el diafragma puja cap amunt i empeny l’aire fora dels pulmons.';
      }
    }

    inhaleBtn.addEventListener('click', () => {
      stopAuto();
      setPhase(true);
    });
    exhaleBtn.addEventListener('click', () => {
      stopAuto();
      setPhase(false);
    });

    function stopAuto() {
      if (state.autoBreathTimer) {
        clearInterval(state.autoBreathTimer);
        state.autoBreathTimer = null;
        autoBtn.textContent = '▶ Automàtic';
      }
    }

    autoBtn.addEventListener('click', () => {
      if (state.autoBreathTimer) {
        stopAuto();
        return;
      }
      autoBtn.textContent = '⏸ Atura';
      setPhase(!inhaling);
      state.autoBreathTimer = setInterval(() => setPhase(!inhaling), 2200);
    });

    setPhase(true);
  }

  /* -------------------------------------------------
   * EXPLORADOR INTERACTIU DEL COS
   * ------------------------------------------------- */
  function setupExplorer() {
    const container = document.getElementById('explorerBodies');
    container.innerHTML = createBodySVG('front', 'exp') + createBodySVG('back', 'exp');

    container.querySelectorAll('.muscle-region').forEach((el) => {
      const id = el.dataset.muscle;
      el.addEventListener('click', () => selectMuscle(id, false));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectMuscle(id, false);
        }
      });
    });

    document.querySelectorAll('[data-view-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.viewFilter = btn.dataset.viewFilter;
        document.querySelectorAll('[data-view-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        applyExplorerView();
      });
    });

    const toggleInternal = document.getElementById('toggleInternal');
    toggleInternal.addEventListener('change', () => {
      state.showInternal = toggleInternal.checked;
      container.classList.toggle('hide-internal', !state.showInternal);
    });

    document.getElementById('prevMuscleBtn').addEventListener('click', () => {
      const idx = MUSCLES.findIndex((m) => m.id === state.selectedId);
      const prev = MUSCLES[(idx - 1 + MUSCLES.length) % MUSCLES.length];
      selectMuscle(prev.id, false);
    });

    document.getElementById('nextMuscleBtn').addEventListener('click', () => {
      const idx = MUSCLES.findIndex((m) => m.id === state.selectedId);
      const next = MUSCLES[(idx + 1) % MUSCLES.length];
      selectMuscle(next.id, false);
    });

    document.getElementById('detailPairBtn').addEventListener('click', () => {
      const m = muscleMap[state.selectedId];
      if (m && m.pair) selectMuscle(m.pair, false);
    });

    selectMuscle(state.selectedId, false);
  }

  function applyExplorerView() {
    const container = document.getElementById('explorerBodies');
    const front = container.querySelector('[data-body-view="front"]');
    const back = container.querySelector('[data-body-view="back"]');

    container.classList.toggle('single-view', state.viewFilter !== 'both');
    front.hidden = state.viewFilter === 'back';
    back.hidden = state.viewFilter === 'front';
  }

  function selectMuscle(id, shouldScroll) {
    const m = muscleMap[id];
    if (!m) return;
    state.selectedId = id;

    // Si la vista actual amaga el múscul seleccionat, tornem a "both"
    if (state.viewFilter !== 'both' && state.viewFilter !== m.view) {
      state.viewFilter = 'both';
      document.querySelectorAll('[data-view-filter]').forEach((b) => {
        b.classList.toggle('active', b.dataset.viewFilter === 'both');
      });
      applyExplorerView();
    }

    if (m.isInternal && !state.showInternal) {
      state.showInternal = true;
      document.getElementById('toggleInternal').checked = true;
      document.getElementById('explorerBodies').classList.remove('hide-internal');
    }

    // Actualitzar ressaltat SVG
    document.querySelectorAll('#explorerBodies .muscle-region').forEach((el) => {
      const mid = el.dataset.muscle;
      el.classList.toggle('is-selected', mid === m.id);
      el.classList.toggle('is-pair', Boolean(m.pair && mid === m.pair));
    });

    // Actualitzar targeta de detall
    document.getElementById('detailCategory').textContent = m.category;
    document.getElementById('detailViewBadge').textContent = viewLabel(m);
    document.getElementById('detailIcon').textContent = m.icon;
    document.getElementById('detailName').textContent = m.name;
    document.getElementById('detailLocationLabel').textContent = m.plural ? 'On es troben?' : 'On es troba?';
    document.getElementById('detailLocation').textContent = m.location;
    document.getElementById('detailFunctionLabel').textContent = m.plural ? 'Quina funció tenen?' : 'Quina funció té?';
    document.getElementById('detailFunction').textContent = m.functionText;
    document.getElementById('detailTip').textContent = m.tip;

    const pairWrap = document.getElementById('detailPairWrap');
    const pairBtn = document.getElementById('detailPairBtn');
    if (m.pair && muscleMap[m.pair]) {
      pairWrap.hidden = false;
      pairBtn.textContent = `${muscleMap[m.pair].name} →`;
    } else {
      pairWrap.hidden = true;
    }

    const idx = MUSCLES.findIndex((x) => x.id === m.id);
    document.getElementById('detailCounter').textContent = `${idx + 1} / ${MUSCLES.length}`;

    if (shouldScroll) {
      document.getElementById('explorador').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* -------------------------------------------------
   * CATÀLEG DE FITXES
   * ------------------------------------------------- */
  function setupCatalog() {
    const filtersEl = document.getElementById('categoryFilters');
    const searchEl = document.getElementById('muscleSearch');

    filtersEl.innerHTML = categories
      .map(
        (cat) => `
      <button type="button" class="chip-btn ${cat === 'Tots' ? 'active' : ''}" data-cat="${cat}">${cat}</button>
    `
      )
      .join('');

    filtersEl.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.catalogCategory = btn.dataset.cat;
        filtersEl.querySelectorAll('.chip-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderCatalog();
      });
    });

    searchEl.addEventListener('input', () => {
      state.catalogSearch = searchEl.value.trim();
      renderCatalog();
    });

    renderCatalog();
  }

  function renderCatalog() {
    const grid = document.getElementById('muscleCardsGrid');
    const q = normalize(state.catalogSearch);

    const filtered = MUSCLES.filter((m) => {
      const catOk = state.catalogCategory === 'Tots' || m.category === state.catalogCategory;
      const searchOk =
        !q ||
        normalize(m.name).includes(q) ||
        normalize(m.location).includes(q) ||
        normalize(m.functionText).includes(q);
      return catOk && searchOk;
    });

    if (!filtered.length) {
      grid.innerHTML = `<p style="grid-column: 1 / -1; text-align:center; color:#64748b; font-weight:700;">Cap múscul coincideix amb «${state.catalogSearch}». Prova una altra paraula!</p>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (m) => `
      <article class="muscle-card">
        <div class="muscle-card-head">
          <span class="muscle-card-cat">${m.category}</span>
          <span class="muscle-card-view">${m.isInternal ? 'Intern' : m.view === 'front' ? 'Davant' : 'Darrere'}</span>
        </div>
        <h3><span aria-hidden="true">${m.icon}</span> ${m.name}</h3>
        <p><strong>On?</strong> ${m.location}</p>
        <p>${m.functionText}</p>
        <button type="button" class="muscle-card-btn" data-jump="${m.id}">Mostra-ho al cos →</button>
      </article>
    `
      )
      .join('');

    grid.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => selectMuscle(btn.dataset.jump, true));
    });
  }

  /* -------------------------------------------------
   * JOCS: QÜESTIONARI I TROBA EL MÚSCUL
   * ------------------------------------------------- */
  function setupGames() {
    const quizPanel = document.getElementById('quizPanel');
    const locatePanel = document.getElementById('locatePanel');

    document.querySelectorAll('[data-game-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.gameMode;
        document.querySelectorAll('[data-game-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        quizPanel.hidden = mode !== 'quiz';
        locatePanel.hidden = mode !== 'locate';
      });
    });

    setupQuiz();
    setupLocateGame();
  }

  function setupQuiz() {
    const nextBtn = document.getElementById('quizNextBtn');
    const restartBtn = document.getElementById('quizRestartBtn');

    nextBtn.addEventListener('click', () => {
      state.quizIndex += 1;
      if (state.quizIndex >= QUIZ_QUESTIONS.length) {
        showQuizResult();
      } else {
        renderQuizQuestion();
      }
    });

    restartBtn.addEventListener('click', () => {
      state.quizIndex = 0;
      state.quizScore = 0;
      document.getElementById('quizCard').hidden = false;
      document.getElementById('quizResult').hidden = true;
      renderQuizQuestion();
    });

    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const q = QUIZ_QUESTIONS[state.quizIndex];
    state.quizAnswered = false;

    document.getElementById('quizStepText').textContent = `Pregunta ${state.quizIndex + 1} de ${QUIZ_QUESTIONS.length}`;
    document.getElementById('quizScore').textContent = state.quizScore;
    document.getElementById('quizProgressFill').style.width = `${((state.quizIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`;
    document.getElementById('quizQuestion').textContent = q.question;

    const optionsEl = document.getElementById('quizOptions');
    optionsEl.innerHTML = q.options
      .map(
        (opt, i) => `
      <button type="button" class="quiz-option" data-opt="${i}">${opt}</button>
    `
      )
      .join('');

    const feedback = document.getElementById('quizFeedback');
    const nextBtn = document.getElementById('quizNextBtn');
    feedback.hidden = true;
    nextBtn.hidden = true;

    optionsEl.querySelectorAll('.quiz-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.quizAnswered) return;
        state.quizAnswered = true;
        const chosen = Number(btn.dataset.opt);
        const isCorrect = chosen === q.correct;
        if (isCorrect) state.quizScore += 1;

        optionsEl.querySelectorAll('.quiz-option').forEach((b, idx) => {
          b.disabled = true;
          if (idx === q.correct) b.classList.add('correct');
          else if (idx === chosen && !isCorrect) b.classList.add('wrong');
        });

        document.getElementById('quizScore').textContent = state.quizScore;
        feedback.hidden = false;
        feedback.style.borderLeftColor = isCorrect ? '#16a34a' : '#ef4444';
        feedback.innerHTML = `${isCorrect ? '✅ <strong>Correcte!</strong>' : '❌ <strong>Ups, gairebé!</strong>'} ${q.explanation}`;

        nextBtn.textContent =
          state.quizIndex === QUIZ_QUESTIONS.length - 1 ? 'Veure el resultat →' : 'Següent pregunta →';
        nextBtn.hidden = false;
      });
    });
  }

  function showQuizResult() {
    document.getElementById('quizCard').hidden = true;
    const result = document.getElementById('quizResult');
    result.hidden = false;

    const score = state.quizScore;
    const total = QUIZ_QUESTIONS.length;
    const emojiEl = document.getElementById('resultEmoji');
    const titleEl = document.getElementById('resultTitle');
    const textEl = document.getElementById('resultText');

    if (score >= 9) {
      emojiEl.textContent = '🏆';
      titleEl.textContent = 'Ets un/a crac del sistema muscular!';
    } else if (score >= 6) {
      emojiEl.textContent = '👏';
      titleEl.textContent = 'Molt bona feina!';
    } else {
      emojiEl.textContent = '💪';
      titleEl.textContent = 'Bon intent! Continua practicant';
    }

    textEl.textContent = `Has encertat ${score} de ${total} preguntes. Pots repassar les fitxes o repetir el test quan vulguis.`;
  }

  function setupLocateGame() {
    const container = document.getElementById('locateBodies');
    container.innerHTML = createBodySVG('front', 'loc') + createBodySVG('back', 'loc');

    container.querySelectorAll('.muscle-region').forEach((el) => {
      el.addEventListener('click', () => handleLocateGuess(el.dataset.muscle));
    });

    document.getElementById('locateSkipBtn').addEventListener('click', () => {
      if (state.locateLocked) return;
      advanceLocate();
    });

    document.getElementById('locateRestartBtn').addEventListener('click', startLocateGame);

    startLocateGame();
  }

  function startLocateGame() {
    state.locateDeck = shuffle(MUSCLES).slice(0, 8);
    state.locateIndex = 0;
    state.locateScore = 0;
    state.locateMistakes = 0;
    state.locateLocked = false;

    document.getElementById('locateSkipBtn').hidden = false;
    document.getElementById('locateRestartBtn').hidden = true;
    renderLocateStep();
  }

  function renderLocateStep() {
    const target = state.locateDeck[state.locateIndex];
    document.getElementById('locateStepText').textContent = `Repte ${state.locateIndex + 1} de ${state.locateDeck.length}`;
    document.getElementById('locateTargetName').textContent = target.name;
    document.getElementById('locateScore').textContent = state.locateScore;
    document.getElementById('locateMistakes').textContent = state.locateMistakes;
    document.getElementById('locateFeedback').textContent = 'Pots clicar tant a la vista frontal com a la posterior.';

    document.querySelectorAll('#locateBodies .muscle-region').forEach((el) => {
      el.classList.remove('is-correct', 'is-wrong', 'is-selected');
    });
  }

  function handleLocateGuess(clickedId) {
    if (state.locateLocked) return;
    const target = state.locateDeck[state.locateIndex];
    const feedback = document.getElementById('locateFeedback');

    const matchingEls = document.querySelectorAll(`#locateBodies .muscle-region[data-muscle="${clickedId}"]`);

    if (clickedId === target.id) {
      state.locateLocked = true;
      state.locateScore += 1;
      document.getElementById('locateScore').textContent = state.locateScore;
      matchingEls.forEach((el) => el.classList.add('is-correct'));
      feedback.innerHTML = `✅ <strong>Molt bé!</strong> Has trobat <em>${target.name}</em> (${viewLabel(target).toLowerCase()}).`;

      setTimeout(() => {
        state.locateLocked = false;
        advanceLocate();
      }, 1100);
    } else {
      state.locateMistakes += 1;
      document.getElementById('locateMistakes').textContent = state.locateMistakes;
      matchingEls.forEach((el) => el.classList.add('is-wrong'));
      const clickedName = muscleMap[clickedId]?.name || 'aquesta zona';
      feedback.innerHTML = `❌ Això és <strong>${clickedName}</strong>. Pista: mira la <strong>${viewLabel(target).toLowerCase()}</strong>.`;
      setTimeout(() => {
        matchingEls.forEach((el) => el.classList.remove('is-wrong'));
      }, 900);
    }
  }

  function advanceLocate() {
    state.locateIndex += 1;
    if (state.locateIndex >= state.locateDeck.length) {
      document.getElementById('locateStepText').textContent = 'Partida completada!';
      document.getElementById('locateTargetName').textContent = '🎉 Genial!';
      document.getElementById('locateFeedback').textContent =
        `Has encertat ${state.locateScore} de ${state.locateDeck.length} reptes amb ${state.locateMistakes} error(s).`;
      document.getElementById('locateSkipBtn').hidden = true;
      document.getElementById('locateRestartBtn').hidden = false;
    } else {
      renderLocateStep();
    }
  }

  /* -------------------------------------------------
   * MENÚ MÒBIL
   * ------------------------------------------------- */
  function setupMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.querySelector('.main-nav');
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* -------------------------------------------------
   * INICIALITZACIÓ
   * ------------------------------------------------- */
  renderHeroPreview();
  renderMuscleTypes();
  setupArmSimulator();
  setupBreathSimulator();
  setupExplorer();
  setupCatalog();
  setupGames();
  setupMobileMenu();
})();
