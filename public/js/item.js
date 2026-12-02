import { api, getUser, escapeHtml, formatDate, badge, showMessage } from './common.js';

const id = new URLSearchParams(location.search).get('id');
const details = document.querySelector('#details');
const claimForm = document.querySelector('#claimForm');
const info = document.querySelector('#info');
const msg = document.querySelector('#msg');

async function loadItem() {
  try {
    const item = await api('/items/' + id);

    const img = item.image
      ? `<img src="${item.image}" alt="${escapeHtml(item.title)}">`
      : `<div class="no-img">No image</div>`;

    details.innerHTML = `
      <div>${img}</div>
      <div>
        <p>${badge(item.type)} ${badge(item.status)}</p>
        <h1>${escapeHtml(item.title)}</h1>
        <p><b>Category:</b> ${escapeHtml(item.category)}</p>
        <p><b>Location:</b> ${escapeHtml(item.location)}</p>
        <p><b>Date:</b> ${formatDate(item.date)}</p>
        <p><b>Posted by:</b> ${escapeHtml(item.postedBy?.name || 'Unknown')}</p>
        <p><b>Description:</b><br>${escapeHtml(item.description)}</p>
      </div>`;

    // decide whether to show the claim form
    const user = getUser();
    if (!user) {
      info.innerHTML = '<a href="login.html">Login</a> to claim this item.';
    } else if (item.postedBy?._id === user.id) {
      info.textContent = 'You posted this item. Manage it from your dashboard.';
    } else if (item.status !== 'open') {
      info.textContent = 'This item is no longer open for claims.';
    } else {
      claimForm.classList.remove('hidden');
    }
  } catch (err) {
    details.innerHTML = `<p class="msg error">${err.message}</p>`;
  }
}

claimForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api('/claims', 'POST', { itemId: id, message: claimForm.elements.message.value.trim() });
    showMessage(msg, 'Claim submitted! Track it in your dashboard.', 'success');
    claimForm.querySelector('button').disabled = true;
  } catch (err) {
    showMessage(msg, err.message);
  }
});

loadItem();
