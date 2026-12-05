/* ---- Studio settings: replace the phone number (country code + number, digits only) ---- */
const PHONE = "91XXXXXXXXXX";
const $ = (s, c = document) => c.querySelector(s);
const src = (id, w) => `img/p${id}-${w}.webp`;
const set = id => `${src(id, 480)} 480w, ${src(id, 800)} 800w, ${src(id, 1200)} 1200w`;
const waLink = t => `https://wa.me/${PHONE}${t ? "?text=" + encodeURIComponent(t) : ""}`;

/* contact links */
document.querySelectorAll("[data-wa]").forEach(a => {
  a.href = waLink("Hello Pramukh Design Studio, I would like to discuss an interior project.");
  a.target = "_blank"; a.rel = "noopener";
});
document.querySelectorAll("[data-call]").forEach(a => (a.href = "tel:+" + PHONE));
$("#yr").textContent = new Date().getFullYear();

/* mobile menu */
const nav = $("#nav"), burger = $(".burger");
const menu = open => { nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); document.body.style.overflow = open ? "hidden" : ""; };
burger.onclick = () => menu(!nav.classList.contains("open"));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => menu(false)));
addEventListener("keydown", e => e.key === "Escape" && menu(false));

/* hero stage: one slow crossfade through four rooms */
const W = window.WORKS, byId = Object.fromEntries(W.map(w => [w[0], w]));
const heroIds = ["18", "06", "38", "36"];
const stage = $("#stage"), dots = $("#dots"), cap = $("#stageCap");
heroIds.forEach((id, i) => {
  const im = new Image();
  im.src = src(id, 800); im.srcset = set(id); im.sizes = "(min-width:960px) 45vw, 90vw";
  im.alt = byId[id][2]; im.decoding = "async";
  if (i) im.loading = "lazy"; else im.fetchPriority = "high";
  stage.append(im);
  const b = document.createElement("button");
  b.setAttribute("aria-label", "Show " + byId[id][2]);
  b.onclick = () => { show(i); restart(); };
  dots.append(b);
});
let cur = 0, timer;
function show(i) {
  cur = i;
  [...stage.children].forEach((im, k) => im.classList.toggle("on", k === i));
  [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i));
  cap.textContent = byId[heroIds[i]][2];
}
function restart() {
  clearTimeout(timer);
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) timer = setTimeout(() => { show((cur + 1) % heroIds.length); restart(); }, 5200);
}
show(0); restart();

/* gallery */
const cats = [["all", "All"], ["living", "Living and dining"], ["bedroom", "Bedrooms"], ["kitchen", "Kitchens"], ["office", "Offices"], ["commercial", "Salon, retail and hotel"], ["exterior", "Exteriors"], ["details", "Pooja and details"]];
const chips = $("#chips"), grid = $("#grid");
let list = W;
cats.forEach(([k, n], i) => {
  const b = document.createElement("button");
  b.textContent = n; b.role = "tab"; b.setAttribute("aria-selected", !i);
  b.onclick = () => {
    chips.querySelectorAll("button").forEach(x => x.setAttribute("aria-selected", x === b));
    list = k === "all" ? W : W.filter(w => w[1] === k);
    draw();
  };
  chips.append(b);
});
function draw() {
  grid.replaceChildren(...list.map((w, i) => {
    const t = document.createElement("button");
    t.className = "tile"; t.setAttribute("aria-label", "View " + w[2]);
    t.innerHTML = `<img src="${src(w[0], 480)}" srcset="${set(w[0])}" sizes="(min-width:960px) 25vw,(min-width:700px) 33vw,50vw" width="480" height="600" alt="${w[2]}" loading="lazy" decoding="async"><span>${w[2]}</span>`;
    t.onclick = () => openLb(i);
    return t;
  }));
}
draw();

/* lightbox with swipe, arrows and keyboard */
const lb = $("#lb"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
let at = 0;
function view(i) {
  at = (i + list.length) % list.length;
  const w = list[at];
  lbImg.src = src(w[0], 1200); lbImg.alt = w[2]; lbCap.textContent = `${w[2]} (${at + 1}/${list.length})`;
}
function openLb(i) { view(i); lb.showModal(); document.body.style.overflow = "hidden"; }
lb.addEventListener("close", () => (document.body.style.overflow = ""));
$(".x").onclick = () => lb.close();
$(".pv").onclick = () => view(at - 1);
$(".nx").onclick = () => view(at + 1);
lb.addEventListener("keydown", e => { if (e.key === "ArrowLeft") view(at - 1); if (e.key === "ArrowRight") view(at + 1); });
lb.addEventListener("click", e => e.target === lb && lb.close());
let x0 = null;
lb.addEventListener("touchstart", e => (x0 = e.touches[0].clientX), { passive: true });
lb.addEventListener("touchend", e => {
  if (x0 === null) return;
  const d = e.changedTouches[0].clientX - x0; x0 = null;
  if (Math.abs(d) > 50) view(at + (d < 0 ? 1 : -1));
});

/* enquiry form opens WhatsApp with the details filled in */
$("#enq").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const msg = `Hello Pramukh Design Studio,\nName: ${f.get("n")}\nPhone: ${f.get("p")}\nSpace: ${f.get("s")}\n${f.get("m") || ""}`.trim();
  window.open(waLink(msg), "_blank", "noopener");
});
