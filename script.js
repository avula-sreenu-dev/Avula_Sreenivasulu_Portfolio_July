// Database definition mapping project information
const PROJECTS_DATABASE = [
  {
    id: "voxa",
    title: "Voxa — AI Voice Assistant",
    tags: "#HTML #JavaScript #WebRTC",
    desc: "An AI voice assistant PWA built with zero build tools, using the Web Speech API for recognition and synthesis, with an LLM backend for conversational memory.",
    tech: ["HTML5", "CSS3", "Vanilla JS", "Web Speech API"],
    accuracy: "v1.6.0",
    visuals: [],
    installation: "git clone https://github.com/avula-sreenu-dev/Voxa.git\ncd Voxa\nopen index.html",
    files: {
      "index.html": "<!-- Voxa app shell -->\n<!DOCTYPE html>\n<html>\n  <body>\n    <div id=\"app\"></div>\n    <script src=\"app.js\"></script>\n  </body>\n</html>",
      "app.js": `// Voxa Speech Initialization Engine\nconst SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;\nif (SpeechRecognition) {\n  const recognition = new SpeechRecognition();\n  recognition.continuous = false;\n  recognition.onresult = (event) => {\n    const command = event.results[0][0].transcript;\n    console.log("Voice command:", command);\n  };\n}`,
      "sw.js": "// Service worker — network-first caching strategy (v3)",
      "manifest.json": "{\n  \"name\": \"Voxa\",\n  \"display\": \"standalone\"\n}"
    }
  },
  {
    id: "emotion_recognition",
    title: "Emotion Recognition Detector",
    tags: "#Python #OpenCV #DeepLearning",
    desc: "A CNN + BiLSTM pipeline with attention blocks for facial emotion recognition across video sequences, using MediaPipe for face detection.",
    tech: ["Python", "OpenCV", "Keras", "TensorFlow", "MediaPipe"],
    accuracy: "92.1% Accuracy",
    visuals: [],
    installation: "git clone https://github.com/avula-sreenu-dev/emotion_recognition.git\npip install -r requirements.txt\npython main.py",
    files: {
      "main.py": "# Core runtime entry point",
      "model.py": `import cv2\n\nface_cascade = cv2.CascadeClassifier('haarcascade_frontalface_default.xml')\n\ndef process_frame(frame):\n    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)\n    return face_cascade.detectMultiScale(gray, 1.3, 5)`,
      "requirements.txt": "opencv-python\ntensorflow\nnumpy\nmediapipe"
    }
  },
  {
    id: "face_attendance",
    title: "Face Attendance Verification Engine",
    tags: "#InsightFace #ArcFace #Python",
    desc: "Automated attendance verification using ArcFace facial embeddings for high-precision identity matching.",
    tech: ["Python", "InsightFace", "ArcFace", "NumPy"],
    accuracy: "98.9% Verification Accuracy",
    visuals: [],
    installation: "git clone https://github.com/avula-sreenu-dev/face-attendance-verification.git\npip install insightface\npython verify.py",
    files: {
      "verify.py": `import insightface\n\nmodel = insightface.app.FaceAnalysis(name='buffalo_l')\nmodel.prepare(ctx_id=0, det_size=(640, 640))`,
      "database.sql": "-- Student attendance record schema"
    }
  },
  {
    id: "kisan_saathi",
    title: "Kisan-Saathi Operational Suite",
    tags: "#TypeScript #NextJS #AgriTech",
    desc: "An agricultural supply-chain monitoring dashboard for tracking decentralized crop distribution networks.",
    tech: ["TypeScript", "React", "NodeJS", "MongoDB"],
    accuracy: "94.0% Logistics Precision",
    visuals: [],
    installation: "git clone https://github.com/avula-sreenu-dev/Kisan-Saathi.git\nnpm install\nnpm run dev",
    files: {
      "index.ts": `export const calculateYieldForecast = (soilMetrics: number[]) => {\n  return soilMetrics.reduce((acc, curr) => acc + curr, 0) / soilMetrics.length;\n};`,
      "package.json": "{\n  \"name\": \"kisan-saathi\",\n  \"version\": \"1.0.0\"\n}"
    }
  }
];

