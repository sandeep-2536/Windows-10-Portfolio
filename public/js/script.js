// script.js — frontend interactions
const desktop = document.getElementById("desktop");
const icons = document.querySelectorAll(".icon");
const windowsRoot = document.getElementById("windows");
const startBtn = document.getElementById("start-btn");
const startMenu = document.getElementById("start-menu");
const timeEl = document.getElementById("time");
const taskCenter = document.getElementById("task-center");

const USER = {
  name: "Sandeep G",
  college: "KLE Technological University (BVBCET), Hubballi",
  dob: "Nov 13, 2006",
  interests: [
    "Web development (MERN)",
    "DSA",
    "Cloud computing",
    "Open Source Contribution",
  ],
  skills: [
    "HTML",
    "CSS",
    "JavaScript",
    "React (learning)",
    "Node.js",
    "Express",
    "C",
    "C++",
  ],
};

let openWindows = [];
let selectedIcon = null;

// Update clock and date
function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const date = now.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  timeEl.innerHTML = `<div style="line-height:1.3">${hh}:${mm}<br><span style="font-size:11px">${date}</span></div>`;
}
updateClock();
setInterval(updateClock, 1000);

// Toggle start menu
startBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  const expanded = startBtn.getAttribute("aria-expanded") === "true";
  startBtn.setAttribute("aria-expanded", String(!expanded));
  startMenu.classList.toggle("hidden");
  startMenu.setAttribute("aria-hidden", String(expanded));
});

// Close start menu when clicking outside
document.addEventListener("click", (e) => {
  if (
    !startMenu.classList.contains("hidden") &&
    !startMenu.contains(e.target) &&
    e.target !== startBtn &&
    !startBtn.contains(e.target)
  ) {
    startMenu.classList.add("hidden");
    startBtn.setAttribute("aria-expanded", "false");
  }
});

// Start menu links: clicking a start menu app opens it
document.querySelectorAll('.start-link').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const app = btn.dataset.app;
    if (app) openApp(app);
  });
  // Support keyboard activation
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') openApp(btn.dataset.app);
  });
});

// Icon selection
icons.forEach((ic) => {
  ic.addEventListener("click", (e) => {
    if (selectedIcon) selectedIcon.classList.remove("selected");
    ic.classList.add("selected");
    selectedIcon = ic;
  });

  ic.addEventListener("dblclick", () => openApp(ic.dataset.app));
  ic.addEventListener("keydown", (e) => {
    if (e.key === "Enter") openApp(ic.dataset.app);
  });
});

// Desktop click clears selection
desktop.addEventListener("click", (e) => {
  if (e.target === desktop || e.target.id === "icons") {
    if (selectedIcon) {
      selectedIcon.classList.remove("selected");
      selectedIcon = null;
    }
  }
});

// Z-index counter and window helpers (top-level)
let zIndexCounter = 100;
function bringToFront(el){
  zIndexCounter++;
  el.style.zIndex = zIndexCounter;
  openWindows.forEach(w => w.classList.remove('active'));
  el.classList.add('active');
  updateTaskbar();
}

// Minimize -> hide window but keep taskbar item
function minimizeWindow(w){
  if (!w) return;
  w.classList.add('minimized');
  w.classList.remove('active');
  w.style.transform = 'scale(0.95)';
  w.style.opacity = '0';
  w.style.pointerEvents = 'none';
  setTimeout(() => {
    w.classList.add('hidden');
    w.style.transform = '';
    w.style.opacity = '';
    updateTaskbar();
  }, 160);
}

function restoreWindow(w){
  if (!w) return;
  w.classList.remove('hidden');
  w.classList.remove('minimized');
  w.style.pointerEvents = 'auto';
  bringToFront(w);
}

// Open apps from icons & start menu
async function openApp(appId) {
  // If window already open, bring to front
  const existing = document.getElementById('app-' + appId);
  if (existing) {
    // If minimized, restore; otherwise just bring to front
    if (existing.classList.contains('minimized')) {
      restoreWindow(existing);
    } else {
      existing.classList.remove('hidden');
      existing.style.pointerEvents = 'auto';
      existing.style.transform = '';
      existing.style.opacity = '';
      bringToFront(existing);
      updateTaskbar();
    }
    return;
  }

  

  const app = createAppWindow(appId);
  app.classList.add('opening');
  windowsRoot.appendChild(app);
  openWindows.push(app);

  // Start animation
  requestAnimationFrame(() => {
    app.classList.remove('opening');
  });

  bringToFront(app);
  updateTaskbar();

  // If this is the messages app, fetch messages into the window
  if (app.dataset.appId === 'messages') {
    // loadMessagesInto may be async
    loadMessagesInto(app);
  }

  // Close start menu if open
  startMenu.classList.add('hidden');
  startBtn.setAttribute('aria-expanded','false');
}

