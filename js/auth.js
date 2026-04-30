// ===== AUTHENTICATION =====
const Auth = (() => {
  const AUTH_KEY = 'admin_auth';
  const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(16);
  }

  function login(email, password) {
    const adminEmail = 'admin@portfolio.com';
    const adminPassword = 'admin123';
    
    if (email === adminEmail && password === adminPassword) {
      const session = {
        email,
        loggedIn: true,
        expiresAt: Date.now() + SESSION_DURATION
      };
      localStorage.setItem(AUTH_KEY, JSON.stringify(session));
      return { success: true, message: 'Login successful' };
    }
    return { success: false, message: 'Invalid credentials' };
  }

  function logout() {
    localStorage.removeItem(AUTH_KEY);
    window.location.href = '../admin/login.html';
  }

  function checkAuth() {
    const session = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
    if (!session || !session.loggedIn || Date.now() > session.expiresAt) {
      localStorage.removeItem(AUTH_KEY);
      return false;
    }
    return true;
  }

  function requireAuth() {
    if (!checkAuth()) {
      window.location.href = '../admin/login.html';
      return false;
    }
    return true;
  }

  function getUser() {
    const session = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
    if (session && session.loggedIn) {
      return Storage.get('user');
    }
    return null;
  }

  return { login, logout, checkAuth, requireAuth, getUser, hashPassword };
})();

// Admin redirect if not authenticated
if (document.body.classList.contains('admin-body') && !document.body.classList.contains('login-page')) {
  Auth.requireAuth();
}
