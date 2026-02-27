// ---- Data (edit these to your content) ----
const TECHNIQUES = [
  {
    id: "closed-guard-armbar",
    title: "Closed Guard Armbar",
    category: "submissions",
    level: "beginner",
    duration: "6 min",
    tags: ["closed guard", "armbar", "control"],
    video: "https://www.youtube.com/embed/VIDEO_ID_HERE",
    details: [
      "Break posture first (head down, elbows inside).",
      "Climb your guard high on the back.",
      "Control the far arm + angle your hips.",
      "Pinch knees, thumb up, finish slowly."
    ],
    mistakes: [
      "Trying to swing without breaking posture.",
      "Crossing feet during the finish.",
      "Not controlling the far shoulder line."
    ],
    drill: "3 rounds: posture break → hip angle → armbar entry (no finish), 1 min each side."
  },
  {
    id: "knee-cut-pass",
    title: "Knee Cut Pass (HQ)",
    category: "passing",
    level: "intermediate",
    duration: "8 min",
    tags: ["knee cut", "headquarters", "pressure"],
    video: "https://www.youtube.com/embed/VIDEO_ID_HERE",
    details: [
      "Win inside position: elbow/knee connection.",
      "Crossface + underhook to kill hip movement.",
      "Slice knee across the thigh line, windshield wiper foot.",
      "Settle side control before chasing submissions."
    ],
    mistakes: [
      "Knee cutting with no upper body control.",
      "Letting the bottom player turn in (no crossface).",
      "Rushing to mount before stabilising."
    ],
    drill: "Partner gives light frames. Repeat: HQ → knee cut → side control settle x 10."
  },
  {
    id: "side-control-escape-frames",
    title: "Side Control Escape (Frames → Guard)",
    category: "escapes",
    level: "beginner",
    duration: "7 min",
    tags: ["frames", "hip escape", "recover guard"],
    video: "https://www.youtube.com/embed/VIDEO_ID_HERE",
    details: [
      "Near-side frame on neck, far-side frame on hip.",
      "Bridge to make space, then shrimp.",
      "Insert knee shield, recover guard.",
      "Stay on your side, not flat."
    ],
    mistakes: [
      "Pushing straight with arms (gets collapsed).",
      "Shrimping without first making space.",
      "Staying flat on the back."
    ],
    drill: "30s rounds: partner holds side control 60%. You frame + recover guard."
  },
  {
    id: "scissor-sweep",
    title: "Scissor Sweep",
    category: "guard",
    level: "beginner",
    duration: "5 min",
    tags: ["collar sleeve", "sweep", "base"],
    video: "https://www.youtube.com/embed/VIDEO_ID_HERE",
    details: [
      "Break posture and control sleeve.",
      "Open guard, shin across belly.",
      "Pull them forward, chop the base leg.",
      "Follow to mount or side control."
    ],
    mistakes: [
      "No off-balance before the sweep.",
      "Chopping too low on the leg.",
      "Letting go of sleeve control."
    ],
    drill: "10 reps each side: off-balance → sweep → top settle for 3 seconds."
  }
];

// ---- Helpers ----
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function setYear(){
  const el = $("#year");
  if (el) el.textContent = new Date().getFullYear();
}

function toast(msg){
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { t.hidden = true; }, 1600);
}

function getQueryParam(name){
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

// ---- Index page: render + filters ----
function renderGrid(list){
  const grid = $("#grid");
  if (!grid) return;

  grid.innerHTML = list.map(t => `
    <article class="tech-card" role="button" tabindex="0" data-open="${t.id}">
      <h3>${t.title}</h3>
      <p class="meta">${cap(t.category)} • ${cap(t.level)} • ${t.duration}</p>
      <div class="pills">
        ${t.tags.slice(0,3).map(tag => `<span class="pill">${tag}</span>`).join("")}
      </div>
    </article>
  `).join("");

  // click + keyboard open
  $$(".tech-card").forEach(card => {
    const open = () => {
      const id = card.getAttribute("data-open");
      window.location.href = `technique.html?id=${encodeURIComponent(id)}`;
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") open();
    });
  });
}

function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

function applyFilters(){
  const activeChip = $(".chip.active");
  const cat = activeChip ? activeChip.dataset.filter : "all";
  const level = $("#levelSelect") ? $("#levelSelect").value : "all";
  const q = ($("#searchInput") ? $("#searchInput").value : "").trim().toLowerCase();

  let out = [...TECHNIQUES];

  if (cat !== "all") out = out.filter(t => t.category === cat);
  if (level !== "all") out = out.filter(t => t.level === level);

  if (q){
    out = out.filter(t =>
      t.title.toLowerCase().includes(q) ||
      t.tags.join(" ").toLowerCase().includes(q)
    );
  }

  renderGrid(out);
}

function initIndex(){
  if (!$("#grid")) return;

  renderGrid(TECHNIQUES);
  applyFilters();

  $$(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      $$(".chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      applyFilters();
    });
  });

  $("#levelSelect")?.addEventListener("change", applyFilters);
  $("#searchInput")?.addEventListener("input", applyFilters);

  // mobile nav
  const ham = $(".hamburger");
  const mob = $(".mobile-nav");
  if (ham && mob){
    ham.addEventListener("click", () => {
      const isOpen = !mob.hasAttribute("hidden");
      mob.toggleAttribute("hidden", isOpen);
      ham.setAttribute("aria-expanded", String(!isOpen));
    });
  }

  // small buttons demo
  $$("[data-toast]").forEach(btn => {
    btn.addEventListener("click", () => toast(btn.dataset.toast));
  });
}

// ---- Technique page: render one technique ----
function initTechnique(){
  if (!$("#videoWrap")) return;

  const id = getQueryParam("id");
  const t = TECHNIQUES.find(x => x.id === id) || TECHNIQUES[0];

  $("#title").textContent = t.title;
  $("#meta").textContent = `${cap(t.category)} • ${cap(t.level)} • ${t.duration}`;

  $("#videoWrap").innerHTML = `
    <iframe
      src="${t.video}"
      title="${t.title}"
      loading="lazy"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen>
    </iframe>
  `;

  const tags = $("#tags");
  tags.innerHTML = t.tags.map(tag => `<span class="pill">${tag}</span>`).join("");

  $("#details").innerHTML = t.details.map(x => `<li>${x}</li>`).join("");
  $("#mistakes").innerHTML = t.mistakes.map(x => `<li>${x}</li>`).join("");
  $("#drill").textContent = t.drill;
}

// ---- Boot ----
setYear();
initIndex();
initTechnique();