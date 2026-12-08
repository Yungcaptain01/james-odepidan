// Model data. Only the AUC you reported (~0.89) is used; replace with exact
// per-model values from your R outputs when you have them.
const models = {
  logistic: { label: "Logistic regression", auc: 0.89, note: "A transparent baseline: each marker's effect on risk is easy to read and explain." },
  elastic:  { label: "Elastic net", auc: 0.89, note: "Logistic regression with regularization, which keeps the model stable when markers are correlated." },
  forest:   { label: "Random forest", auc: 0.89, note: "An ensemble of decision trees that can capture non-linear patterns and interactions." }
};
const keys = Object.keys(models);
const accent = "#8ec5ff", dim = "#3a4656";

const note = document.getElementById("modelNote");
const defaultNote = "All three models performed almost identically, so the simpler, more interpretable options are just as useful here.";
note.textContent = defaultNote;

const chance = { id: "chance", afterDraw(c) {
  const y = c.scales.y.getPixelForValue(0.5), a = c.chartArea;
  const x = c.ctx; x.save(); x.setLineDash([5, 5]); x.strokeStyle = "#9aa4b2";
  x.beginPath(); x.moveTo(a.left, y); x.lineTo(a.right, y); x.stroke(); x.restore();
}};

const chart = new Chart(document.getElementById("aucChart"), {
  type: "bar",
  data: { labels: keys.map(k => models[k].label),
          datasets: [{ data: keys.map(k => models[k].auc), backgroundColor: accent, borderRadius: 4 }] },
  options: {
    maintainAspectRatio: false,
    scales: {
      y: { min: 0.5, max: 1, ticks: { color: "#9aa4b2" }, grid: { color: "#2a323e" }, title: { display: true, text: "ROC AUC", color: "#9aa4b2" } },
      x: { ticks: { color: "#e8eaee" }, grid: { display: false } }
    },
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => "AUC " + c.parsed.y.toFixed(2) } } }
  },
  plugins: [chance]
});

// Tabs: highlight one model, or show all
document.querySelectorAll(".tabs button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tabs button").forEach(b => b.setAttribute("aria-selected", b === btn));
    const m = btn.dataset.model;
    chart.data.datasets[0].backgroundColor = keys.map(k => (m === "all" || m === k) ? accent : dim);
    chart.update();
    note.textContent = m === "all" ? defaultNote : models[m].note;
  });
});

// Hide the repo image if it can't load
document.getElementById("ageImg").addEventListener("error", e => e.target.closest("figure").hidden = true);
document.getElementById("year").textContent = new Date().getFullYear();
