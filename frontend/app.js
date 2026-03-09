const API = "https://backend.dhekaneshreyas.workers.dev";
const SESSION = "default-user";

async function generate() {
  const input = document.getElementById("input").value.trim();
  if (!input) return;

  const btn = document.getElementById("generateBtn");
  const box = document.getElementById("outputBox");
  btn.disabled = true;
  btn.textContent = "⏳ Generating...";
  box.classList.add("loading");
  document.getElementById("outputEmpty").style.display = "none";
  document.getElementById("summaryText").style.display = "none";
  document.getElementById("copyBtn").style.display = "none";

  try {
    const res = await fetch(`${API}/standup?session=${SESSION}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input }),
    });
    const data = await res.json();

    document.getElementById("summaryText").textContent = data.summary;
    document.getElementById("summaryText").style.display = "block";
    document.getElementById("copyBtn").style.display = "block";
    renderHistory(data.history);
  } catch (e) {
    document.getElementById("summaryText").textContent =
      "Error connecting to worker.";
    document.getElementById("summaryText").style.display = "block";
  } finally {
    btn.disabled = false;
    btn.textContent = "⚡ Generate Standup";
    box.classList.remove("loading");
  }
}

async function loadHistory() {
  try {
    const res = await fetch(`${API}/history?session=${SESSION}`);
    const data = await res.json();
    renderHistory(data.history);
  } catch (e) {}
}

function renderHistory(history) {
  const list = document.getElementById("historyList");
  document.getElementById("countStatus").textContent =
    `${history.length} standup${history.length !== 1 ? "s" : ""} logged`;

  if (!history.length) {
    list.innerHTML = '<div class="history-empty">No standups yet</div>';
    return;
  }

  list.innerHTML = [...history]
    .reverse()
    .map(
      (h) => `
    <div class="history-card" onclick="showSummary(this)" data-summary="${encodeURIComponent(h.summary)}">
      <div class="history-date">${h.date}</div>
      <div class="history-preview">${h.summary}</div>
    </div>
  `,
    )
    .join("");
}

function showSummary(card) {
  const summary = decodeURIComponent(card.dataset.summary);
  document.getElementById("outputEmpty").style.display = "none";
  document.getElementById("summaryText").textContent = summary;
  document.getElementById("summaryText").style.display = "block";
  document.getElementById("copyBtn").style.display = "block";
}

function copySummary() {
  const text = document.getElementById("summaryText").textContent;
  navigator.clipboard.writeText(text);
  const btn = document.getElementById("copyBtn");
  btn.textContent = "copied!";
  setTimeout(() => (btn.textContent = "copy"), 1500);
}

loadHistory();
