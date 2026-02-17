// js/admin.js
import { sb } from "./supabaseClient.js";
import { createQuestion, deleteQuestion, fetchQuestions, seedQuestions, exportQuestions, importQuestions } from "./api.js";
import { SEED_QUESTIONS } from "./seedQuestions.js";

const authMsg = document.getElementById("authMsg");
const emailEl = document.getElementById("email");
const passwordEl = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const adminPanel = document.getElementById("adminPanel");
const questionsWrapper = document.getElementById("questionsWrapper");

const difficultyEl = document.getElementById("difficulty");
const questionEl = document.getElementById("question");
const opt0El = document.getElementById("opt0");
const opt1El = document.getElementById("opt1");
const opt2El = document.getElementById("opt2");
const opt3El = document.getElementById("opt3");
const answerIndexEl = document.getElementById("answerIndex");
const explanationEl = document.getElementById("explanation");
const addBtn = document.getElementById("addBtn");
const msgBox = document.getElementById("msgBox");

const seedBtn = document.getElementById("seedBtn");
const exportBtn = document.getElementById("exportBtn");
const importFile = document.getElementById("importFile");
const importBtn = document.getElementById("importBtn");
const seedMsg = document.getElementById("seedMsg");
const listBox = document.getElementById("listBox");

loginBtn.addEventListener("click", login);
logoutBtn.addEventListener("click", () => sb.auth.signOut());
addBtn.addEventListener("click", onAdd);
seedBtn.addEventListener("click", onSeed);
exportBtn.addEventListener("click", onExport);
importBtn.addEventListener("click", onImport);

initAuth();
sb.auth.onAuthStateChange((_e, session) => setAuthState(session));

async function initAuth() {
  const { data } = await sb.auth.getSession();
  setAuthState(data.session);
}
function setAuthState(session) {
  const ok = !!session;
  adminPanel.classList.toggle("hidden", !ok);
  questionsWrapper.classList.toggle("hidden", !ok);
  logoutBtn.classList.toggle("hidden", !ok);
  if (ok) renderList();
  loginBtn.disabled = ok;
  if (ok) {
    authMsg.innerHTML = `<span class="text-green-600 dark:text-green-400 font-medium">✓ Logged in as ${escapeHtml(session.user.email)}</span>`;
  } else {
    authMsg.textContent = "Login to manage questions.";
  }
}
async function login() {
  authMsg.innerHTML = "<span class='text-blue-600 dark:text-blue-400'>Signing in...</span>";
  const { error } = await sb.auth.signInWithPassword({ email: emailEl.value.trim(), password: passwordEl.value });
  if (error) {
    authMsg.innerHTML = `<span class='text-red-600 dark:text-red-400'>❌ Login Failed. Check email/password and that you have admin access.</span>`;
  } else {
    authMsg.innerHTML = "<span class='text-green-600 dark:text-green-400 font-medium'>✓ Logged in successfully!</span>";
  }
}

async function onAdd() {
  try {
    msgBox.innerHTML = "<span class='text-blue-600 dark:text-blue-400'>Adding...</span>";
    const difficulty = difficultyEl.value;
    const question = questionEl.value.trim();
    const options = [opt0El.value.trim(), opt1El.value.trim(), opt2El.value.trim(), opt3El.value.trim()];
    const answer_index = Number(answerIndexEl.value);
    const explanation = explanationEl.value.trim();

    if (!question) return (msgBox.innerHTML = "<span class='text-red-600 dark:text-red-400'>❌ Question is required</span>");
    if (options.some(o => !o)) return (msgBox.innerHTML = "<span class='text-red-600 dark:text-red-400'>❌ All 4 options are required</span>");

    await createQuestion({ difficulty, question, options, answer_index, explanation });
    questionEl.value = opt0El.value = opt1El.value = opt2El.value = opt3El.value = explanationEl.value = "";
    msgBox.innerHTML = "<span class='text-green-600 dark:text-green-400'>✓ Question added successfully!</span>";
    await renderList();
  } catch (e) {
    console.error(e);
    msgBox.innerHTML = "<span class='text-red-600 dark:text-red-400'>❌ Failed. Are you an admin? Check RLS + admin_users setup.</span>";
  }
}

function getDifficultyColor(difficulty) {
  const colors = {
    easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    medium: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    hard: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400"
  };
  return colors[difficulty] || colors.medium;
}

