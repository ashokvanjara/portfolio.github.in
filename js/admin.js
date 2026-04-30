// ===== ADMIN PANEL FUNCTIONALITY =====
document.addEventListener('DOMContentLoaded', () => {
  if (!document.body.classList.contains('admin-body')) return;

  initTheme();
  initSidebar();
  initCharts();
  loadDashboardStats();
  initModals();
  initDataTables();
  initForms();
  loadSkills();
  loadMedia();
  loadSettingsAdmin();
});

// ===== SIDEBAR =====
function initSidebar() {
  const toggle = document.querySelector('.sidebar-toggle');
  const sidebar = document.querySelector('.admin-sidebar');
  const overlay = document.querySelector('.sidebar-overlay');

  if (toggle && sidebar && overlay) {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('active');
    });
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  }

  // Active nav link
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.sidebar-nav a').forEach(link => {
    if (link.getAttribute('href') === current) link.classList.add('active');
  });
}

// ===== THEME =====
function initTheme() {
  const saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);

  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }
}

// ===== CHARTS =====
function initCharts() {
  const chartContainer = document.getElementById('visitorChart');
  if (!chartContainer) return;

  const data = [45, 72, 38, 90, 55, 67, 85, 60, 75, 95, 50, 80];
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  chartContainer.innerHTML = `
    <div class="bar-chart">
      ${data.map((val, i) => `
        <div class="bar-item">
          <div class="bar" style="height: ${val * 2}px;" title="${val} visitors"></div>
          <span class="bar-label">${labels[i]}</span>
        </div>
      `).join('')}
    </div>
  `;
}

// ===== DASHBOARD STATS =====
function loadDashboardStats() {
  const projects = Storage.getProjects();
  const messages = Storage.getMessages();

  const stats = {
    totalProjects: projects.length,
    featuredProjects: projects.filter(p => p.featured).length,
    totalMessages: messages.length,
    unreadMessages: messages.filter(m => !m.read).length
  };

  document.querySelectorAll('[data-stat]').forEach(el => {
    const key = el.dataset.stat;
    if (stats[key] !== undefined) {
      animateNumber(el, 0, stats[key], 1000);
    }
  });

  updateMessagesTable();
  updateProjectsTable();
}

function animateNumber(el, start, end, duration) {
  const range = end - start;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(start + range * eased);
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// ===== DATA TABLES =====
function initDataTables() {
  document.querySelectorAll('.search-box input').forEach(input => {
    input.addEventListener('input', (e) => {
      const table = e.target.closest('.glass-card')?.querySelector('tbody');
      if (!table) return;

      const term = e.target.value.toLowerCase();
      table.querySelectorAll('tr').forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
      });
    });
  });
}

