// Theme management
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
  const themeIcon = document.querySelector('.theme-icon');
  if (theme === 'dark') {
    themeIcon.innerHTML = `<path fill="currentColor" d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>`;
  } else {
    themeIcon.innerHTML = `<circle cx="12" cy="12" r="4" fill="currentColor"/>
      <path fill="currentColor" d="M12 2v2m0 16v2M2 12h2m16 0h2m-3-7l1.5-1.5M3.5 20.5L5 19M5 5L3.5 3.5m15 15l1.5 1.5"/>`;
  }
}

// Initialize theme
initTheme();

// Add event listener to theme toggle button
document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

// Project filtering
document.addEventListener('click', (e) => {
  if (e.target.matches('.filter-btn')) {
    const filter = e.target.dataset.filter;
    const projectsContainer = e.target.closest('.content').querySelector('.projects-grid');
    const projects = projectsContainer.querySelectorAll('.project');
    const filterBtns = e.target.closest('.project-filters').querySelectorAll('.filter-btn');
    
    // Update active button
    filterBtns.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    // Filter projects
    projects.forEach(project => {
      const categories = project.dataset.categories.split(',');
      if (filter === 'all' || categories.includes(filter)) {
        project.classList.remove('hidden');
        project.style.animation = 'fadeIn 0.3s ease forwards';
      } else {
        project.classList.add('hidden');
      }
    });
  }
});