import { api, requireLogin, getUser, escapeHtml, formatDate, badge, showMessage } from './common.js';

requireLogin();
if (getUser().role !== 'admin') location.href = 'index.html'; // normal users cannot open this page

const msg = document.querySelector('#msg');

const STAT_LABELS = {
  totalItems: 'Total items', lost: 'Lost', found: 'Found', open: 'Open',
  claimed: 'Claimed', returned: 'Returned', users: 'Users',
  pendingClaims: 'Pending claims', approvedClaims: 'Approved claims', rejectedClaims: 'Rejected claims',
};

async function loadAll() {
  try {
    const [stats, items, claims] = await Promise.all([
      api('/admin/stats'),
      api('/items'),
      api('/admin/claims'),
    ]);

    document.querySelector('#stats').innerHTML = Object.keys(STAT_LABELS)
      .map((key) => `<div class="stat"><b>${stats[key]}</b>${STAT_LABELS[key]}</div>`)
      .join('');

    document.querySelector('#items').innerHTML = items.map((i) => `
      <tr>
        <td><a href="item.html?id=${i._id}">${escapeHtml(i.title)}</a></td>
        <td>${badge(i.type)}</td>
        <td>${escapeHtml(i.postedBy?.name || '-')}</td>
        <td>${formatDate(i.date)}</td>
        <td>
          <select data-status="${i._id}">
            ${['open', 'claimed', 'returned'].map((s) =>
              `<option ${s === i.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </td>
        <td><button class="small red" data-delete="${i._id}">Delete</button></td>
      </tr>`).join('');

    document.querySelector('#claims').innerHTML = claims.length
      ? claims.map((c) => `
        <tr>
          <td>${escapeHtml(c.item?.title || 'Item deleted')}</td>
          <td>${escapeHtml(c.claimant?.name)}</td>
          <td>${escapeHtml(c.message)}</td>
          <td>${badge(c.status)}</td>
          <td>
            ${c.status === 'pending' ? `
              <button class="small green" data-claim="${c._id}" data-value="approved">Approve</button>
              <button class="small red" data-claim="${c._id}" data-value="rejected">Reject</button>` : '-'}
          </td>
        </tr>`).join('')
      : '<tr><td colspan="5" class="muted">No claims yet.</td></tr>';
  } catch (err) {
    showMessage(msg, err.message);
  }
}

// helper: run an API call, show the result and reload the tables
async function run(task) {
  try {
    await task();
    showMessage(msg, 'Updated successfully', 'success');
    loadAll();
  } catch (err) {
    showMessage(msg, err.message);
  }
}

const main = document.querySelector('main');

// change item status from the dropdown
main.addEventListener('change', (e) => {
  const id = e.target.dataset.status;
  if (id) run(() => api('/items/' + id, 'PUT', { status: e.target.value }));
});

// delete item / approve / reject buttons
main.addEventListener('click', (e) => {
  const { delete: deleteId, claim, value } = e.target.dataset;
  if (deleteId && confirm('Delete this item?')) {
    run(() => api('/items/' + deleteId, 'DELETE'));
  } else if (claim) {
    run(() => api('/claims/' + claim, 'PUT', { status: value }));
  }
});

loadAll();
