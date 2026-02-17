// js/quiz.js
import { fetchQuestions, saveAttempt } from "./api.js";

// --- Elements ---
const qIndexEl = document.getElementById("qIndex");
const qTotalEl = document.getElementById("qTotal");
const qIndexDisplay = document.getElementById("qIndexDisplay");
const qTotalDisplay = document.getElementById("qTotalDisplay");
const timeLeftEl = document.getElementById("timeLeft");
const timeLeftMobile = document.getElementById("timeLeftMobile");
const questionTextEl = document.getElementById("questionText");
const optionsBoxEl = document.getElementById("optionsBox");
const questionNavigator = document.getElementById("questionNavigator");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const flagBtn = document.getElementById("flagBtn");
const submitBtn = document.getElementById("submitBtn");
const startBtn = document.getElementById("startBtn");
const startSection = document.getElementById("startSection");
const questionBox = document.getElementById("questionBox");
const resultBox = document.getElementById("resultBox");
const reviewBox = document.getElementById("reviewBox");
const progressBar = document.getElementById("progressBar");
const progressPercent = document.getElementById("progressPercent");

// --- Constants & State ---
let QUIZ_LEN = 20;
const QUIZ_SECONDS = 45 * 60 + 30;
const DIFFS = ["easy", "medium", "hard"];

let allQuestionsPool = [];
let loadedQuestions = [];
let userResponses = [];
let flaggedIndices = new Set();
let currentIndex = 0;
let currentDifficulty = "easy";
let timerId = null;
let timeLeft = QUIZ_SECONDS;

// --- Event Listeners ---
if (startBtn) startBtn.addEventListener("click", startQuiz);
if (submitBtn) submitBtn.addEventListener("click", () => finishQuiz(false));
if (prevBtn) prevBtn.addEventListener("click", () => navigate(-1));
if (nextBtn) nextBtn.addEventListener("click", () => handleNext());
if (flagBtn) flagBtn.addEventListener("click", toggleFlag);

// Auto-start
// Auto-start removed to allow user to click start
// startQuiz();

// --- Core Logic ---

async function startQuiz() {
  console.log("Starting quiz...");
  try {
    // UI Reset
    if (startBtn) startBtn.disabled = true;
    if (startSection) startSection.classList.add("hidden");
    if (questionBox) questionBox.classList.remove("hidden");
    if (resultBox) resultBox.classList.add("hidden");
    if (reviewBox) reviewBox.classList.add("hidden");

    // Data Reset
    loadedQuestions = [];
    userResponses = [];
    flaggedIndices.clear();
    currentIndex = 0;
    currentDifficulty = "easy";
    timeLeft = QUIZ_SECONDS;

    // Timer
    updateTimerUI();
    if (timerId) clearInterval(timerId);
    timerId = setInterval(() => {
      timeLeft--;
      updateTimerUI();
      if (timeLeft <= 0) finishQuiz(true);
    }, 1000);

    // Initial Fetch
    console.log("Fetching questions...");
    allQuestionsPool = await fetchQuestions();
    console.log("Fetched:", allQuestionsPool ? allQuestionsPool.length : 0);

    if (!allQuestionsPool || allQuestionsPool.length === 0) {
      if (questionTextEl) questionTextEl.textContent = "No questions found in database. Please seed the database.";
      // Re-enable start button if no questions
      if (startBtn) startBtn.disabled = false;
      return;
    }

    // Dynamic Quiz Length
    QUIZ_LEN = Math.min(20, allQuestionsPool.length);

    // Update Totals UI immediately
    if (qTotalEl) qTotalEl.textContent = QUIZ_LEN;
    if (qTotalDisplay) qTotalDisplay.textContent = QUIZ_LEN;

    // Load first question
    loadNewQuestion();
    renderApp();
  } catch (error) {
    console.error("Failed to start quiz:", error);
    if (questionTextEl) questionTextEl.textContent = "Error starting quiz: " + error.message;
    if (startBtn) startBtn.disabled = false;
  }
}

function loadNewQuestion() {
  const loadedIds = new Set(loadedQuestions.map(q => q.id));

  // Try to find one with current difficulty
  let pool = allQuestionsPool.filter(q => q.difficulty === currentDifficulty && !loadedIds.has(q.id));

  // Fallback
  if (pool.length === 0) {
    pool = allQuestionsPool.filter(q => !loadedIds.has(q.id));
  }

  if (pool.length === 0) {
    return false;
  }

  const randomQ = pool[Math.floor(Math.random() * pool.length)];
  loadedQuestions.push(randomQ);
  return true;
}

