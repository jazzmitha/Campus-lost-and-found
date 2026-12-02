// Shared helpers used by every page (ES module)

export const CATEGORIES = ['Electronics', 'Books', 'ID Card', 'Keys', 'Bags', 'Clothing', 'Wallet', 'Other'];
export const LOCATIONS = [
  'Library', 'Cafeteria', 'Academic Block A', 'Academic Block B', 'Hostel',
  'Sports Ground', 'Auditorium', 'Parking Lot', 'Other',
];

// ---------- login info saved in the browser ----------
export function getToken() {
  return localStorage.getItem('token');
}
export function getUser() {
  return JSON.parse(localStorage.getItem('user') || 'null');
}
export function saveLogin(data) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
}
export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  location.href = 'index.html';
}
// send the user to the login page if not logged in
export function requireLogin() {
  if (!getToken()) location.href = 'login.html';
}

// ---------- Fetch API wrapper ----------
// api('/items')  or  api('/items', 'POST', { ... })
export async function api(url, method = 'GET', body) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };

  const token = getToken();
  if (token) options.headers.Authorization = 'Bearer ' + token;
  if (body) options.body = JSON.stringify(body);

  const res = await fetch('/api' + url, options);
  const data = await res.json();

  // token expired -> log the user out
  if (res.status === 401 && token) logout();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

// ---------- small display helpers ----------
// stops user text from being run as HTML (prevents XSS)
export function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text ?? '';
  return div.innerHTML;
}

export function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function badge(text) {
  return `<span class="badge ${text}">${text}</span>`;
}

// fills a <select> with options
export function fillSelect(select, values) {
  for (const v of values) select.add(new Option(v, v));
}

// shows a message box (type = 'error' or 'success')
export function showMessage(el, text, type = 'error') {
  el.textContent = text;
  el.className = 'msg ' + type;
}

// HTML for one item card
export function itemCard(item) {
  const img = item.image
    ? `<img src="${item.image}" alt="${escapeHtml(item.title)}">`
    : `<div class="no-img">No image</div>`;
  return `
    <a class="card" href="item.html?id=${item._id}">
      ${img}
      <div class="card-body">
        <div>${badge(item.type)} ${badge(item.status)}</div>
        <h3>${escapeHtml(item.title)}</h3>
        <p class="muted">${escapeHtml(item.location)} · ${formatDate(item.date)}</p>
      </div>
    </a>`;
}

// ---------- navigation bar (same on every page) ----------
function renderNav() {
  const nav = document.querySelector('#nav');
  if (!nav) return;
  const user = getUser();

  let links = `<a href="index.html">Home</a>`;
  if (user) {
    links += `<a href="report.html">Report Item</a><a href="dashboard.html">My Dashboard</a>`;
    if (user.role === 'admin') links += `<a href="admin.html">Admin</a>`;
    links += `<button id="logoutBtn" class="link-btn">Logout (${escapeHtml(user.name)})</button>`;
  } else {
    links += `<a href="login.html">Login</a><a href="register.html">Register</a>`;
  }

  nav.innerHTML = `
    <div class="nav-inner">
      <a href="index.html" class="logo">Campus Lost &amp; Found</a>
      <button id="menuBtn" class="menu-btn" aria-label="Menu">&#9776;</button>
      <nav id="navLinks">${links}</nav>
    </div>`;

  document.querySelector('#menuBtn').addEventListener('click', () => {
    document.querySelector('#navLinks').classList.toggle('open');
  });
  const logoutBtn = document.querySelector('#logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
}

renderNav();
