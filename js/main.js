// ===== MAIN SITE FUNCTIONALITY =====
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initMobileMenu();
  initScrollAnimations();
  initContactForm();
  loadFeaturedProjects();
  loadAllProjects();
  loadSettings();
});

// ===== THEME =====
function initTheme() {
  const saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  
  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.innerHTML = saved === 'dark' ? '☀️' : '🌙';
    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      toggle.innerHTML = next === 'dark' ? '☀️' : '🌙';
    });
  }
}

// ===== NAVIGATION =====
function initNavigation() {
  const links = document.querySelectorAll('.nav-links a');
  const current = location.pathname.split('/').pop() || 'index.html';
  
  links.forEach(link => {
    if (link.getAttribute('href') === current) {
      link.classList.add('active');
    }
  });
}

function initMobileMenu() {
  const toggle = document.querySelector('.mobile-toggle');
  const nav = document.querySelector('.nav-links');
  
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('active');
      toggle.innerHTML = nav.classList.contains('active') ? '✕' : '☰';
    });
    
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('active');
        toggle.innerHTML = '☰';
      });
    });
  }
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.skill-card, .project-card, .stat-card, .timeline-item').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
  });
}

// ===== CONTACT FORM =====
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      subject: form.subject.value.trim(),
      message: form.message.value.trim()
    };

    if (!data.name || !data.email || !data.message) {
      showAlert('Please fill in all required fields.', 'error');
      return;
    }

    if (!isValidEmail(data.email)) {
      showAlert('Please enter a valid email address.', 'error');
      return;
    }

    Storage.addMessage(data);
    showAlert('Message sent successfully! I will get back to you soon.', 'success');
    form.reset();
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showAlert(message, type = 'info') {
  const container = document.getElementById('alertContainer') || document.body;
  const alert = document.createElement('div');
  alert.className = `alert alert-${type} fade-in`;
  alert.innerHTML = `
    <span>${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
    <span>${message}</span>
  `;
  
  container.prepend(alert);
  setTimeout(() => alert.remove(), 5000);
}

// ===== LOAD PROJECTS =====
function loadFeaturedProjects() {
  const container = document.getElementById('projectsContainer');
  if (!container) return;

  const projects = Storage.getProjects().filter(p => p.featured).slice(0, 6);
  container.innerHTML = projects.map(project => renderProjectCard(project)).join('');
}

function loadAllProjects() {
  const container = document.getElementById('projectsContainer');
  if (!container) return;

  const projects = Storage.getProjects();
  container.innerHTML = projects.map(project => renderProjectCard(project)).join('');
  initProjectFilters();
  initProjectSearch();
}

function renderProjectCard(project) {
  return `
    <div class="project-card slide-up" data-tags="${project.tags.join(',').toLowerCase()}">
      <div class="project-image-wrapper">
        <div class="project-image">${getProjectIcon(project.image)}</div>
        <div class="project-overlay">
          <a href="${project.link}" target="_blank" class="overlay-btn" title="Live Demo">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          </a>
          <a href="${project.github}" target="_blank" class="overlay-btn" title="GitHub">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
          </a>
        </div>
      </div>
      <div class="project-content">
        <h3>${escapeHtml(project.title)}</h3>
        <p>${escapeHtml(project.description)}</p>
        <div class="project-tags">
          ${project.tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join('')}
        </div>
      </div>
    </div>
  `;
}

function initProjectFilters() {
  const filterBar = document.getElementById('projectFilters');
  if (!filterBar) return;

  const allProjects = Storage.getProjects();
  const allTags = [...new Set(allProjects.flatMap(p => p.tags))];

  const btnClass = (active) => `filter-btn${active ? ' active' : ''}`;

  filterBar.innerHTML = `
    <button class="${btnClass(true)}" data-filter="all">All</button>
    ${allTags.map(tag => `<button class="${btnClass(false)}" data-filter="${tag.toLowerCase()}">${escapeHtml(tag)}</button>`).join('')}
  `;

  filterBar.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterProjects(btn.dataset.filter);
    });
  });
}

function initProjectSearch() {
  const searchInput = document.getElementById('projectSearch');
  if (!searchInput) return;

  let debounceTimer;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      filterProjects('all', e.target.value.trim().toLowerCase());
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      document.querySelector('.filter-btn[data-filter="all"]')?.classList.add('active');
    }, 250);
  });
}

function filterProjects(tag = 'all', search = '') {
  const cards = document.querySelectorAll('.project-card');
  let visible = 0;

  cards.forEach(card => {
    const tags = card.dataset.tags || '';
    const text = card.innerText.toLowerCase();
    const matchesTag = tag === 'all' || tags.includes(tag.toLowerCase());
    const matchesSearch = !search || text.includes(search);

    if (matchesTag && matchesSearch) {
      card.style.display = '';
      card.style.animation = 'none';
      card.offsetHeight;
      card.style.animation = 'slideUp 0.5s ease forwards';
      visible++;
    } else {
      card.style.display = 'none';
    }
  });

  const emptyState = document.getElementById('projectsEmpty');
  if (emptyState) emptyState.style.display = visible ? 'none' : 'flex';
}

function getProjectIcon(type) {
  const icons = {
    dashboard: '📊', task: '✅', analytics: '📈',
    chat: '💬', portfolio: '🎨', weather: '🌤'
  };
  return icons[type] || '🚀';
}

// ===== LOAD SETTINGS =====
function loadSettings() {
  const settings = Storage.getSettings();
  
  document.querySelectorAll('[data-setting]').forEach(el => {
    const key = el.dataset.setting;
    if (settings[key]) el.textContent = settings[key];
  });
}

// ===== UTILITIES =====
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===== RESUME PRINT =====
function printResume() {
  window.print();
}