// Update taskbar with open windows
function updateTaskbar() {
  taskCenter.innerHTML = '';
  openWindows.forEach((app) => {
    const isMinimized = app.classList.contains('minimized');
    const isActive = app.classList.contains('active') && !isMinimized;
    const taskItem = document.createElement('div');
    taskItem.className = 'task-item' + (isActive ? ' active' : '') + (isMinimized ? ' minimized' : '');
    taskItem.innerHTML = `
      <img src="/assets/icon-${app.dataset.appId}.png" alt="" />
      <span>${titleFor(app.dataset.appId)}</span>
    `;
    taskItem.addEventListener('click', () => {
      if (isMinimized) {
        restoreWindow(app);
      } else if (isActive) {
        minimizeWindow(app);
      } else {
        bringToFront(app);
      }
    });
    taskCenter.appendChild(taskItem);
  });
}

// Create windows for apps
function createAppWindow(appId) {
  const w = document.createElement("div");
  w.className = "app";
  w.id = "app-" + appId;
  w.dataset.appId = appId;

  // Center window with slight offset
  const centerX = (window.innerWidth - 640) / 2 + (Math.random() * 60 - 30);
  const centerY = (window.innerHeight - 480) / 2 + (Math.random() * 40 - 20);
  w.style.left = Math.max(0, centerX) + "px";
  w.style.top = Math.max(0, centerY) + "px";

  w.innerHTML = `
    <div class="titlebar">
      <div class="title">
        <img src="/assets/icon-${appId}.png" alt="" />
        ${titleFor(appId)}
      </div>
      <div class="controls">
        <button class="min" title="Minimize">−</button>
        <button class="max" title="Maximize">□</button>
        <button class="close" title="Close">×</button>
      </div>
    </div>
    <div class="content">
      ${contentFor(appId)}
    </div>
    <div class="resize-handle se"></div>
  `;

  // Drag - OPTIMIZED for smooth performance
  const titlebar = w.querySelector(".titlebar");
  makeDraggable(w, titlebar);

  // Resize
  makeResizable(w);

  // Controls with smooth animations
  w.querySelector(".close").addEventListener("click", async () => {
    w.classList.add("closing");
    await new Promise((resolve) => setTimeout(resolve, 200));
    w.remove();
    openWindows = openWindows.filter((win) => win !== w);
    updateTaskbar();
  });

  w.querySelector(".min").addEventListener("click", () => {
    minimizeWindow(w);
  });

  // Maximize/Restore functionality
  const maxBtn = w.querySelector(".max");
  let prevPos = null;
  maxBtn.addEventListener("click", () => {
    if (w.classList.contains("fullscreen")) {
      w.classList.remove("fullscreen");
      if (prevPos) {
        Object.assign(w.style, prevPos);
        prevPos = null;
      }
      maxBtn.textContent = "□";
      maxBtn.title = "Maximize";
    } else {
      prevPos = {
        width: w.style.width,
        height: w.style.height,
        left: w.style.left,
        top: w.style.top,
      };
      w.classList.add("fullscreen");
      maxBtn.textContent = "❐";
      maxBtn.title = "Restore";
    }
  });

  // Double click titlebar to toggle maximize
  titlebar.addEventListener("dblclick", (e) => {
    if (e.target.closest(".title")) {
      maxBtn.click();
    }
  });

  w.tabIndex = 0;
  w.addEventListener("mousedown", () => bringToFront(w));

  return w;
}

function titleFor(id) {
  switch (id) {
    case "about":
      return "About — " + USER.name;
    case "projects":
      return "Projects";
    case "resume":
      return "Resume";
    case "connect":
      return "Connect";
    case "messages":
      return "Reviews";
    default:
      return id;
  }
}

