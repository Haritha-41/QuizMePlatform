// js/analytics.js
import { fetchAttemptsForThisDevice } from "./api.js";

const summaryBox = document.getElementById("summaryBox");
const latestBox = document.getElementById("latestBox");
const avgAccuracyBox = document.getElementById("avgAccuracyBox");
const avgTimeBox = document.getElementById("avgTimeBox");
const attemptsTable = document.getElementById("attemptsTable");

let attempts = [];
init();

async function init() {
  try {
    attempts = await fetchAttemptsForThisDevice();
    renderSummary();
    renderCharts();
    renderAttemptsTable();
  } catch (e) {
    console.error(e);
    summaryBox.innerHTML = '<p class="text-red-600 dark:text-red-400 text-sm pl-1">Error loading attempts. Check Supabase URL/anon key + RLS policies.</p>';
  }
}

function renderSummary() {
  if (!attempts.length) {
    summaryBox.innerHTML = '<p class="text-slate-900 dark:text-white text-3xl font-bold leading-tight pl-1">0</p><p class="text-slate-400 text-xs pl-1">No attempts yet</p>';
    avgAccuracyBox.innerHTML = '<p class="text-slate-900 dark:text-white text-3xl font-bold leading-tight pl-1">0%</p><p class="text-slate-400 text-xs pl-1">-</p>';
    avgTimeBox.innerHTML = '<p class="text-slate-900 dark:text-white text-3xl font-bold leading-tight pl-1">0s</p><p class="text-slate-400 text-xs pl-1">-</p>';
    latestBox.innerHTML = '<p class="text-slate-900 dark:text-white text-3xl font-bold leading-tight pl-1">-</p><p class="text-slate-400 text-xs pl-1">No attempts yet. Go to Quiz and try once.</p>';
    return;
  }

  const totalAttempts = attempts.length;
  const avgAcc = Math.round(attempts.reduce((a, x) => a + x.accuracy, 0) / totalAttempts);
  const avgTime = Math.round(attempts.reduce((a, x) => a + x.time_taken, 0) / totalAttempts);
  const lastDate = attempts.length > 1 ? new Date(attempts[attempts.length - 2].created_at) : null;
  const daysAgo = lastDate ? Math.floor((Date.now() - lastDate.getTime()) / (1000 * 60 * 60 * 24)) : null;

  summaryBox.innerHTML = `<p class="text-slate-900 dark:text-white text-3xl font-bold leading-tight pl-1">${totalAttempts}</p><p class="text-slate-400 text-xs pl-1">${daysAgo !== null ? `Last attempt ${daysAgo} day${daysAgo !== 1 ? "s" : ""} ago` : "Just completed"}</p>`;
  avgAccuracyBox.innerHTML = `<p class="text-slate-900 dark:text-white text-3xl font-bold leading-tight pl-1">${avgAcc}%</p><p class="text-slate-400 text-xs pl-1">Average across all attempts</p>`;
  avgTimeBox.innerHTML = `<p class="text-slate-900 dark:text-white text-3xl font-bold leading-tight pl-1">${avgTime}s</p><p class="text-slate-400 text-xs pl-1">Average duration</p>`;

  const last = attempts[attempts.length - 1];
  const lastDateStr = new Date(last.created_at);
  const timeStr = lastDateStr.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  const dateStr = lastDateStr.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  latestBox.innerHTML = `<p class="text-slate-900 dark:text-white text-3xl font-bold leading-tight pl-1">${last.accuracy}%</p><p class="text-slate-400 text-xs pl-1">${dateStr} at ${timeStr}</p>`;
}