document.addEventListener("DOMContentLoaded", () => {
  const CONFIG = (typeof SITE_CONFIG !== "undefined") ? SITE_CONFIG : null;
  let activeMap = null;
  let fullscreenMap = null;

  /* =========================================================
     1. CURATED PROJECT GRID
  ========================================================= */
  const curatedGrid = document.getElementById("curatedProjectsGrid");
  if (curatedGrid) {
    PROJECTS_DATABASE.forEach(proj => {
      const card = document.createElement("div");
      card.className = "bento-card";
      card.dataset.id = proj.id;
      card.innerHTML = `
        <div class="bento-info">
          <h3>${proj.title}</h3>
          <div class="bento-tags">${proj.tags}</div>
          <p>${proj.desc.substring(0, 110)}...</p>
        </div>
        <div class="bento-asset-side">
          <a href="https://github.com/avula-sreenu-dev" target="_blank" class="bento-git-link" aria-label="View on GitHub"><i class="fab fa-github"></i></a>
        </div>
      `;
      curatedGrid.appendChild(card);
    });
  }

  /* =========================================================
     2. GITHUB-LITE SPA DASHBOARD (repo list, file tree, tabs)
  ========================================================= */
  const dashboard = document.getElementById("projectDashboardSpa");
  const sidebarList = document.getElementById("spaRepoSelectorList");
  const fileTreeList = document.getElementById("spaFileTreeList");
  const tabBar = document.getElementById("spaTabBar");
  const tabReadme = document.getElementById("spaTabReadme");
  const tabFile = document.getElementById("spaTabFile");

  let openTabs = []; // filenames currently open, README always implicit

  const renderTabs = (activeKey) => {
    tabBar.innerHTML = `<button class="spa-tab ${activeKey === "readme" ? "active" : ""}" data-tab="readme"><i class="fas fa-book-open"></i> README.md</button>`;
    openTabs.forEach(name => {
      const btn = document.createElement("button");
      btn.className = `spa-tab ${activeKey === name ? "active" : ""}`;
      btn.dataset.tab = name;
      btn.innerHTML = `<i class="fas fa-file-code"></i> ${name}`;
      tabBar.appendChild(btn);
    });
  };

  const showTab = (key, data) => {
    document.querySelectorAll(".spa-tab").forEach(t => t.classList.toggle("active", t.dataset.tab === key));
    if (key === "readme") {
      tabReadme.style.display = "block";
      tabFile.style.display = "none";
    } else {
      tabReadme.style.display = "none";
      tabFile.style.display = "block";
      document.getElementById("spaActiveFileName").textContent = key;
      document.getElementById("spaSourceCodeDisplay").textContent = data.files[key] || "// empty file";
    }
  };

  const openProjectInDashboard = (id) => {
    const data = PROJECTS_DATABASE.find(p => p.id === id);
    if (!data) return;
    openTabs = [];

    document.getElementById("spaRepoName").textContent = id;
    document.getElementById("spaProjectTitle").textContent = data.title;
    document.getElementById("spaProjectDesc").textContent = data.desc;
    document.getElementById("spaAccuracyValue").textContent = data.accuracy;
    document.getElementById("spaInstallationCode").textContent = data.installation;

    const badgeBox = document.getElementById("spaTechStackContainer");
    badgeBox.innerHTML = "";
    data.tech.forEach(t => { badgeBox.innerHTML += `<span class="tech-badge">${t}</span>`; });

    const visualsBox = document.getElementById("spaProjectVisuals");
    visualsBox.innerHTML = "";
    (data.visuals || []).forEach(src => { visualsBox.innerHTML += `<img src="${src}" alt="${data.title} preview" loading="lazy" />`; });

    // File tree
    fileTreeList.innerHTML = "";
    Object.keys(data.files).forEach(filename => {
      const li = document.createElement("li");
      li.innerHTML = `<i class="fas fa-file-code"></i> ${filename}`;
      li.addEventListener("click", () => {
        if (!openTabs.includes(filename)) openTabs.push(filename);
        renderTabs(filename);
        showTab(filename, data);
      });
      fileTreeList.appendChild(li);
    });

    renderTabs("readme");
    showTab("readme", data);

    document.querySelectorAll("#spaRepoSelectorList li").forEach(li => li.classList.toggle("active", li.dataset.id === id));
    dashboard.classList.add("open");
  };

  if (sidebarList) {
    PROJECTS_DATABASE.forEach(p => {
      const li = document.createElement("li");
      li.dataset.id = p.id;
      li.innerHTML = `<i class="fas fa-folder"></i> ${p.id}`;
      li.addEventListener("click", () => openProjectInDashboard(p.id));
      sidebarList.appendChild(li);
    });
  }

  tabBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".spa-tab");
    if (!btn) return;
    const key = btn.dataset.tab;
    const currentId = document.getElementById("spaRepoName").textContent;
    const data = PROJECTS_DATABASE.find(p => p.id === currentId);
    renderTabs(key);
    showTab(key, data);
  });

  document.getElementById("triggerDashboardBtn").addEventListener("click", () => openProjectInDashboard(PROJECTS_DATABASE[0].id));
  document.getElementById("navProjectsLink").addEventListener("click", (e) => {
    e.preventDefault();
    openProjectInDashboard(PROJECTS_DATABASE[0].id);
  });

  curatedGrid?.addEventListener("click", (e) => {
    const card = e.target.closest(".bento-card");
    if (!card || e.target.closest(".bento-git-link")) return;
    openProjectInDashboard(card.dataset.id);
  });

  document.getElementById("closeDashboardBtn").addEventListener("click", () => dashboard.classList.remove("open"));

  const workspaceContainer = document.getElementById("workspaceThemeContainer");
  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    const btn = document.getElementById("themeToggleBtn");
    if (workspaceContainer.classList.contains("theme-dark")) {
      workspaceContainer.classList.replace("theme-dark", "theme-light");
      btn.innerHTML = `<i class="fas fa-sun"></i>`;
    } else {
      workspaceContainer.classList.replace("theme-light", "theme-dark");
      btn.innerHTML = `<i class="fas fa-moon"></i>`;
    }
  });

  document.getElementById("spaDownloadZipBtn").addEventListener("click", async () => {
    const currentId = document.getElementById("spaRepoName").textContent;
    const currentProj = PROJECTS_DATABASE.find(p => p.id === currentId);
    if (!currentProj) return;
    const zip = new JSZip();
    Object.keys(currentProj.files).forEach(filename => zip.file(filename, currentProj.files[filename]));
    zip.file("README.md", `# ${currentProj.title}\n\n${currentProj.desc}\n\n## Installation\n\`\`\`bash\n${currentProj.installation}\n\`\`\``);
    const blob = await zip.generateAsync({ type: "blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${currentId}-main-source.zip`;
    link.click();
  });

  /* =========================================================
     3. LIVE TELEMETRY MAP (owner pin + visitor pin)
  ========================================================= */
  const ownerCoordinates = CONFIG ? [CONFIG.location.lat, CONFIG.location.lng] : [16.4737, 80.6362];
  const ownerLabel = CONFIG ? CONFIG.location.label : "VIT-AP University, Amaravati";

  const loadMappingTelemetry = async () => {
    let visitorCoordinates = [20.5937, 78.9629]; // India-wide fallback
    let visitorLabel = "Remote Node Connection (You)";

    try {
      const res = await fetch("https://ipapi.co/json/");
      const data = await res.json();
      if (data.latitude && data.longitude) {
        visitorCoordinates = [data.latitude, data.longitude];
        const place = [data.city, data.country_name].filter(Boolean).join(", ");
        if (place) visitorLabel = `Visitor from ${place}`;
      }
    } catch (e) { console.warn("Visitor geolocation unavailable, using default region."); }

    activeMap = L.map('liveTelemetryMap', { zoomControl: false }).setView(ownerCoordinates, 4);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(activeMap);
    L.marker(ownerCoordinates).addTo(activeMap).bindPopup(`<b>Sreenivasulu (Host)</b><br>${ownerLabel}`).openPopup();
    L.marker(visitorCoordinates).addTo(activeMap).bindPopup(`<b>${visitorLabel}</b>`);
    L.polyline([ownerCoordinates, visitorCoordinates], { color: '#00d2ff', weight: 2, dashArray: '5, 10' }).addTo(activeMap);
  };
  setTimeout(loadMappingTelemetry, 500);

  const fullOverlay = document.getElementById("mapFullscreenOverlay");
  document.getElementById("expandMapBtn").addEventListener("click", () => {
    fullOverlay.classList.add("open");
    setTimeout(() => {
      fullscreenMap = L.map('fullscreenMapContainer').setView(ownerCoordinates, 5);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(fullscreenMap);
      L.marker(ownerCoordinates).addTo(fullscreenMap).bindPopup(ownerLabel).openPopup();
      fullscreenMap.invalidateSize();
    }, 200);
  });
  document.getElementById("minimizeMapBtn").addEventListener("click", () => {
    fullOverlay.classList.remove("open");
    if (fullscreenMap) { fullscreenMap.remove(); fullscreenMap = null; }
  });

  /* =========================================================
     4. CONTACT FORM — Firebase Firestore (private inbox) with
        graceful mailto fallback if Firebase isn't configured yet
  ========================================================= */
  let db = null;
  const firebaseReady = CONFIG && CONFIG.firebaseConfig && !CONFIG.firebaseConfig.apiKey.startsWith("REPLACE_WITH");
  if (firebaseReady && typeof firebase !== "undefined") {
    try {
      firebase.initializeApp(CONFIG.firebaseConfig);
      db = firebase.firestore();
    } catch (e) { console.warn("Firebase init failed, falling back to email.", e); }
  }

  const form = document.getElementById("portfolioContactForm");
  const formStatus = document.getElementById("formStatus");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector(".submit-btn");
    const name = document.getElementById("form_name").value.trim();
    const email = document.getElementById("form_email").value.trim();
    const phone = document.getElementById("form_phone").value.trim();
    const message = document.getElementById("form_message").value.trim();

    submitBtn.disabled = true;
    formStatus.textContent = "Sending...";
    formStatus.className = "form-status";

    if (db) {
      try {
        await db.collection("messages").add({
          name, email, phone, message,
          status: "unread",
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        formStatus.textContent = "Message sent — Sreenivasulu will get back to you soon.";
        formStatus.className = "form-status success";
        form.reset();
      } catch (err) {
        console.error(err);
        formStatus.textContent = "Couldn't send right now — please try the email link in the footer instead.";
        formStatus.className = "form-status error";
      }
    } else {
      // Fallback: open the visitor's email client instead of failing silently
      const to = CONFIG ? CONFIG.fallbackEmail : "";
      const subject = encodeURIComponent(`Portfolio contact from ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email}${phone ? ", " + phone : ""})`);
      window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
      formStatus.textContent = "Opening your email client to send this...";
      formStatus.className = "form-status";
    }
    submitBtn.disabled = false;
  });

  /* =========================================================
     5. SCROLL-DRIVEN SIGNAL RAIL + NAV SCROLLSPY
  ========================================================= */
  const sections = Array.from(document.querySelectorAll(".section"));
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const signalNodes = Array.from(document.querySelectorAll(".signal-node"));
  const signalFill = document.getElementById("signalFill");

  const setActiveSection = (id) => {
    navLinks.forEach(l => l.classList.toggle("active", l.dataset.section === id));
    signalNodes.forEach(n => n.classList.toggle("active", n.dataset.target === id));
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) setActiveSection(entry.target.id);
    });
  }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
  sections.forEach(s => sectionObserver.observe(s));

  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    signalFill.style.height = pct + "%";

    const backToTop = document.getElementById("backToTop");
    backToTop.classList.toggle("show", scrollTop > 500);
  }, { passive: true });

  signalNodes.forEach(node => {
    node.addEventListener("click", () => {
      document.getElementById(node.dataset.target)?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.getElementById("backToTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* =========================================================
     6. SCROLL REVEAL ANIMATIONS
  ========================================================= */
  const revealTargets = document.querySelectorAll("[data-reveal]");
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.revealDelay || 0;
        entry.target.style.setProperty("--reveal-delay", `${delay}ms`);
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealTargets.forEach(el => revealObserver.observe(el));

  /* =========================================================
     7. ANIMATED STAT COUNTERS
  ========================================================= */
  const statEls = document.querySelectorAll(".stat-value");
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { animateCount(entry.target); statObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.5 });
  statEls.forEach(el => statObserver.observe(el));

  /* =========================================================
     8. MOUSE-REACTIVE AMBIENT GLOWS
  ========================================================= */
  const glow1 = document.querySelector(".glow-1");
  const glow2 = document.querySelector(".glow-2");
  window.addEventListener("mousemove", (e) => {
    const xPct = (e.clientX / window.innerWidth - 0.5) * 40;
    const yPct = (e.clientY / window.innerHeight - 0.5) * 40;
    if (glow1) glow1.style.transform = `translate(${xPct}px, ${yPct}px)`;
    if (glow2) glow2.style.transform = `translate(${-xPct}px, ${-yPct}px)`;
  });

  /* =========================================================
     9. PARTICLE CANVAS
  ========================================================= */
  const canvas = document.getElementById("particleCanvas");
  const ctx = canvas.getContext("2d");
  let particlesArray = [];

  const resizeCanvas = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 1.8 + 1.2;
      this.speedX = Math.random() * 0.5 - 0.25;
      this.speedY = Math.random() * 0.5 - 0.25;
    }
    update() {
      this.x += this.speedX; this.y += this.speedY;
      if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
      if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
    }
    draw() {
      ctx.fillStyle = "rgba(0, 210, 255, 0.75)";
      ctx.shadowColor = "rgba(0, 210, 255, 0.8)";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  for (let i = 0; i < 90; i++) particlesArray.push(new Particle());

  const LINK_DIST = 130;
  const drawLinks = () => {
    for (let i = 0; i < particlesArray.length; i++) {
      for (let j = i + 1; j < particlesArray.length; j++) {
        const a = particlesArray[i], b = particlesArray[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DIST) {
          ctx.strokeStyle = `rgba(0, 210, 255, ${0.18 * (1 - dist / LINK_DIST)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
  };

  const animateParticles = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawLinks();
    particlesArray.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
  };
  animateParticles();

  /* =========================================================
     10. NAV / HAMBURGER / SMOOTH SCROLL
  ========================================================= */
  const navMenu = document.querySelector(".nav-menu");
  const hamburger = document.querySelector(".hamburger");
  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    navMenu.classList.toggle("active");
  });

  document.querySelectorAll('.nav-link:not(#navProjectsLink)').forEach(link => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      hamburger.classList.remove("active");
      navMenu.classList.remove("active");
      const target = document.querySelector(this.getAttribute("href"));
      target?.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* =========================================================
     11. TYPEWRITER
  ========================================================= */
  const textElement = document.querySelector(".type-animation");
  const phrases = ["CSE Student", "Aspiring Software Engineer", "Competitive Programmer", "AI/ML Enthusiast"];
  let phraseIdx = 0, charIdx = 0, isDeleting = false;

  const runTypewriter = () => {
    const current = phrases[phraseIdx];
    if (!isDeleting) { textElement.textContent = current.substring(0, charIdx + 1); charIdx++; }
    else { textElement.textContent = current.substring(0, charIdx - 1); charIdx--; }
    let speed = isDeleting ? 30 : 70;
    if (!isDeleting && charIdx === current.length) { speed = 2000; isDeleting = true; }
    else if (isDeleting && charIdx === 0) { isDeleting = false; phraseIdx = (phraseIdx + 1) % phrases.length; speed = 500; }
    setTimeout(runTypewriter, speed);
  };
  if (textElement) runTypewriter();

  /* =========================================================
     12. FOOTER YEAR
  ========================================================= */
  const yearEl = document.getElementById("footerYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
