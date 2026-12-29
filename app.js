(() => {
  "use strict";

  const TOTAL_QUESTIONS = 10;

  // ---------- State ----------
  const state = {
    selectedLevel: "N3",
    questions: [],
    currentIndex: 0,
    completedCount: 0,
    placed: [null, null, null, null], // stores 1-based option indices
    submitted: false,
    results: [], // { question, placed, isCorrect, starCorrect }
    soundEnabled: true,
    draggedOptionIndex: null,
  };

  // ---------- DOM refs ----------
  const screenMenu = document.getElementById("screen-menu");
  const screenQuiz = document.getElementById("screen-quiz");
  const screenSummary = document.getElementById("screen-summary");

  const levelButtons = Array.from(document.querySelectorAll(".level-option"));
  const btnStart = document.getElementById("btn-start");
  const btnHome = document.getElementById("btn-home");
  const btnSound = document.getElementById("btn-sound");

  const badgeLevel = document.getElementById("badge-level");
  const progressText = document.getElementById("progress-text");
  const progressFill = document.getElementById("progress-fill");
  const questionNumber = document.getElementById("question-number");
  const sentenceArea = document.getElementById("sentence-area");
  const optionsGrid = document.getElementById("options-grid");
  const btnClear = document.getElementById("btn-clear");
  const btnSubmit = document.getElementById("btn-submit");

  const resultPanel = document.getElementById("result-panel");
  const resultBanner = document.getElementById("result-banner");
  const resultIcon = document.getElementById("result-icon");
  const resultTitle = document.getElementById("result-title");
  const resultMeta = document.getElementById("result-meta");
  const explainSentence = document.getElementById("explain-sentence");
  const explainTranslation = document.getElementById("explain-translation");
  const explainGrammar = document.getElementById("explain-grammar");
  const btnNext = document.getElementById("btn-next");

  const summaryLevelBadge = document.getElementById("summary-level-badge");
  const summaryComment = document.getElementById("summary-comment");
  const summaryScore = document.getElementById("summary-score");
  const summaryAccuracy = document.getElementById("summary-accuracy");
  const btnRetry = document.getElementById("btn-retry");
  const btnSummaryHome = document.getElementById("btn-summary-home");
  const reviewList = document.getElementById("review-list");
  const totalBankCountEl = document.getElementById("total-bank-count");
  const bgDoodles = document.getElementById("bg-doodles");

  // ---------- Dynamic Total Question Count ----------
  function updateTotalBankCount() {
    if (!totalBankCountEl || !window.QUESTION_BANK) return;
    const n3Count = Array.isArray(window.QUESTION_BANK.N3) ? window.QUESTION_BANK.N3.length : 0;
    const n2Count = Array.isArray(window.QUESTION_BANK.N2) ? window.QUESTION_BANK.N2.length : 0;
    totalBankCountEl.textContent = `總題庫：共${n3Count + n2Count}題`;
  }

  // ---------- Floating Background Doodles (from uploaded sheet) ----------
  const DOODLE_SVGS = [
    // 1. Cat
    `<svg viewBox="0 0 180 160" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M98 48 C96 28 100 18 108 32 C116 30 128 30 136 32 C146 18 150 28 148 48 C154 62 152 80 144 92 C148 108 144 128 146 138 C148 144 134 146 132 138 C130 126 128 118 128 110 C120 114 108 114 100 110 C100 120 100 130 98 138 C96 146 82 146 82 138 C82 128 84 114 82 104 C72 104 58 100 50 96 C48 108 48 120 44 124 C38 128 32 120 34 110 C32 94 24 80 26 62 C28 42 42 36 58 46 C72 52 86 50 98 48 Z"/>
      <circle cx="112" cy="68" r="2.2" fill="currentColor" stroke="none"/>
      <circle cx="136" cy="68" r="2.2" fill="currentColor" stroke="none"/>
      <path d="M118 82 Q124 88 124 80 Q124 88 130 82"/>
      <path d="M124 76 L124 80"/>
    </svg>`,
    // 2. Paper airplane with dashed trail
    `<svg viewBox="0 0 180 130" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 30 L88 52 L28 108 L40 60 Z"/>
      <path d="M40 60 L22 30"/>
      <path d="M40 60 L88 52"/>
      <path d="M28 108 L64 78"/>
      <path d="M98 42 C112 22 144 18 150 38 C156 56 126 64 118 76 C110 88 122 108 142 102 C158 98 164 82 162 72" stroke-dasharray="10 10"/>
    </svg>`,
    // 3. Leaf
    `<svg viewBox="0 0 140 90" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 32 C34 44 40 50 48 52"/>
      <path d="M38 48 C42 26 70 22 118 46 C78 68 42 68 38 48 Z"/>
      <path d="M44 48 C68 46 92 46 112 46"/>
      <path d="M58 46 L68 34"/>
      <path d="M76 46 L86 36"/>
      <path d="M62 47 L72 58"/>
      <path d="M80 47 L88 56"/>
    </svg>`,
    // 4. Fish
    `<svg viewBox="0 0 180 110" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M26 52 C24 24 68 18 118 46 C108 78 60 88 28 70"/>
      <path d="M26 58 L54 58 C58 58 58 66 52 66 L26 66"/>
      <circle cx="48" cy="40" r="10"/>
      <circle cx="48" cy="40" r="2.5" fill="currentColor" stroke="none"/>
      <path d="M50 28 C58 18 76 18 86 28"/>
      <path d="M60 22 L60 29 M70 21 L70 28 M78 23 L78 29"/>
      <path d="M118 48 L156 26 L154 78 L118 56 Z"/>
      <path d="M126 48 L146 38 M126 54 L146 54 M126 60 L146 68"/>
      <path d="M58 79 Q64 90 72 80"/>
      <path d="M90 75 Q98 86 106 72"/>
    </svg>`,
    // 5. Flower swirl
    `<svg viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M64 46 C62 18 96 14 98 44 C122 26 144 50 124 72 C148 84 134 118 106 112 C108 140 76 146 66 118 C40 138 18 114 38 90 C14 78 26 44 54 50 Z"/>
      <path d="M78 82 C78 72 94 72 94 84 C94 100 66 102 64 82 C62 56 104 52 108 82 C110 100 98 112 86 114"/>
    </svg>`,
    // 6. Star with sparkle lines
    `<svg viewBox="0 0 140 130" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M46 34 L54 112 L18 68 L82 48 L22 92 Z"/>
      <path d="M64 42 C60 28 66 18 76 14"/>
      <path d="M94 64 C96 48 110 42 124 44"/>
    </svg>`,
    // 7. Kaomoji face
    `<svg viewBox="0 0 180 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 58 C18 40 30 34 40 38"/>
      <path d="M56 26 C46 42 46 58 56 72"/>
      <path d="M72 30 L84 36"/>
      <path d="M108 36 L120 30"/>
      <circle cx="72" cy="50" r="2.8" fill="currentColor" stroke="none"/>
      <circle cx="116" cy="50" r="2.8" fill="currentColor" stroke="none"/>
      <path d="M84 62 Q90 70 94 60 Q98 70 104 62"/>
      <path d="M132 26 C142 42 142 58 132 72"/>
      <path d="M148 48 C158 46 168 54 170 64"/>
    </svg>`,
  ];

  const DOODLE_COLORS = [
    "#f274e8", // bright pink (cat)
    "#ffe169", // sunny yellow (paper plane)
    "#7c4dff", // purple (leaf)
    "#ffffff", // white (fish)
    "#ff6b61", // coral red (flower)
    "#4f6ef7", // indigo blue (star)
    "#3eb368", // fresh green (kaomoji)
    "#ff9f43", // warm orange
  ];

  function initBackgroundDoodles() {
    if (!bgDoodles) return;
    bgDoodles.innerHTML = "";
    const count = 12;

    for (let i = 0; i < count; i++) {
      const svgMarkup = DOODLE_SVGS[i % DOODLE_SVGS.length];
      const color = DOODLE_COLORS[Math.floor(Math.random() * DOODLE_COLORS.length)];
      const size = Math.round(70 + Math.random() * 58); // 70px - 128px
      const topPct = Math.round(4 + ((i * 8.1) % 86) + (Math.random() * 6 - 3));
      const driftDuration = 20 + Math.random() * 28; // 20s - 48s
      const startDelay = -Math.random() * driftDuration; // stagger across screen on load
      const spinDir = Math.random() < 0.5 ? "cw" : "ccw";
      const spinDuration = 14 + Math.random() * 22; // 14s - 36s
      const opacity = (0.45 + Math.random() * 0.35).toFixed(2);

      const track = document.createElement("div");
      track.className = "doodle-track";
      track.style.top = `${Math.max(2, Math.min(88, topPct))}%`;
      track.style.animationDuration = `${driftDuration.toFixed(1)}s`;
      track.style.animationDelay = `${startDelay.toFixed(1)}s`;

      const spinner = document.createElement("div");
      spinner.className = `doodle-spin ${spinDir}`;
      spinner.style.width = `${size}px`;
      spinner.style.height = `${size}px`;
      spinner.style.color = color;
      spinner.style.opacity = opacity;
      spinner.style.animationDuration = `${spinDuration.toFixed(1)}s`;
      spinner.innerHTML = svgMarkup;

      track.appendChild(spinner);
      bgDoodles.appendChild(track);
    }
  }

  updateTotalBankCount();
  initBackgroundDoodles();

  // ---------- Audio (optional subtle chimes) ----------
  let audioCtx = null;
  function playTone(type) {
    if (!state.soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      const now = audioCtx.currentTime;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "correct") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.09); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.18); // G5
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.44);
      } else if (type === "wrong") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.setValueAtTime(220, now + 0.14);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.start(now);
        osc.stop(now + 0.38);
      } else if (type === "click") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(620, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.06, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.08);
      }
    } catch {
      // Ignore audio errors on restricted browsers
    }
  }

  // ---------- Helpers ----------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Convert strings like "雨(あめ)が強(つよ)く" into proper HTML <ruby> tags.
   */
  function formatFurigana(text) {
    const escaped = escapeHtml(text || "");
    return escaped.replace(
      /([\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶ]+)\(([\u3040-\u309f\u30a0-\u30ffー]+)\)/g,
      "<ruby>$1<rt>$2</rt></ruby>"
    );
  }

  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function showScreen(name) {
    screenMenu.hidden = name !== "menu";
    screenQuiz.hidden = name !== "quiz";
    screenSummary.hidden = name !== "summary";
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  // ---------- Menu ----------
  function selectLevel(level) {
    state.selectedLevel = level;
    levelButtons.forEach((btn) => {
      const isSelected = btn.dataset.level === level;
      btn.classList.toggle("selected", isSelected);
      btn.setAttribute("aria-checked", String(isSelected));
    });
    playTone("click");
  }

  levelButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectLevel(btn.dataset.level));
  });

  btnStart.addEventListener("click", startGame);
  btnRetry.addEventListener("click", startGame);

  btnHome.addEventListener("click", () => {
    if (state.completedCount > 0 && state.completedCount < TOTAL_QUESTIONS) {
      const ok = window.confirm("要返回主畫面嗎？目前的測驗進度將不會保留。");
      if (!ok) return;
    }
    showScreen("menu");
  });

  btnSummaryHome.addEventListener("click", () => {
    showScreen("menu");
  });

  btnSound.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    btnSound.textContent = state.soundEnabled ? "🔊" : "🔇";
    btnSound.setAttribute("aria-pressed", String(state.soundEnabled));
  });

  // ---------- Game Flow ----------
  function startGame() {
    const bank = window.QUESTION_BANK?.[state.selectedLevel];
    if (!Array.isArray(bank) || bank.length < TOTAL_QUESTIONS) {
      window.alert("題庫載入失敗，請確認 questions-data.js 是否存在。");
      return;
    }

    state.questions = shuffle(bank).slice(0, TOTAL_QUESTIONS);
    state.currentIndex = 0;
    state.completedCount = 0;
    state.placed = [null, null, null, null];
    state.submitted = false;
    state.results = [];

    badgeLevel.textContent = state.selectedLevel;
    badgeLevel.classList.toggle("n2", state.selectedLevel === "N2");
    updateProgress();
    showScreen("quiz");
    renderQuestion();
    playTone("click");
  }

  function updateProgress() {
    progressText.textContent = `已完成 ${state.completedCount}/${TOTAL_QUESTIONS} 題`;
    const pct = (state.completedCount / TOTAL_QUESTIONS) * 100;
    progressFill.style.width = `${pct}%`;
  }

  function getCurrentQuestion() {
    return state.questions[state.currentIndex];
  }

  function renderQuestion() {
    const q = getCurrentQuestion();
    questionNumber.textContent = `第 ${state.currentIndex + 1} 題`;
    resultPanel.hidden = true;
    btnClear.disabled = false;
    btnSubmit.disabled = state.placed.some((v) => v === null);

    // Build sentence with 4 interactive slots
    const parts = q.prompt.split(/(?:＿★＿|＿＿＿)/g);
    sentenceArea.innerHTML = "";
    const firstEmptyIdx = state.placed.findIndex((v) => v === null);

    for (let i = 0; i < 4; i++) {
      if (parts[i] && parts[i].trim()) {
        const span = document.createElement("span");
        span.className = "sentence-chunk";
        span.textContent = parts[i].trim();
        sentenceArea.appendChild(span);
      }

      const slotNum = i + 1;
      const isStar = slotNum === q.starPosition;
      const placedOptionIdx = state.placed[i];

      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "slot-box";
      slot.dataset.slotIndex = String(i);
      if (isStar) slot.classList.add("is-star");
      if (placedOptionIdx !== null) slot.classList.add("filled");
      if (!state.submitted && i === firstEmptyIdx) slot.classList.add("is-next");
      if (state.submitted) {
        slot.classList.add("locked");
        slot.disabled = true;
        if (placedOptionIdx === q.order[i]) {
          slot.classList.add("correct");
        } else {
          slot.classList.add("wrong");
        }
      }

      if (placedOptionIdx !== null) {
        slot.draggable = !state.submitted;
        const numBadge = document.createElement("span");
        numBadge.className = "slot-num-badge";
        numBadge.textContent = String(placedOptionIdx);
        slot.appendChild(numBadge);

        const textNode = document.createElement("span");
        textNode.textContent = q.options[placedOptionIdx - 1];
        slot.appendChild(textNode);

        // Allow dragging placed answers between slots to swap/move
        slot.addEventListener("dragstart", (e) => {
          if (state.submitted) return;
          state.draggedOptionIndex = placedOptionIdx;
          e.dataTransfer.setData("text/plain", String(placedOptionIdx));
          e.dataTransfer.effectAllowed = "move";
        });

        slot.addEventListener("dragend", () => {
          state.draggedOptionIndex = null;
        });
      } else {
        const placeholder = document.createElement("span");
        placeholder.className = "slot-placeholder";
        placeholder.textContent = isStar ? "★" : "＿＿";
        slot.appendChild(placeholder);
      }

      // Click filled slot to return tile to tray
      slot.addEventListener("click", () => {
        if (state.submitted) return;
        if (state.placed[i] !== null) {
          state.placed[i] = null;
          playTone("click");
          renderQuestion();
        }
      });

      // Drag-over & drop onto slot
      slot.addEventListener("dragover", (e) => {
        if (state.submitted || state.draggedOptionIndex === null) return;
        e.preventDefault();
        slot.classList.add("drag-over");
      });

      slot.addEventListener("dragleave", () => {
        slot.classList.remove("drag-over");
      });

      slot.addEventListener("drop", (e) => {
        e.preventDefault();
        slot.classList.remove("drag-over");
        if (state.submitted) return;
        const optIdx = Number(e.dataTransfer.getData("text/plain") || state.draggedOptionIndex);
        if (!optIdx || optIdx < 1 || optIdx > 4) return;
        placeOptionAt(optIdx, i);
      });

      sentenceArea.appendChild(slot);
    }

    if (parts[4] && parts[4].trim()) {
      const endSpan = document.createElement("span");
      endSpan.className = "sentence-chunk";
      endSpan.textContent = parts[4].trim();
      sentenceArea.appendChild(endSpan);
    }

    // Build 4 option tiles
    optionsGrid.innerHTML = "";
    for (let idx = 1; idx <= 4; idx++) {
      const isUsed = state.placed.includes(idx);
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "option-tile";
      tile.draggable = !state.submitted;
      if (isUsed) tile.classList.add("used");
      if (state.submitted) {
        tile.disabled = true;
        if (idx === q.answerIndex) {
          tile.classList.add("is-star-answer");
        }
      }

      const num = document.createElement("span");
      num.className = "option-index";
      num.textContent = String(idx);
      tile.appendChild(num);

      const label = document.createElement("span");
      label.textContent = q.options[idx - 1];
      tile.appendChild(label);

      tile.addEventListener("click", () => {
        if (state.submitted) return;
        if (isUsed) {
          // Clicking a used tile removes it from its slot
          const existingPos = state.placed.indexOf(idx);
          if (existingPos !== -1) state.placed[existingPos] = null;
          playTone("click");
          renderQuestion();
          return;
        }
        const emptyPos = state.placed.findIndex((v) => v === null);
        if (emptyPos !== -1) {
          placeOptionAt(idx, emptyPos);
        }
      });

      tile.addEventListener("dragstart", (e) => {
        if (state.submitted) return;
        state.draggedOptionIndex = idx;
        e.dataTransfer.setData("text/plain", String(idx));
        e.dataTransfer.effectAllowed = "move";
      });

      tile.addEventListener("dragend", () => {
        state.draggedOptionIndex = null;
      });

      optionsGrid.appendChild(tile);
    }

    // If already submitted (re-rendered), re-show explanation panel
    if (state.submitted) {
      renderExplanation();
    }
  }

  function placeOptionAt(optionIndex, slotIndex) {
    const prevSlot = state.placed.indexOf(optionIndex);
    const existingInTarget = state.placed[slotIndex];

    if (prevSlot !== -1) {
      // Swap if dragged from another slot
      state.placed[prevSlot] = existingInTarget;
    }
    state.placed[slotIndex] = optionIndex;
    playTone("click");
    renderQuestion();
  }

  btnClear.addEventListener("click", () => {
    if (state.submitted) return;
    state.placed = [null, null, null, null];
    playTone("click");
    renderQuestion();
  });

  btnSubmit.addEventListener("click", submitAnswer);

  function submitAnswer() {
    if (state.submitted || state.placed.some((v) => v === null)) return;

    const q = getCurrentQuestion();
    const isCorrect = state.placed.every((val, i) => val === q.order[i]);
    const starCorrect = state.placed[q.starPosition - 1] === q.answerIndex;

    state.submitted = true;
    state.completedCount += 1;
    state.results.push({
      question: q,
      placed: state.placed.slice(),
      isCorrect,
      starCorrect,
    });

    updateProgress();
    renderQuestion();
    playTone(isCorrect ? "correct" : "wrong");

    // Smoothly bring explanation into view on smaller screens
    setTimeout(() => {
      resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 80);
  }

  function renderExplanation() {
    const q = getCurrentQuestion();
    const last = state.results[state.results.length - 1];
    const isCorrect = last.isCorrect;

    btnClear.disabled = true;
    btnSubmit.disabled = true;

    resultBanner.className = `result-banner ${isCorrect ? "correct" : "wrong"}`;
    resultIcon.textContent = isCorrect ? "⭕" : "❌";
    resultTitle.textContent = isCorrect ? "答對了！" : "答錯了，看看正確順序吧！";
    resultMeta.textContent = `正確順序：${q.orderText} ／ ★ 答案：${q.answerText}`;

    // Render the 3 Excel fields ONLY after submission
    explainSentence.innerHTML = formatFurigana(q.fullSentence);
    explainTranslation.textContent = q.translation;
    explainGrammar.textContent = q.grammar;
    explainGrammar.classList.toggle("n2", state.selectedLevel === "N2");

    const isLast = state.currentIndex === TOTAL_QUESTIONS - 1;
    btnNext.textContent = isLast ? "查看成績 →" : "下一題 →";
    resultPanel.hidden = false;
  }

  btnNext.addEventListener("click", () => {
    if (!state.submitted) return;
    if (state.currentIndex < TOTAL_QUESTIONS - 1) {
      state.currentIndex += 1;
      state.placed = [null, null, null, null];
      state.submitted = false;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      showSummary();
    }
  });

  // Keyboard convenience: Enter submits when ready, or goes to next after submit
  document.addEventListener("keydown", (e) => {
    if (screenQuiz.hidden) return;
    if (e.key === "Enter") {
      if (!state.submitted && !btnSubmit.disabled) {
        submitAnswer();
      } else if (state.submitted && !resultPanel.hidden) {
        btnNext.click();
      }
    }
  });

  // ---------- Summary ----------
  function showSummary() {
    const correctCount = state.results.filter((r) => r.isCorrect).length;
    const accuracy = Math.round((correctCount / TOTAL_QUESTIONS) * 100);

    summaryLevelBadge.textContent = state.selectedLevel;
    summaryLevelBadge.classList.toggle("n2", state.selectedLevel === "N2");
    summaryScore.textContent = String(correctCount);
    summaryAccuracy.textContent = `正確率 ${accuracy}%`;

    if (correctCount === 10) {
      summaryComment.textContent = "太厲害了！全對滿分！🎉";
    } else if (correctCount >= 8) {
      summaryComment.textContent = "非常優秀！繼續保持這個狀態！";
    } else if (correctCount >= 6) {
      summaryComment.textContent = "表現不錯！再複習錯題會更穩喔！";
    } else {
      summaryComment.textContent = "加油！把文法句型多看幾次一定能進步！";
    }

    reviewList.innerHTML = "";
    state.results.forEach((entry, idx) => {
      const { question: q, placed, isCorrect } = entry;
      const item = document.createElement("div");
      item.className = `review-item ${isCorrect ? "correct" : "wrong"}`;

      const head = document.createElement("div");
      head.className = "review-item-head";

      const status = document.createElement("span");
      status.className = "review-status";
      status.textContent = `第 ${idx + 1} 題　${isCorrect ? "⭕ 答對" : "❌ 答錯"}`;

      const grammar = document.createElement("span");
      grammar.className = `review-grammar ${state.selectedLevel === "N2" ? "n2" : ""}`;
      grammar.textContent = q.grammar;

      head.appendChild(status);
      head.appendChild(grammar);

      const sent = document.createElement("div");
      sent.className = "review-sentence";
      sent.innerHTML = formatFurigana(q.fullSentence);

      const trans = document.createElement("div");
      trans.className = "review-translation";
      trans.textContent = q.translation;

      const detail = document.createElement("div");
      detail.className = "review-answer-detail";
      detail.textContent = isCorrect
        ? `正確順序：${q.orderText} ／ ★ 答案：${q.answerText}`
        : `你的順序：${placed.join(" → ")} ｜ 正確順序：${q.orderText} ／ ★ 答案：${q.answerText}`;

      item.appendChild(head);
      item.appendChild(sent);
      item.appendChild(trans);
      item.appendChild(detail);
      reviewList.appendChild(item);
    });

    showScreen("summary");
  }
})();
