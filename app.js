const MENU = ["Rice", "Sambar", "Aloo fry", "Curd", "Papad"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
let pick = 0, api = false;
document.getElementById("menu").innerHTML = MENU.map(m => `<li>${m}</li>`).join("");
const stars = document.getElementById("stars");
stars.innerHTML = [1, 2, 3, 4, 5].map(n => `<button data-n="${n}" aria-label="${n} stars">★</button>`).join("");
stars.onclick = e => { const n = +e.target.dataset.n; if (!n) return; pick = n; [...stars.children].forEach((b, i) => b.classList.toggle("on", i < n)); };
const local = () => JSON.parse(localStorage.getItem("ratings") || "[]");
async function load() {
  try { const r = await fetch("/api/ratings"); if (!r.ok) throw 0; api = true; return await r.json(); }
  catch { api = false; return local(); }
}
async function save(item) {
  if (api) { await fetch("/api/ratings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(item) }); }
  else { const all = local(); all.push(item); localStorage.setItem("ratings", JSON.stringify(all)); }
}
async function render() {
  const all = await load();
  document.getElementById("mode").textContent = api ? "ratings stored on the server" : "ratings stored in this browser";
  document.getElementById("week").innerHTML = DAYS.map(d => {
    const r = all.filter(x => x.day === d), avg = r.length ? r.reduce((s, x) => s + x.stars, 0) / r.length : 0;
    return `<div class="row"><b>${d}</b><div class="bar" style="width:${avg * 18}%"></div><span>${r.length ? avg.toFixed(1) : "–"}</span></div>`;
  }).join("");
}
document.getElementById("send").onclick = async () => {
  if (!pick) { document.getElementById("msg").textContent = "Pick 1 to 5 stars first."; return; }
  const day = DAYS[(new Date().getDay() + 6) % 7];
  await save({ day, stars: pick, note: document.getElementById("note").value.slice(0, 300) });
  document.getElementById("msg").textContent = "Thanks! Your rating was saved."; render();
};
render();
