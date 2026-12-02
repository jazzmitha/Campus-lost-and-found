import { api, itemCard, fillSelect, CATEGORIES, LOCATIONS } from './common.js';

const form = document.querySelector('#searchForm');
const itemsDiv = document.querySelector('#items');

fillSelect(document.querySelector('#category'), CATEGORIES);
fillSelect(document.querySelector('#location'), LOCATIONS);

async function loadItems() {
  // build the query string from the filter boxes, e.g. ?search=key&type=lost
  const params = new URLSearchParams();
  for (const id of ['search', 'category', 'location', 'type', 'sort']) {
    const value = document.querySelector('#' + id).value.trim();
    if (value) params.append(id, value);
  }

  itemsDiv.innerHTML = '<p class="muted">Loading...</p>';
  try {
    const items = await api('/items?' + params.toString());
    itemsDiv.innerHTML = items.length
      ? items.map(itemCard).join('')
      : '<p class="muted">No items found.</p>';
  } catch (err) {
    itemsDiv.innerHTML = `<p class="msg error">${err.message}</p>`;
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault(); // stop the page from reloading
  document.querySelector('#resultTitle').textContent = 'Search results';
  loadItems();
});

// re-load straight away when the sort order changes
document.querySelector('#sort').addEventListener('change', loadItems);

loadItems();