function contentFor(id) {
  switch (id) {
    case "about":
      return `
        <img class="avatar-large" src="/assets/avatar.jpg" alt="Sandeep avatar" />
        <h2 style="margin-top:0">${USER.name}</h2>
        <p><strong>${USER.college}</strong></p>
        <p>Innovative Computer Science student skilled in Full-Stack Web Development (MERN) and Software Engineering fundamentals. Experienced in designing and deploying scalable, AI-driven web applications and integrating RESTful APIs for real-world problem-solving. </p>
        <h3 style="margin-top:24px">Skills</h3>
        <div class="skills">
          ${USER.skills.map((s) => `<span class="skill">${s}</span>`).join("")}
        </div>
      `;
    case "projects":
      return `
        <h2 style="margin-top:0">My Projects</h2>
        <div class="project-filters">
          <button class="filter-btn active" data-filter="all">All</button>
          <button class="filter-btn" data-filter="web">Web</button>
          <button class="filter-btn" data-filter="ai">AI/ML</button>
        </div>
        <div class="projects-grid">
        <div class="project" data-categories="web,ai,agriculture">
  <img src="/assets/projects/aarohi.png" alt="Aarohi Agriculture Platform preview" class="project-image">
  <div class="project-content">
    <h4>Aarohi Agriculture Platform</h4>
    <p>
      Empowering farmers through AI-driven crop disease detection, real-time weather insights, and a seamless e-commerce marketplace for agricultural inputs and livestock trading. Leveraging advanced analytics, it bridges rural innovation and local commerce in a single integrated platform.
    </p>
    <div class="project-tech">
      <span class="tech-tag">Node.js</span>
      <span class="tech-tag">Express</span>
      <span class="tech-tag">MongoDB</span>
      <span class="tech-tag">Gemini API</span>
      <span class="tech-tag">Full-stack Web</span>
    </div>
             <div class="project-links">
                <a href="https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2024.1356260/full" class="project-link">Case Study</a>
                <a href="https://github.com/sandeep-2536/Aarohi-Agriculture" class="project-link">GitHub</a>
              </div>
  </div>
</div>

          <div class="project" data-categories="web,ai">
            <img src="/assets/projects/medical-notes.png" alt="Medical Note-Taker preview" class="project-image">
            <div class="project-content">
              <h4>Medical Note-Taker</h4>
              <p>Transcribes doctor-patient conversations, extracts symptoms, diagnosis and recommended treatments to reduce documentation burden.</p>
              <div class="project-tech">
                <span class="tech-tag">Python</span>
                <span class="tech-tag">React</span>
                <span class="tech-tag">OpenAI</span>
              </div>
      
            </div>
          </div>
          <div class="project" data-categories="web">
            <div class="project-content">
              <h4>Crowdsourced Civic Issue Reporting</h4>
              <img src="/assets/projects/civic.png" alt=" civic issues with images" class="project-image">
              <p>Mobile-first solution to report civic issues with images, location tagging, and admin routing dashboard.</p>
              <div class="project-tech">
                <span class="tech-tag">Tailwind CSS</span>
                <span class="tech-tag">MongoDb</span>
                <span class="tech-tag">Node.js</span>
              </div>
            <div class="project-links">
                <a href="https://github.com/sandeep-2536/Smart-India-01-inner-hackathon" class="project-link">GitHub</a>
              </div>  
            </div>
          </div>
          <div class="project" data-categories="web">
      
            <div class="project-content">
              <h4>Windows 10 Portfolio</h4>
              <img src="/assets/projects/windows.png" alt="Aarohi Agriculture Platform preview" class="project-image">
              <p>Interactive portfolio with Windows 10 UI, dark mode, and smooth animations.</p>
              <div class="project-tech">
                <span class="tech-tag">HTML</span>
                <span class="tech-tag">CSS</span>
                <span class="tech-tag">JavaScript</span>
              </div>
              <div class="project-links">
                <a href="#" class="project-link">Live Site</a>
                <a href="#" class="project-link">GitHub</a>
              </div>
            </div>
          </div>
        </div>
      `;
    case "resume":
      return `
        <h2 style="margin-top:0">Resume</h2>
        <p>You can download my resume (PDF):</p>
        <a class="btn" href="/resume.pdf" target="_blank" rel="noopener">Download Resume</a>
        <h3 style="margin-top:24px">Quick Details</h3>
        <ul style="line-height:1.8">
          <li><strong>College:</strong> ${USER.college}</li>
          <li><strong>DOB:</strong> ${USER.dob}</li>
          <li><strong>Interests:</strong> ${USER.interests.join(", ")}</li>
        </ul>
      `;
    case "connect":
      return `
        <h2 style="margin-top:0">Get in Touch</h2>
        <form id="contactForm" enctype="multipart/form-data">
          <label>Name<input name="name" required /></label>
          <label>Email<input name="email" type="email" /></label>
          <label>Message<textarea name="message" required rows="5"></textarea></label>
          <button type="submit" class="btn" style="margin-top:16px">Send Message</button>
          <div id="contactStatus" aria-live="polite" style="margin-top:12px;font-size:13px"></div>
        </form>
        <hr style="margin:24px 0;border:none;border-top:1px solid rgba(255,255,255,0.05)">
        <p>Thank You for showing intrest to connect with me.</p>
      `;
    case "messages":
      return `
        <h2 style="margin-top:0">Reviews</h2>
        <div id="messagesList">Loading reviews...</div>
      `;
    default:
      return `<p>Unknown app</p>`;
  }
}

