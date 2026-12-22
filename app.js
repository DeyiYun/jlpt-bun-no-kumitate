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
