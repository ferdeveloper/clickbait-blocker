/**
 * Popup de la extensión: modo de visualización y frases personalizadas.
 */

const STORAGE_KEY = 'clickbaitDisplayMode';
const STORAGE_KEY_CUSTOM = 'clickbaitCustomPhrases';
const DEFAULT_MODE = 'resaltar';

const select = document.getElementById('display-mode');
const customInput = document.getElementById('custom-input');
const customAddBtn = document.getElementById('custom-add');
const customList = document.getElementById('custom-list');

// --- Modo de visualización ---
chrome.storage.sync.get(STORAGE_KEY, (data) => {
  const mode = data[STORAGE_KEY] || DEFAULT_MODE;
  select.value = mode;
});

select.addEventListener('change', () => {
  chrome.storage.sync.set({ [STORAGE_KEY]: select.value });
});

// --- Frases personalizadas ---
function renderCustomList(phrases) {
  customList.innerHTML = '';
  (phrases || []).forEach((phrase, index) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${escapeHtml(phrase)}</span><button type="button" data-index="${index}">Eliminar</button>`;
    li.querySelector('button').addEventListener('click', () => removeCustomPhrase(index));
    customList.appendChild(li);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function loadCustomPhrases() {
  chrome.storage.sync.get(STORAGE_KEY_CUSTOM, (data) => {
    const phrases = data[STORAGE_KEY_CUSTOM] || [];
    renderCustomList(phrases);
  });
}

function saveCustomPhrases(phrases) {
  chrome.storage.sync.set({ [STORAGE_KEY_CUSTOM]: phrases });
  renderCustomList(phrases);
}

function addCustomPhrase() {
  const phrase = customInput.value.trim();
  if (!phrase) return;

  chrome.storage.sync.get(STORAGE_KEY_CUSTOM, (data) => {
    const phrases = data[STORAGE_KEY_CUSTOM] || [];
    if (phrases.includes(phrase)) {
      customInput.value = '';
      return;
    }
    phrases.push(phrase);
    saveCustomPhrases(phrases);
    customInput.value = '';
    customInput.focus();
  });
}

function removeCustomPhrase(index) {
  chrome.storage.sync.get(STORAGE_KEY_CUSTOM, (data) => {
    const phrases = data[STORAGE_KEY_CUSTOM] || [];
    phrases.splice(index, 1);
    saveCustomPhrases(phrases);
  });
}

customAddBtn.addEventListener('click', addCustomPhrase);
customInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addCustomPhrase();
  }
});

loadCustomPhrases();