// ===== PROJECTS =====
function updateProjectsTable() {
  const tbody = document.getElementById('projectsTableBody');
  if (!tbody) return;

  const projects = Storage.getProjects();

  tbody.innerHTML = projects.length === 0
    ? `<tr><td colspan="5" style="text-align:center;padding:3rem;color:var(--text-muted);">No projects yet. Click "Add Project" to create one.</td></tr>`
    : projects.map(p => `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:0.875rem;">
            <div style="width:44px;height:44px;border-radius:10px;background:linear-gradient(135deg,var(--primary),var(--secondary));display:flex;align-items:center;justify-content:center;font-size:1.25rem;">
              ${getProjectIcon(p.image)}
            </div>
            <span style="font-weight:600;">${escapeHtml(p.title)}</span>
          </div>
        </td>
        <td>${escapeHtml(p.description.substring(0, 50))}...</td>
        <td>${p.tags.map(t => `<span class="badge badge-info" style="margin-right:0.25rem;">${escapeHtml(t)}</span>`).join('')}</td>
        <td>${p.featured ? '<span class="badge badge-success">Featured</span>' : '<span class="badge badge-secondary">Normal</span>'}</td>
        <td>
          <div class="action-btns">
            <button class="btn btn-sm btn-edit" onclick="editProject('${p.id}')" title="Edit">✏️</button>
            <button class="btn btn-sm btn-delete" onclick="deleteProject('${p.id}')" title="Delete">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('');
}

function editProject(id) {
  const project = Storage.getProject(id);
  if (!project) return;

  document.getElementById('projectId').value = project.id;
  document.getElementById('projectTitle').value = project.title;
  document.getElementById('projectDesc').value = project.description;
  document.getElementById('projectTags').value = project.tags.join(', ');
  document.getElementById('projectLink').value = project.link;
  document.getElementById('projectGithub').value = project.github;
  document.getElementById('projectFeatured').value = project.featured;
  document.getElementById('modalTitle').textContent = 'Edit Project';

  const toggle = document.getElementById('featuredToggle');
  if (toggle) {
    if (project.featured) toggle.classList.add('active');
    else toggle.classList.remove('active');
  }

  openModal('projectModal');
}

function deleteProject(id) {
  if (!confirm('Are you sure you want to delete this project?')) return;
  Storage.deleteProject(id);
  updateProjectsTable();
  loadDashboardStats();
  showAlert('Project deleted successfully.', 'success');
}

function saveProject(e) {
  e.preventDefault();

  const id = document.getElementById('projectId').value;
  const featuredToggle = document.getElementById('featuredToggle');
  const isFeatured = featuredToggle ? featuredToggle.classList.contains('active') : document.getElementById('projectFeatured').value === 'true';

  const data = {
    title: document.getElementById('projectTitle').value.trim(),
    description: document.getElementById('projectDesc').value.trim(),
    tags: document.getElementById('projectTags').value.split(',').map(t => t.trim()).filter(Boolean),
    link: document.getElementById('projectLink').value.trim(),
    github: document.getElementById('projectGithub').value.trim(),
    featured: isFeatured,
    image: 'portfolio'
  };

  if (!data.title || !data.description) {
    showAlert('Title and description are required.', 'error');
    return;
  }

  if (id) {
    Storage.updateProject(id, data);
    showAlert('Project updated successfully.', 'success');
  } else {
    Storage.addProject(data);
    showAlert('Project added successfully.', 'success');
  }

  closeModal('projectModal');
  updateProjectsTable();
  loadDashboardStats();
}

// ===== MESSAGES =====
let currentMessageId = null;

function updateMessagesTable() {
  const tbody = document.getElementById('messagesTableBody');
  const countEl = document.getElementById('msgCount');
  if (!tbody) return;

  const messages = Storage.getMessages();

  if (countEl) countEl.textContent = `${messages.length} message${messages.length !== 1 ? 's' : ''}`;

  tbody.innerHTML = messages.length === 0
    ? `<tr><td colspan="6" style="text-align:center;padding:3rem;color:var(--text-muted);">No messages yet</td></tr>`
    : messages.map(m => `
      <tr class="${!m.read ? 'unread' : ''}">
        <td><input type="checkbox" class="msg-check" data-id="${m.id}"></td>
        <td><strong>${escapeHtml(m.name)}</strong><br><small style="color:var(--text-muted);">${escapeHtml(m.email)}</small></td>
        <td>${escapeHtml(m.subject || 'No Subject')}</td>
        <td>${escapeHtml(m.message.substring(0, 40))}...</td>
        <td>${new Date(m.createdAt).toLocaleDateString()}</td>
        <td>
          <div class="action-btns">
            ${!m.read ? `<button class="btn btn-sm btn-view" onclick="markRead('${m.id}')" title="Mark Read">✉️</button>` : ''}
            <button class="btn btn-sm btn-view" onclick="viewMessage('${m.id}')" title="View">👁️</button>
            <button class="btn btn-sm btn-delete" onclick="deleteMessage('${m.id}')" title="Delete">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('');
}

function markRead(id) {
  Storage.markMessageRead(id);
  updateMessagesTable();
  loadDashboardStats();
}

function viewMessage(id) {
  const msg = Storage.getMessages().find(m => m.id === id);
  if (!msg) return;

  currentMessageId = id;

  document.getElementById('viewMessageContent').innerHTML = `
    <div style="margin-bottom:1rem;">
      <strong style="color:var(--text-muted);font-size:0.875rem;">From</strong><br>
      ${escapeHtml(msg.name)} (${escapeHtml(msg.email)})
    </div>
    <div style="margin-bottom:1rem;">
      <strong style="color:var(--text-muted);font-size:0.875rem;">Subject</strong><br>
      ${escapeHtml(msg.subject || 'No Subject')}
    </div>
    <div style="margin-bottom:1.5rem;">
      <strong style="color:var(--text-muted);font-size:0.875rem;">Date</strong><br>
      ${new Date(msg.createdAt).toLocaleString()}
    </div>
    <div style="background:var(--glass-highlight);padding:1.25rem;border-radius:12px;border:1px solid var(--glass-border);line-height:1.7;">
      ${escapeHtml(msg.message)}
    </div>
  `;

  markRead(id);
  openModal('messageModal');
}

function deleteCurrentMessage() {
  if (currentMessageId) {
    deleteMessage(currentMessageId);
    currentMessageId = null;
    closeModal('messageModal');
  }
}

function deleteMessage(id) {
  if (!confirm('Delete this message?')) return;
  Storage.deleteMessage(id);
  updateMessagesTable();
  loadDashboardStats();
  showAlert('Message deleted.', 'success');
}

// ===== SKILLS =====
function loadSkills() {
  const list = document.getElementById('skillsList');
  if (!list) return;

  const skills = Storage.get('skills') || [
    { id: '1', name: 'React', level: 90, category: 'Frontend' },
    { id: '2', name: 'Node.js', level: 85, category: 'Backend' },
    { id: '3', name: 'TypeScript', level: 88, category: 'Frontend' },
    { id: '4', name: 'Python', level: 75, category: 'Backend' },
    { id: '5', name: 'PostgreSQL', level: 80, category: 'Database' }
  ];

  list.innerHTML = skills.map((s, i) => `
    <div class="skill-item">
      <div class="skill-header">
        <span>${escapeHtml(s.name)} <span class="badge badge-secondary" style="margin-left:0.5rem;">${escapeHtml(s.category)}</span></span>
        <div style="display:flex;align-items:center;gap:0.75rem;">
          <small>${s.level}%</small>
          <div class="action-btns">
            <button class="btn btn-sm btn-edit" onclick="editSkill('${s.id}')" style="width:28px;height:28px;" title="Edit">✏️</button>
            <button class="btn btn-sm btn-delete" onclick="deleteSkill('${s.id}')" style="width:28px;height:28px;" title="Delete">🗑️</button>
          </div>
        </div>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: 0%;" data-width="${s.level}"></div>
      </div>
    </div>
  `).join('');

  // Animate progress bars
  setTimeout(() => {
    list.querySelectorAll('.progress-fill').forEach(bar => {
      bar.style.width = bar.dataset.width + '%';
    });
  }, 100);
}

let currentSkillId = null;

function editSkill(id) {
  const skills = Storage.get('skills') || [];
  const skill = skills.find(s => s.id === id);
  if (!skill) return;

  currentSkillId = id;
  document.getElementById('skillId').value = skill.id;
  document.getElementById('skillName').value = skill.name;
  document.getElementById('skillLevel').value = skill.level;
  document.getElementById('levelValue').textContent = skill.level + '%';
  document.getElementById('skillCategory').value = skill.category;
  document.getElementById('skillModalTitle').textContent = 'Edit Skill';

  openModal('skillModal');
}

function deleteSkill(id) {
  if (!confirm('Delete this skill?')) return;
  let skills = Storage.get('skills') || [];
  skills = skills.filter(s => s.id !== id);
  Storage.set('skills', skills);
  loadSkills();
  showAlert('Skill deleted.', 'success');
}

function saveSkill(e) {
  e.preventDefault();

  const id = currentSkillId || Date.now().toString();
  const data = {
    id,
    name: document.getElementById('skillName').value.trim(),
    level: parseInt(document.getElementById('skillLevel').value),
    category: document.getElementById('skillCategory').value
  };

  if (!data.name) {
    showAlert('Skill name is required.', 'error');
    return;
  }

  let skills = Storage.get('skills') || [];
  const existing = skills.findIndex(s => s.id === id);
  if (existing >= 0) {
    skills[existing] = data;
    showAlert('Skill updated.', 'success');
  } else {
    skills.push(data);
    showAlert('Skill added.', 'success');
  }

  Storage.set('skills', skills);
  closeModal('skillModal');
  loadSkills();
  currentSkillId = null;
}

// ===== MEDIA =====
function loadMedia() {
  const grid = document.getElementById('mediaGrid');
  if (!grid) return;

  const media = Storage.get('media') || [];
  const uploadBtn = grid.querySelector('.media-item');
  const countEl = document.getElementById('mediaCount');

  if (countEl) countEl.textContent = media.length + ' file' + (media.length !== 1 ? 's' : '');

  const items = media.map(m => `
    <div class="media-preview">
      <img src="${m.url}" alt="${escapeHtml(m.name)}">
      <div class="overlay">
        <button class="btn btn-sm btn-view" onclick="viewMedia('${m.id}')" title="View">👁️</button>
        <button class="btn btn-sm btn-delete" onclick="deleteMedia('${m.id}')" title="Delete">🗑️</button>
      </div>
    </div>
  `).join('');

  grid.innerHTML = items + (uploadBtn ? uploadBtn.outerHTML : '');
}

function handleMediaUpload(input) {
  const files = input.files;
  if (!files.length) return;

  let media = Storage.get('media') || [];

  Array.from(files).forEach(file => {
    const reader = new FileReader();
    reader.onload = (e) => {
      media.push({
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        name: file.name,
        url: e.target.result,
        type: file.type,
        size: file.size,
        createdAt: new Date().toISOString()
      });
      Storage.set('media', media);
      loadMedia();
    };
    reader.readAsDataURL(file);
  });

  showAlert(`${files.length} file(s) uploaded.`, 'success');
  input.value = '';
}

function deleteMedia(id) {
  if (!confirm('Delete this media file?')) return;
  let media = Storage.get('media') || [];
  media = media.filter(m => m.id !== id);
  Storage.set('media', media);
  loadMedia();
  showAlert('Media deleted.', 'success');
}

function viewMedia(id) {
  const media = Storage.get('media') || [];
  const item = media.find(m => m.id === id);
  if (!item) return;
  window.open(item.url, '_blank');
}

// ===== SETTINGS =====
function loadSettingsAdmin() {
  const settings = Storage.getSettings();

  const fields = {
    'siteName': settings.siteName,
    'siteTitle': settings.siteTitle,
    'siteEmail': settings.email,
    'sitePhone': settings.phone,
    'siteLocation': settings.location,
    'siteGithub': settings.github,
    'siteLinkedin': settings.linkedin,
    'siteTwitter': settings.twitter
  };

  Object.entries(fields).forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.value = value || '';
  });

  const toggle = document.getElementById('contactToggle');
  const hidden = document.getElementById('allowContact');
  if (toggle && hidden) {
    const enabled = settings.allowContact !== false;
    if (enabled) toggle.classList.add('active');
    else toggle.classList.remove('active');
    hidden.value = enabled;
  }
}