function renderApp() {
  if (loadedQuestions.length === 0) return;

  const q = loadedQuestions[currentIndex];
  const response = userResponses[currentIndex];

  // -- Update Text & Counts --
  if (qIndexEl) qIndexEl.textContent = currentIndex + 1;
  if (qTotalEl) qTotalEl.textContent = QUIZ_LEN;
  if (qIndexDisplay) qIndexDisplay.textContent = currentIndex + 1;
  if (qTotalDisplay) qTotalDisplay.textContent = QUIZ_LEN;

  // Progress
  const answeredCount = userResponses.filter(r => r !== undefined).length;
  const progressVal = Math.round((answeredCount / QUIZ_LEN) * 100);
  if (progressBar) progressBar.style.width = `${progressVal}%`;
  if (progressPercent) progressPercent.textContent = `${progressVal}%`;

  // Question Text
  if (questionTextEl) questionTextEl.textContent = q.question;

  // -- Options --
  if (optionsBoxEl) {
    optionsBoxEl.innerHTML = "";
    const letters = ["A", "B", "C", "D"];

    q.options.forEach((opt, idx) => {
      const isSelected = (response && response.user_index === idx);
      const isLocked = (currentIndex < loadedQuestions.length - 1);

      const label = document.createElement("label");
      let baseClass = "group relative flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ";
      if (isSelected) {
        baseClass += "border-primary bg-blue-50/30 dark:bg-blue-900/10 ";
      } else {
        baseClass += "border-gray-200 dark:border-gray-700 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 hover:border-blue-200 dark:hover:border-blue-800 ";
      }
      if (isLocked) baseClass += "opacity-80 cursor-not-allowed ";

      label.className = baseClass;

      label.innerHTML = `
        <input class="peer sr-only" name="q_${q.id}" type="radio" value="${idx}" ${isSelected ? "checked" : ""} ${isLocked ? "disabled" : ""}/>
        <div class="flex items-center justify-center w-8 h-8 rounded-full border-2 ${isSelected ? "border-primary bg-primary text-white" : "border-gray-300 dark:border-gray-600 text-transparent"} mr-4 transition-all">
          <span class="text-sm font-bold ${isSelected ? "" : "text-gray-400"}">${letters[idx]}</span>
        </div>
        <span class="flex-1 text-base md:text-lg ${isSelected ? "text-gray-900 dark:text-white font-medium" : "text-gray-700 dark:text-gray-200"}">${escapeHtml(opt)}</span>
        ${isSelected ? `<span class="material-symbols-outlined text-primary text-2xl animate-pulse ml-2">check_circle</span>` : ""}
      `;

      if (!isLocked) {
        label.addEventListener("click", () => selectOption(idx));
      }
      optionsBoxEl.appendChild(label);
    });
  }

  // -- Navigation Buttons --
  if (prevBtn) {
    prevBtn.disabled = (currentIndex === 0);
    prevBtn.classList.toggle("opacity-50", currentIndex === 0);
  }

  if (nextBtn) {
    const isLast = (currentIndex === QUIZ_LEN - 1);
    nextBtn.innerHTML = isLast ? `Submit Quiz <span class="material-symbols-outlined">check</span>` : `Next Question <span class="material-symbols-outlined">arrow_forward</span>`;
  }

  // -- Sidebar --
  renderSidebar();

  // -- Flag Button --
  if (flagBtn) {
    const isFlagged = flaggedIndices.has(currentIndex);
    flagBtn.innerHTML = `
      <span class="material-symbols-outlined text-lg">${isFlagged ? "flag_circle" : "flag"}</span>
      ${isFlagged ? "Unflag" : "Flag for Review"}
    `;
    flagBtn.className = isFlagged
      ? "flex items-center gap-1.5 text-sm font-medium text-white bg-amber-500 hover:bg-amber-600 px-3 py-1.5 rounded-lg transition-colors"
      : "flex items-center gap-1.5 text-sm font-medium text-amber-600 dark:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 px-3 py-1.5 rounded-lg transition-colors";
  }
}

function selectOption(idx) {
  if (currentIndex < loadedQuestions.length - 1) return;

  const q = loadedQuestions[currentIndex];
  const isCorrect = (idx === q.answer_index);

  userResponses[currentIndex] = {
    question_id: q.id,
    question: q.question,
    options: q.options,
    user_index: idx,
    answer_index: q.answer_index,
    is_correct: isCorrect,
    difficulty: q.difficulty,
    explanation: q.explanation
  };

  renderApp();
}

function handleNext() {
  if (!userResponses[currentIndex]) {
    alert("Please select an answer before proceeding.");
    return;
  }

  const lastResponse = userResponses[currentIndex];
  currentDifficulty = adjustDifficulty(currentDifficulty, lastResponse.is_correct);

  if (currentIndex === QUIZ_LEN - 1) {
    finishQuiz(true);
    return;
  }

  if (currentIndex === loadedQuestions.length - 1) {
    const success = loadNewQuestion();
    if (!success) {
      finishQuiz(true);
      return;
    }
  }

  currentIndex++;
  renderApp();
}