// When a messages window opens, fetch messages and populate the list
async function loadMessagesInto(el) {
  const container = el.querySelector("#messagesList");
  if (!container) return;
  container.innerHTML = "Loading...";
  try {
    const res = await fetch("/api/messages");
    const arr = await res.json();
    if (!Array.isArray(arr)) throw new Error("Bad response");
    if (arr.length === 0) {
      container.innerHTML = "<p>No messages yet.</p>";
      return;
    }
    container.innerHTML = "";
    arr.forEach((msg) => {
      const box = document.createElement("div");
      box.className = "notification";
      box.style.borderLeft = "3px solid var(--accent)";
      box.style.marginBottom = "12px";
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong>${escapeHtml(msg.name)}</strong>
          <span style="font-size:12px;color:var(--muted)">${new Date(
            msg.receivedAt
          ).toLocaleString()}</span>
        </div>
        <div style="margin-top:8px;color:var(--muted);white-space:pre-wrap">${escapeHtml(
          msg.review
        )}</div>
        ${
          msg.attachment
            ? `<div style="margin-top:8px"><a href="/uploads/${encodeURIComponent(
                msg.attachment
              )}" target="_blank" rel="noopener">Download attachment</a></div>`
            : ""
        }
      `;
      container.appendChild(box);
    });
  } catch (err) {
    console.error("Failed to load messages", err);
    container.innerHTML = "<p>Unable to load messages.</p>";
  }
}

function escapeHtml(s) {
  if (!s) return "";
  return s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        c
      ])
  );
}

// OPTIMIZED draggable - removes transitions during drag for smooth performance
function makeDraggable(el, handle) {
  handle.style.cursor = "move";
  let offsetX = 0,
    offsetY = 0;
  let isDragging = false;

  function onPointerDown(e) {
    if (el.classList.contains("fullscreen")) return;
    if (!e.target.closest(".title") && !e.target.closest(".titlebar")) return;
    if (e.target.closest(".controls")) return;

    e.preventDefault();
    isDragging = true;

    // CRITICAL: Add dragging class to disable transitions
    el.classList.add("dragging");

    const rect = el.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    bringToFront(el);

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
  }

  function onPointerMove(e) {
    if (!isDragging) return;

    e.preventDefault();

    let newX = e.clientX - offsetX;
    let newY = e.clientY - offsetY;

    // Constrain to window bounds
    const maxX = window.innerWidth - el.offsetWidth;
    const maxY = window.innerHeight - el.offsetHeight - 56; // account for taskbar

    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));

    // Use transform for better performance (GPU accelerated)
    el.style.left = newX + "px";
    el.style.top = newY + "px";
  }

  function onPointerUp(e) {
    if (!isDragging) return;

    isDragging = false;

    // Remove dragging class to re-enable transitions
    el.classList.remove("dragging");

    document.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerup", onPointerUp);
  }

  handle.addEventListener("pointerdown", onPointerDown);
}

// Make windows resizable
function makeResizable(el) {
  const handle = el.querySelector(".resize-handle.se");
  let isResizing = false;
  let startX, startY, startWidth, startHeight;

  handle.addEventListener("pointerdown", (e) => {
    if (el.classList.contains("fullscreen")) return;

    e.stopPropagation();
    isResizing = true;
    startX = e.clientX;
    startY = e.clientY;
    startWidth = el.offsetWidth;
    startHeight = el.offsetHeight;

    el.classList.add("dragging"); // Disable transitions during resize

    const onMove = (e) => {
      if (!isResizing) return;

      const newWidth = startWidth + (e.clientX - startX);
      const newHeight = startHeight + (e.clientY - startY);

      el.style.width = Math.max(320, newWidth) + "px";
      el.style.height = Math.max(240, newHeight) + "px";
    };

    const onUp = () => {
      isResizing = false;
      el.classList.remove("dragging");
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
    };

    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  });
}

// Context menu (right-click on desktop)
let contextMenu = null;
desktop.addEventListener("contextmenu", (e) => {
  e.preventDefault();

  if (contextMenu) contextMenu.remove();

  contextMenu = document.createElement("div");
  contextMenu.className = "context-menu";
  contextMenu.innerHTML = `
    <div class="context-item" data-action="refresh">🔄 Refresh</div>
    <div class="context-item" data-action="personalize">🎨 Personalize</div>
    <div class="context-item disabled">⚙️ Display settings</div>
  `;
  contextMenu.style.left = e.clientX + "px";
  contextMenu.style.top = e.clientY + "px";

  document.body.appendChild(contextMenu);

  contextMenu
    .querySelectorAll(".context-item:not(.disabled)")
    .forEach((item) => {
      item.addEventListener("click", () => {
        const action = item.dataset.action;
        if (action === "refresh") location.reload();
        contextMenu.remove();
        contextMenu = null;
      });
    });
});

document.addEventListener("click", () => {
  if (contextMenu) {
    contextMenu.remove();
    contextMenu = null;
  }
});

// Search box functionality
const searchBox = document.getElementById("search-box");
if (searchBox) {
  searchBox.addEventListener("focus", () => {
    // Could implement search suggestions here
  });

  searchBox.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      const query = searchBox.value.trim();
      if (query) {
        showNotification("Search", `Searching for "${query}"...`);
        // Implement actual search logic here
      }
    }
  });
}

// Notification system
function showNotification(title, message) {
  const notif = document.createElement("div");
  notif.className = "notification";
  notif.innerHTML = `
    <strong style="display:block;margin-bottom:6px">${title}</strong>
    <div style="font-size:13px;color:var(--muted)">${message}</div>
  `;
  document.body.appendChild(notif);

  setTimeout(() => {
    notif.style.animation = "slideIn 0.3s ease reverse";
    setTimeout(() => notif.remove(), 300);
  }, 3000);
}

// Contact form handler (delegated)
document.addEventListener("submit", async (ev) => {
  if (ev.target && ev.target.id === "contactForm") {
    ev.preventDefault();
    const form = ev.target;
    const status = form.querySelector("#contactStatus");
    status.textContent = "Sending...";
    status.style.color = "var(--muted)";

    try {
      // If there's a file, use FormData to send multipart/form-data
      const fileInput = form.querySelector('input[name="attachment"]');
      let res, json;

      if (fileInput && fileInput.files && fileInput.files.length > 0) {
        const fd = new FormData();
        fd.append("name", form.name.value.trim());
        fd.append("email", form.email.value.trim());
        fd.append("message", form.message.value.trim());
        fd.append("attachment", fileInput.files[0]);

        res = await fetch("/api/contact", { method: "POST", body: fd });
        json = await res.json();
      } else {
        const payload = {
          name: form.name.value.trim(),
          email: form.email.value.trim(),
          message: form.message.value.trim(),
        };
        res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        json = await res.json();
      }

      if (json.ok) {
        status.textContent = "✓ Message sent — thank you!";
        status.style.color = "#10b981";
        form.reset();
        showNotification("Success", "Your message has been sent!");
      } else {
        status.textContent =
          "✗ Failed: " +
          (json.error ||
            (json.errors && json.errors.map((e) => e.msg).join(", ")) ||
            "unknown error");
        status.style.color = "#ef4444";
      }
    } catch (err) {
      console.error("Contact submit error", err);
      status.textContent = "✗ Network error — try again later.";
      status.style.color = "#ef4444";
    }
  }
});

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  // Win key or Ctrl+Esc to toggle start menu
  if (e.key === "Meta" || (e.ctrlKey && e.key === "Escape")) {
    e.preventDefault();
    startBtn.click();
  }

  // Alt+F4 to close active window
  if (e.altKey && e.key === "F4") {
    e.preventDefault();
    const activeWindow = openWindows.find((w) =>
      w.classList.contains("active")
    );
    if (activeWindow) {
      activeWindow.querySelector(".close").click();
    }
  }
});