function saveSettings(e) {
  e.preventDefault();

  const toggle = document.getElementById('contactToggle');
  const allowContact = toggle ? toggle.classList.contains('active') : true;

  const settings = {
    siteName: document.getElementById('siteName')?.value.trim() || '',
    siteTitle: document.getElementById('siteTitle')?.value.trim() || '',
    email: document.getElementById('siteEmail')?.value.trim() || '',
    phone: document.getElementById('sitePhone')?.value.trim() || '',
    location: document.getElementById('siteLocation')?.value.trim() || '',
    github: document.getElementById('siteGithub')?.value.trim() || '',
    linkedin: document.getElementById('siteLinkedin')?.value.trim() || '',
    twitter: document.getElementById('siteTwitter')?.value.trim() || '',
    allowContact: allowContact
  };

  Storage.setSettings(settings);
  showAlert('Settings saved successfully.', 'success');
}

// ===== MODALS =====
function initModals() {
  document.querySelectorAll('.modal-close, [data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-overlay');
      if (modal) modal.classList.remove('active');
    });
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('active');
    });
  });
}

function openModal(id) {
  document.getElementById(id)?.classList.add('active');
}

function closeModal(id) {
  document.getElementById(id)?.classList.remove('active');
}

// ===== FORMS =====
function initForms() {
  const projectForm = document.getElementById('projectForm');
  if (projectForm) projectForm.addEventListener('submit', saveProject);

  const settingsForm = document.getElementById('settingsForm');
  if (settingsForm) settingsForm.addEventListener('submit', saveSettings);

  const socialForm = document.getElementById('socialForm');
  if (socialForm) socialForm.addEventListener('submit', saveSettings);

  const skillForm = document.getElementById('skillForm');
  if (skillForm) skillForm.addEventListener('submit', saveSkill);
}

