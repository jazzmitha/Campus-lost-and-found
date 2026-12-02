import { api, requireLogin, getUser, escapeHtml, formatDate, badge, showMessage } from './common.js';

requireLogin();

const msg = document.querySelector('#msg');
const myItems = document.querySelector('#myItems');
const received = document.querySelector('#received');
const myClaims = document.querySelector('#myClaims');

document.querySelector('#welcome').textContent = `Hello, ${getUser().name}`;

function emptyRow(cols, text) {
  return `<tr><td colspan="${cols}" class="muted">${text}</td></tr>`;
}

async function loadAll() {
  try {
    // run the three requests at the same time
    const [items, claimsOnMine, claimsByMe] = await Promise.all([
      api('/items/mine'),
      api('/claims/received'),
      api('/claims/mine'),
    ]);

    myItems.innerHTML = items.length
      ? items.map((i) => `
        <tr>
          <td><a href="item.html?id=${i._id}">${escapeHtml(i.title)}</a></td>
          <td>${badge(i.type)}</td>
          <td>${formatDate(i.date)}</td>
          <td>${badge(i.status)}</td>
          <td>
            <a class="btn small" href="report.html?id=${i._id}">Edit</a>
            ${i.status !== 'returned' ? `<button class="small green" data-action="returned" data-id="${i._id}">Mark returned</button>` : ''}
            <button class="small red" data-action="delete" data-id="${i._id}">Delete</button>
          </td>
        </tr>`).join('')
      : emptyRow(5, 'You have not reported any items. <a href="report.html">Report one</a>');

    received.innerHTML = claimsOnMine.length
      ? claimsOnMine.map((c) => `
        <tr>
          <td>${escapeHtml(c.item?.title)}</td>
          <td>${escapeHtml(c.claimant?.name)}<br><span class="muted">${escapeHtml(c.claimant?.email)}</span></td>
          <td>${escapeHtml(c.message)}</td>
          <td>${badge(c.status)}</td>
          <td>
            ${c.status === 'pending' ? `
              <button class="small green" data-action="approved" data-claim="${c._id}">Approve</button>
              <button class="small red" data-action="rejected" data-claim="${c._id}">Reject</button>` : '-'}
          </td>
        </tr>`).join('')
      : emptyRow(5, 'No claims on your items yet.');

    myClaims.innerHTML = claimsByMe.length
      ? claimsByMe.map((c) => `
        <tr>
          <td>${c.item ? `<a href="item.html?id=${c.item._id}">${escapeHtml(c.item.title)}</a>` : 'Item deleted'}</td>
          <td>${escapeHtml(c.message)}</td>
          <td>${formatDate(c.createdAt)}</td>
          <td>${badge(c.status)}</td>
        </tr>`).join('')
      : emptyRow(4, 'You have not claimed any items.');
  } catch (err) {
    showMessage(msg, err.message);
  }
}

// One click listener for all buttons (event delegation)
document.querySelector('main').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const { action, id, claim } = btn.dataset;

  try {
    if (action === 'delete') {
      if (!confirm('Delete this item?')) return;
      await api('/items/' + id, 'DELETE');
    } else if (action === 'returned') {
      await api('/items/' + id, 'PUT', { status: 'returned' });
    } else if (claim) {
      await api('/claims/' + claim, 'PUT', { status: action }); // approved / rejected
    }
    showMessage(msg, 'Updated successfully', 'success');
    loadAll();
  } catch (err) {
    showMessage(msg, err.message);
  }
});

loadAll();
