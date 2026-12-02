import { api, requireLogin, fillSelect, showMessage, CATEGORIES, LOCATIONS } from './common.js';

requireLogin();

const form = document.querySelector('#itemForm');
const msg = document.querySelector('#msg');
const preview = document.querySelector('#preview');
let imageData = ''; // base64 text of the chosen image

fillSelect(form.elements.category, CATEGORIES);
fillSelect(form.elements.location, LOCATIONS);
form.elements.date.max = new Date().toISOString().split('T')[0]; // no future dates

// If the URL has ?id=..., we are editing an existing item
const editId = new URLSearchParams(location.search).get('id');

async function loadForEdit() {
  document.querySelector('#formTitle').textContent = 'Edit item';
  try {
    const item = await api('/items/' + editId);
    form.elements.type.value = item.type;
    form.elements.title.value = item.title;
    form.elements.category.value = item.category;
    form.elements.location.value = item.location;
    form.elements.date.value = item.date.split('T')[0];
    form.elements.description.value = item.description;
    if (item.image) {
      imageData = item.image;
      preview.src = item.image;
      preview.classList.remove('hidden');
    }
  } catch (err) {
    showMessage(msg, err.message);
  }
}
if (editId) loadForEdit();

// convert the chosen image file into base64 text using FileReader
form.elements.image.addEventListener('change', () => {
  const file = form.elements.image.files[0];
  if (!file) return;
  if (file.size > 1024 * 1024) {
    form.elements.image.value = '';
    return showMessage(msg, 'Image must be smaller than 1 MB');
  }
  const reader = new FileReader();
  reader.onload = () => {
    imageData = reader.result;
    preview.src = imageData;
    preview.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const item = {
    type: form.elements.type.value,
    title: form.elements.title.value.trim(),
    category: form.elements.category.value,
    location: form.elements.location.value,
    date: form.elements.date.value,
    description: form.elements.description.value.trim(),
    image: imageData,
  };

  try {
    if (editId) {
      await api('/items/' + editId, 'PUT', item);
    } else {
      await api('/items', 'POST', item);
    }
    showMessage(msg, 'Saved successfully!', 'success');
    setTimeout(() => (location.href = 'dashboard.html'), 800);
  } catch (err) {
    showMessage(msg, err.message);
  }
});