function navigate(direction) {
  const newIndex = currentIndex + direction;
  if (newIndex >= 0 && newIndex < loadedQuestions.length) {
    currentIndex = newIndex;
    renderApp();
  }
}

function toggleFlag() {
  if (flaggedIndices.has(currentIndex)) {
    flaggedIndices.delete(currentIndex);
  } else {
    flaggedIndices.add(currentIndex);
  }
  renderApp();
}

function renderSidebar() {
  if (!questionNavigator) return;
  let html = "";

  for (let i = 0; i < QUIZ_LEN; i++) {
    const isCurrent = (i === currentIndex);
    const isAnswered = (userResponses[i] !== undefined);
    const isFlagged = flaggedIndices.has(i);
    const isVisited = (i < loadedQuestions.length);

    let classes = "aspect-square flex items-center justify-center rounded-lg font-medium transition-all relative ";

    if (isCurrent) {
      classes += "bg-primary text-white ring-4 ring-blue-100 dark:ring-blue-900 shadow-md transform scale-105 font-bold ";
    } else if (isAnswered) {
      classes += "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:ring-2 ring-green-500/50 ";
    } else if (isVisited) {
      classes += "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 ";
    } else {
      classes += "bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed ";
    }

    const flagHtml = isFlagged ? `<span class="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full"></span>` : "";

    let content = (i + 1);
    // Only show check if answered AND NOT current (to allow seeing the number for the current one)
    if (isAnswered && !isCurrent) {
      content = `<span class="material-symbols-outlined text-lg">check</span>`;
    }

    html += `<button onclick="window.jumpTo(${i})" class="${classes}" ${!isVisited ? "disabled" : ""}>
      ${content}
      ${flagHtml}
    </button>`;
  }

  questionNavigator.innerHTML = html;
}

window.jumpTo = function (idx) {
  if (idx >= 0 && idx < loadedQuestions.length) {
    currentIndex = idx;
    renderApp();
  }
};

async function finishQuiz(auto) {
  clearInterval(timerId);
  if (submitBtn) submitBtn.disabled = true;

  const total = userResponses.length;
  const correctCount = userResponses.filter(r => r && r.is_correct).length;
  const accuracy = total ? Math.round((correctCount / total) * 100) : 0;
  const timeTaken = QUIZ_SECONDS - timeLeft;

  if (questionBox) questionBox.classList.add("hidden");
  if (startSection) startSection.classList.add("hidden");
  if (resultBox) resultBox.classList.remove("hidden");

  let attemptId = "local-only";
  try {
    attemptId = await saveAttempt({
      total,
      correct: correctCount,
      accuracy,
      time_taken: timeTaken,
      answers: userResponses
    });
  } catch (e) {
    console.error("Save failed", e);
  }

  if (resultBox) {
    resultBox.innerHTML = `
      <div class="flex flex-col gap-6 text-center py-10">
        <div class="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <span class="material-symbols-outlined text-4xl">emoji_events</span>
        </div>
        <h2 class="text-3xl font-bold text-gray-900 dark:text-white">Quiz Completed!</h2>
        <div class="grid grid-cols-3 gap-4 max-w-lg mx-auto w-full">
          <div class="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div class="text-sm text-gray-500 dark:text-gray-400">Score</div>
            <div class="text-2xl font-bold text-gray-900 dark:text-white">${correctCount}/${total}</div>
          </div>
          <div class="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div class="text-sm text-gray-500 dark:text-gray-400">Accuracy</div>
            <div class="text-2xl font-bold text-gray-900 dark:text-white">${accuracy}%</div>
          </div>
          <div class="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div class="text-sm text-gray-500 dark:text-gray-400">Time</div>
            <div class="text-2xl font-bold text-gray-900 dark:text-white">${formatTime(timeTaken)}</div>
          </div>
        </div>
        <div class="flex justify-center gap-4 mt-8">
          <a href="index.html" class="px-6 py-3 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-bold hover:bg-gray-50 dark:hover:bg-gray-800">
            Try Again
          </a>
          <a href="analytics.html" class="px-6 py-3 rounded-lg bg-primary hover:bg-blue-600 text-white font-bold shadow-lg shadow-blue-500/30">
            View Analytics
          </a>
        </div>
      </div>
    `;
  }
}

function escapeHtml(s) { return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"); }
function formatTime(seconds) {
  const mins = Math.floor(Math.max(0, seconds) / 60);
  const secs = Math.max(0, seconds) % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
function updateTimerUI() {
  const t = formatTime(timeLeft);
  if (timeLeftEl) timeLeftEl.textContent = t;
  if (timeLeftMobile) timeLeftMobile.textContent = t;
}
function adjustDifficulty(diff, isCorrect) {
  let i = DIFFS.indexOf(diff);
  if (i < 0) i = 0;
  i = isCorrect ? Math.min(DIFFS.length - 1, i + 1) : Math.max(0, i - 1);
  return DIFFS[i];
}