// ===== LOGIN =====
function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  const result = Auth.login(email, password);

  if (result.success) {
    window.location.href = 'index.html';
  } else {
    showAlert(result.message, 'error');
  }
}

// ===== ALERT =====
function showAlert(message, type = 'info') {
  const container = document.getElementById('alertContainer') || document.body;
  const alert = document.createElement('div');
  alert.className = `alert alert-${type} fade-in`;
  alert.style.cssText = 'position:fixed;top:20px;right:20px;z-index:3000;min-width:320px;padding:1rem 1.25rem;border-radius:16px;backdrop-filter:blur(16px);background:rgba(15,23,42,0.9);border:1px solid rgba(255,255,255,0.1);box-shadow:0 20px 60px rgba(0,0,0,0.3);display:flex;align-items:center;gap:0.75rem;font-weight:500;';
  if (type === 'success') alert.style.borderColor = 'rgba(34,197,94,0.3)';
  if (type === 'error') alert.style.borderColor = 'rgba(239,68,68,0.3)';
  alert.innerHTML = `
    <span style="font-size:1.25rem;">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
    <span>${message}</span>
  `;

  container.appendChild(alert);
  setTimeout(() => {
    alert.style.opacity = '0';
    alert.style.transform = 'translateY(-10px)';
    setTimeout(() => alert.remove(), 300);
  }, 4000);
}

// ===== UTILITIES =====
function getProjectIcon(type) {
  const icons = {
    dashboard: '📊', task: '✅', analytics: '📈',
    chat: '💬', portfolio: '🎨', weather: '🌤'
  };
  return icons[type] || '🚀';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