async function renderList() {
  try {
    listBox.innerHTML = '<div class="p-6 text-center text-slate-500 dark:text-slate-400">Loading questions...</div>';
    const questions = await fetchQuestions();
    if (!questions.length) {
      listBox.innerHTML = '<div class="p-6 text-center text-slate-500 dark:text-slate-400">No questions yet. Add your first question above.</div>';
      return;
    }

    const table = document.createElement("div");
    table.className = "overflow-x-auto";
    table.innerHTML = `
      <table class="w-full min-w-[700px] text-left text-sm text-slate-600 dark:text-slate-400">
        <thead class="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase text-slate-500 dark:text-slate-400">
          <tr>
            <th class="px-6 py-4 font-semibold tracking-wider text-slate-900 dark:text-white">Question</th>
            <th class="px-6 py-4 font-semibold tracking-wider text-slate-900 dark:text-white">Difficulty</th>
            <th class="px-6 py-4 font-semibold tracking-wider text-slate-900 dark:text-white">Correct Answer</th>
            <th class="px-6 py-4 text-right font-semibold tracking-wider text-slate-900 dark:text-white">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200 dark:divide-slate-800" id="questionsTbody">
        </tbody>
      </table>
    `;
    listBox.innerHTML = "";
    listBox.appendChild(table);
    const tbody = document.getElementById("questionsTbody");

    questions.forEach((q, idx) => {
      const tr = document.createElement("tr");
      tr.className = "group hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors";
      const answerLetter = ["A", "B", "C", "D"][q.answer_index];
      tr.innerHTML = `
        <td class="px-6 py-4">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <span class="material-symbols-outlined">help</span>
            </div>
            <div class="max-w-md">
              <p class="font-medium text-slate-900 dark:text-white">${escapeHtml(q.question)}</p>
              ${q.explanation ? `<p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${escapeHtml(q.explanation.substring(0, 60))}${q.explanation.length > 60 ? "..." : ""}</p>` : ""}
            </div>
          </div>
        </td>
        <td class="px-6 py-4">
          <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${getDifficultyColor(q.difficulty)}">
            <span class="h-1.5 w-1.5 rounded-full ${q.difficulty === "easy" ? "bg-emerald-500" : q.difficulty === "medium" ? "bg-amber-500" : "bg-red-500"}"></span>
            ${q.difficulty.toUpperCase()}
          </span>
        </td>
        <td class="px-6 py-4">
          <span class="font-medium text-slate-900 dark:text-white">${answerLetter}</span>
          <span class="text-slate-500 dark:text-slate-400 ml-2 text-xs">(${escapeHtml(q.options[q.answer_index]?.substring(0, 30) || "")}${q.options[q.answer_index]?.length > 30 ? "..." : ""})</span>
        </td>
        <td class="px-6 py-4 text-right">
          <div class="flex justify-end gap-2">
            <button class="delete-btn rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:text-slate-500 dark:hover:bg-red-900/20 dark:hover:text-red-500 transition-colors" data-id="${q.id}">
              <span class="material-symbols-outlined text-[20px]">delete</span>
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
      const deleteBtn = tr.querySelector(".delete-btn");
      deleteBtn.addEventListener("click", async () => {
        if (!confirm(`Are you sure you want to delete this question?\n\n"${escapeHtml(q.question)}"`)) return;
        try {
          await deleteQuestion(q.id);
          await renderList();
        } catch (e) {
          console.error(e);
          alert("Delete failed. Are you admin?");
        }
      });
    });
  } catch (e) {
    console.error(e);
    listBox.innerHTML = '<div class="p-6 text-center text-red-600 dark:text-red-400">Error loading questions. Check Supabase config.</div>';
  }
}

async function onSeed() {
  try {
    seedMsg.innerHTML = "<span class='text-blue-600 dark:text-blue-400'>Seeding...</span>";
    await seedQuestions(SEED_QUESTIONS);
    seedMsg.innerHTML = "<span class='text-green-600 dark:text-green-400'>✓ Seeded successfully!</span>";
    await renderList();
  }
  catch (e) {
    console.error(e);
    seedMsg.innerHTML = "<span class='text-red-600 dark:text-red-400'>❌ Seed failed. You must be logged in as admin (RLS).</span>";
  }
}
async function onExport() {
  const questions = await exportQuestions();
  const blob = new Blob([JSON.stringify(questions, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href = url; a.download = "questions-export.json"; a.click(); URL.revokeObjectURL(url);
}
async function onImport() {
  const file = importFile.files?.[0]; if (!file) return;
  try {
    seedMsg.textContent = "Importing...";
    const imported = JSON.parse(await file.text());
    if (!Array.isArray(imported)) throw new Error("Not an array");
    const cleaned = imported.map(q => ({ difficulty: q.difficulty, question: q.question, options: q.options, answer_index: q.answer_index, explanation: q.explanation ?? null }));
    await importQuestions(cleaned);
    seedMsg.textContent = "Imported ✅";
    await renderList();
  } catch (e) {
    console.error(e);
    seedMsg.innerHTML = "<span class='text-red-600 dark:text-red-400'>❌ Import failed. Check JSON format + admin login.</span>";
  } finally { importFile.value = ""; }
}
function escapeHtml(s) { return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"); }