function renderAttemptsTable() {
  if (!attemptsTable) return;

  if (!attempts.length) {
    attemptsTable.innerHTML = '<div class="p-6 text-center text-slate-500 dark:text-slate-400">No attempts yet. Go to Quiz and try once.</div>';
    return;
  }

  const sortedAttempts = [...attempts].reverse();

  let tableHTML = `<table class="w-full text-left border-collapse">
    <thead>
      <tr class="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151c2b]/50">
        <th class="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Date & Time</th>
        <th class="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Duration</th>
        <th class="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Score</th>
        <th class="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Accuracy</th>
        <th class="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</th>
      </tr>
    </thead>
    <tbody class="text-sm">`;

  sortedAttempts.forEach((attempt, idx) => {
    const date = new Date(attempt.created_at);
    const dateStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const timeStr = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    const durationMins = Math.floor(attempt.time_taken / 60);
    const durationSecs = attempt.time_taken % 60;
    const durationStr = durationMins > 0 ? `${durationMins}m ${durationSecs}s` : `${durationSecs}s`;
    const passed = attempt.accuracy >= 70;

    tableHTML += `<tr class="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${idx === sortedAttempts.length - 1 ? "" : "group"}">
      <td class="py-4 px-6 text-slate-700 dark:text-slate-300 font-medium">
        ${dateStr}
        <span class="text-slate-400 block text-xs font-normal">${timeStr}</span>
      </td>
      <td class="py-4 px-6 text-slate-500 dark:text-slate-400">${durationStr}</td>
      <td class="py-4 px-6 text-slate-900 dark:text-white font-bold">${attempt.correct}/${attempt.total}</td>
      <td class="py-4 px-6 text-slate-900 dark:text-white font-bold">${attempt.accuracy}%</td>
      <td class="py-4 px-6">
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${passed ? "bg-green-100 text-green-800 dark:bg-green-500/10 dark:text-green-400 border border-green-200 dark:border-green-500/20" : "bg-red-100 text-red-800 dark:bg-red-500/10 dark:text-red-400 border border-red-200 dark:border-red-500/20"}">
          ${passed ? "Passed" : "Failed"}
        </span>
      </td>
    </tr>`;
  });

  tableHTML += `</tbody></table>`;
  attemptsTable.innerHTML = tableHTML;
}
function renderCharts() {
  if (!attempts.length) {
    const emptyMsg = '<div class="flex items-center justify-center h-64 text-slate-500 dark:text-slate-400">No data available</div>';
    const scoreChartEl = document.getElementById("scoreChart");
    const accuracyChartEl = document.getElementById("accuracyChart");
    const timeChartEl = document.getElementById("timeChart");
    if (scoreChartEl) scoreChartEl.parentElement.innerHTML = emptyMsg;
    if (accuracyChartEl) accuracyChartEl.parentElement.innerHTML = emptyMsg;
    if (timeChartEl) timeChartEl.parentElement.innerHTML = emptyMsg;
    return;
  }

  const labels = attempts.map((_, i) => `#${i + 1}`);
  const scores = attempts.map(a => a.correct);
  const totals = attempts.map(a => a.total);
  const accs = attempts.map(a => a.accuracy);
  const times = attempts.map(a => a.time_taken);

  const isDark = document.documentElement.classList.contains("dark");
  const textColor = isDark ? "#e2e8f0" : "#0f172a";
  const gridColor = isDark ? "#334155" : "#e2e8f0";

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: textColor, font: { family: "Lexend" } }
      },
      tooltip: {
        titleFont: { family: "Lexend" },
        bodyFont: { family: "Lexend" }
      }
    },
    scales: {
      x: {
        ticks: { color: textColor },
        grid: { color: gridColor, opacity: 0.1 }
      },
      y: {
        ticks: { color: textColor },
        grid: { color: gridColor, opacity: 0.1 }
      }
    }
  };

  new Chart(document.getElementById("scoreChart"), {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: "Correct", data: scores, backgroundColor: "#135bec", borderColor: "#135bec" },
        { label: "Total", data: totals, backgroundColor: "#64748b", borderColor: "#64748b" }
      ]
    },
    options: chartOptions
  });

  new Chart(document.getElementById("accuracyChart"), {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Accuracy %",
        data: accs,
        borderColor: "#135bec",
        backgroundColor: "rgba(19,91,236,0.1)",
        tension: 0.4,
        fill: true
      }]
    },
    options: chartOptions
  });

  new Chart(document.getElementById("timeChart"), {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Time Taken (s)",
        data: times,
        borderColor: "#f59e0b",
        backgroundColor: "rgba(245,158,11,0.1)",
        tension: 0.4,
        fill: true
      }]
    },
    options: chartOptions
  });
}
