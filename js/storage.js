// ===== DATA STORAGE MANAGER =====
const Storage = (() => {
  const defaults = {
    projects: [
      {
        id: '1',
        title: 'E-Commerce Dashboard',
        description: 'A full-featured admin dashboard for online stores with real-time analytics, order management, and inventory tracking.',
        image: 'dashboard',
        tags: ['React', 'Node.js', 'MongoDB'],
        link: '#',
        github: '#',
        featured: true,
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        title: 'Task Management App',
        description: 'Collaborative task management tool with real-time updates, team workspaces, and progress tracking.',
        image: 'task',
        tags: ['Vue.js', 'Firebase', 'Tailwind'],
        link: '#',
        github: '#',
        featured: true,
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        title: 'Social Media Analytics',
        description: 'Analytics platform for social media managers with sentiment analysis and engagement metrics.',
        image: 'analytics',
        tags: ['Python', 'Django', 'PostgreSQL'],
        link: '#',
        github: '#',
        featured: false,
        createdAt: new Date().toISOString()
      },
      {
        id: '4',
        title: 'AI Chat Assistant',
        description: 'Intelligent chatbot with natural language processing for customer support automation.',
        image: 'chat',
        tags: ['OpenAI', 'Next.js', 'Prisma'],
        link: '#',
        github: '#',
        featured: true,
        createdAt: new Date().toISOString()
      },
      {
        id: '5',
        title: 'Portfolio Generator',
        description: 'Dynamic portfolio builder with custom themes and real-time preview for developers.',
        image: 'portfolio',
        tags: ['React', 'TypeScript', 'Vite'],
        link: '#',
        github: '#',
        featured: false,
        createdAt: new Date().toISOString()
      },
      {
        id: '6',
        title: 'Weather Forecast App',
        description: 'Beautiful weather application with location-based forecasts and interactive maps.',
        image: 'weather',
        tags: ['JavaScript', 'API', 'CSS3'],
        link: '#',
        github: '#',
        featured: false,
        createdAt: new Date().toISOString()
      }
    ],
    messages: [],
    settings: {
      siteName: 'My Portfolio',
      siteTitle: 'Full Stack Developer & UI Designer',
      email: 'hello@example.com',
      phone: '+1 (555) 123-4567',
      location: 'San Francisco, CA',
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
      twitter: 'https://twitter.com',
      primaryColor: '#6366f1',
      allowContact: true
    },
user: {
      name: 'Admin User',
      email: 'admin@portfolio.com',
      role: 'admin'
    },
    visitorCount: 0,
    visitorDates: []
  };

  function init() {
    Object.keys(defaults).forEach(key => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify(defaults[key]));
      }
    });
  }

  function get(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return localStorage.getItem(key);
    }
  }

  function set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('storage-update', { detail: { key, value } }));
  }

  function remove(key) {
    localStorage.removeItem(key);
  }

  function getProjects() { return get('projects') || []; }
  function setProjects(projects) { set('projects', projects); }
  function getProject(id) { return getProjects().find(p => p.id === id); }

  function addProject(project) {
    const projects = getProjects();
    projects.push({ ...project, id: Date.now().toString(), createdAt: new Date().toISOString() });
    setProjects(projects);
    return projects;
  }

  function updateProject(id, updates) {
    const projects = getProjects().map(p => p.id === id ? { ...p, ...updates } : p);
    setProjects(projects);
    return projects;
  }

  function deleteProject(id) {
    const projects = getProjects().filter(p => p.id !== id);
    setProjects(projects);
    return projects;
  }

  function getMessages() { return get('messages') || []; }
  function setMessages(messages) { set('messages', messages); }

  function addMessage(message) {
    const messages = getMessages();
    messages.unshift({ ...message, id: Date.now().toString(), read: false, createdAt: new Date().toISOString() });
    setMessages(messages);
    return messages;
  }

  function deleteMessage(id) {
    const messages = getMessages().filter(m => m.id !== id);
    setMessages(messages);
    return messages;
  }

  function markMessageRead(id) {
    const messages = getMessages().map(m => m.id === id ? { ...m, read: true } : m);
    setMessages(messages);
    return messages;
  }

function getSettings() { return get('settings') || defaults.settings; }
  function setSettings(settings) { set('settings', { ...getSettings(), ...settings }); }

// Visitor tracking
  function getVisitorCount() { return get('visitorCount') || 0; }
  function getVisitorDates() { return get('visitorDates') || []; }
  function getPageViews() { return get('pageViews') || 0; }
  
  function trackVisit() {
    const today = new Date().toISOString().split('T')[0];
    let count = getVisitorCount();
    let dates = getVisitorDates();
    
    // Track unique daily visits
    if (!dates.includes(today)) {
      dates.push(today);
      count = dates.length;
      set('visitorCount', count);
      set('visitorDates', dates);
    }
    // Track page view
    const pageViews = getPageViews() + 1;
    set('pageViews', pageViews);
    return count;
  }

// Testimonials
  function getTestimonials() { return get('testimonials') || []; }
  function addTestimonial(testimonial) {
    const testimonials = getTestimonials();
    testimonials.push({ ...testimonial, id: Date.now().toString(), pending: true, approved: false, createdAt: new Date().toISOString() });
    set('testimonials', testimonials);
    return testimonials;
  }
  function updateTestimonial(id, updates) {
    const testimonials = getTestimonials().map(t => t.id === id ? { ...t, ...updates } : t);
    set('testimonials', testimonials);
    return testimonials;
  }
  function deleteTestimonial(id) {
    const testimonials = getTestimonials().filter(t => t.id !== id);
    set('testimonials', testimonials);
    return testimonials;
  }
  function approveTestimonial(id) {
    const testimonials = getTestimonials().map(t => t.id === id ? { ...t, approved: true, pending: false } : t);
    set('testimonials', testimonials);
    return testimonials;
  }
  function rejectTestimonial(id) {
    const testimonials = getTestimonials().map(t => t.id === id ? { ...t, approved: false, pending: false } : t);
    set('testimonials', testimonials);
    return testimonials;
  }
  function getApprovedTestimonials() {
    return getTestimonials().filter(t => t.approved === true);
  }

  // Blog Posts
  function getBlogPosts() { return get('blogPosts') || []; }
  function addBlogPost(post) {
    const posts = getBlogPosts();
    posts.push({ ...post, id: Date.now().toString(), published: false, createdAt: new Date().toISOString() });
    set('blogPosts', posts);
    return posts;
  }
  function updateBlogPost(id, updates) {
    const posts = getBlogPosts().map(p => p.id === id ? { ...p, ...updates } : p);
    set('blogPosts', posts);
    return posts;
  }
  function deleteBlogPost(id) {
    const posts = getBlogPosts().filter(p => p.id !== id);
    set('blogPosts', posts);
    return posts;
  }

  function reset() {
    Object.keys(defaults).forEach(key => {
      localStorage.setItem(key, JSON.stringify(defaults[key]));
    });
  }

return {
    init, get, set, remove, reset,
    getProjects, setProjects, getProject, addProject, updateProject, deleteProject,
    getMessages, setMessages, addMessage, deleteMessage, markMessageRead,
    getSettings, setSettings,
    getVisitorCount, getVisitorDates, getPageViews, trackVisit,
    // Testimonials
    getTestimonials, addTestimonial, updateTestimonial, deleteTestimonial, approveTestimonial, rejectTestimonial, getApprovedTestimonials,
    // Blog
    getBlogPosts, addBlogPost, updateBlogPost, deleteBlogPost
  };
})();

// Initialize on load
Storage.init();
