/**
 * Clickbait Blocker
 * Busca frases clickbait (listado + frases personalizadas) y las muestra según el modo.
 */

const STORAGE_KEY = 'clickbaitDisplayMode';
const STORAGE_KEY_CUSTOM = 'clickbaitCustomPhrases';
const DEFAULT_MODE = 'resaltar';

const ESTILOS = {
  tachar: 'text-decoration: line-through; color: red;',
  ocultar: 'visibility: hidden;',
  resaltar: 'background-color: #fef08a; color: #1a1a1a;'
};

const FINES_ORACION = '.!?\n';

function buildFrasesOrdenadas(customPhrases) {
  const builtIn = typeof TEXTOS_CLICKBAIT !== 'undefined' ? TEXTOS_CLICKBAIT : [];
  const custom = Array.isArray(customPhrases) ? customPhrases : [];
  return [...builtIn, ...custom]
    .filter((f) => f && String(f).trim())
    .sort((a, b) => b.length - a.length);
}

/**
 * Encuentra la siguiente coincidencia de cualquier frase clickbait en el texto.
 */
function encontrarSiguienteCoincidencia(texto, textoMinusculas, pos, frasesOrdenadas) {
  let best = null;
  for (const frase of frasesOrdenadas) {
    const idx = textoMinusculas.indexOf(frase.toLowerCase(), pos);
    if (idx === -1) continue;
    const len = frase.length;
    if (best === null || idx < best.index || (idx === best.index && len > best.length)) {
      best = { index: idx, length: len, text: texto.slice(idx, idx + len), frase };
    }
  }
  return best;
}

/**
 * Expande el rango a los límites de la oración completa.
 */
function expandirAOracionCompleta(texto, index, length) {
  let inicio = 0;
  for (let i = index - 1; i >= 0; i--) {
    if (FINES_ORACION.includes(texto[i])) {
      inicio = i + 1;
      break;
    }
  }
  let fin = texto.length;
  for (let i = index + length; i < texto.length; i++) {
    if (FINES_ORACION.includes(texto[i])) {
      fin = i + 1;
      break;
    }
  }
  return { inicio, fin, text: texto.slice(inicio, fin) };
}

/**
 * Procesa un nodo de texto con la lista de frases dada.
 */
function procesarNodoTexto(textNode, estilo, frasesOrdenadas) {
  if (frasesOrdenadas.length === 0) return;

  const texto = textNode.textContent;
  const textoMinusculas = texto.toLowerCase();
  let pos = 0;
  let tuvoCoincidencia = false;
  const fragment = document.createDocumentFragment();

  while (pos < texto.length) {
    const best = encontrarSiguienteCoincidencia(texto, textoMinusculas, pos, frasesOrdenadas);
    if (best === null) {
      fragment.appendChild(document.createTextNode(texto.slice(pos)));
      break;
    }
    const { inicio, fin, text: textoOracion } = expandirAOracionCompleta(texto, best.index, best.length);

    if (inicio > pos) {
      fragment.appendChild(document.createTextNode(texto.slice(pos, inicio)));
    }
    const span = document.createElement('span');
    span.setAttribute('style', estilo);
    span.setAttribute('data-clickbait-blocker', 'marked');
    span.setAttribute('data-clickbait-trigger', best.frase);
    span.textContent = textoOracion;
    fragment.appendChild(span);
    tuvoCoincidencia = true;
    pos = fin;
  }

  if (!tuvoCoincidencia) return;

  const parent = textNode.parentNode;
  if (parent && !parent.closest('script, style, noscript')) {
    parent.replaceChild(fragment, textNode);
  }
}

function contieneAlgunaFrase(texto, frasesOrdenadas) {
  const t = texto.toLowerCase();
  return frasesOrdenadas.some((frase) => t.includes(frase.toLowerCase()));
}

/**
 * Recorre los nodos de texto y marca según la lista de frases.
 */
function marcarPalabrasEnPagina(displayMode, frasesOrdenadas) {
  const estilo = ESTILOS[displayMode] || ESTILOS[DEFAULT_MODE];

  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const parent = node.parentNode;
        if (!parent || parent.closest('script, style, noscript')) {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.closest('[data-clickbait-blocker="marked"]')) {
          return NodeFilter.FILTER_REJECT;
        }
        const text = node.textContent;
        if (!text || text.trim().length === 0) return NodeFilter.FILTER_REJECT;
        if (!contieneAlgunaFrase(text, frasesOrdenadas)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  const nodos = [];
  let n;
  while ((n = walker.nextNode())) nodos.push(n);

  nodos.forEach((textNode) => {
    procesarNodoTexto(textNode, estilo, frasesOrdenadas);
  });
}

function actualizarEstiloMarcados(displayMode) {
  const estilo = ESTILOS[displayMode] || ESTILOS[DEFAULT_MODE];
  document
    .querySelectorAll('[data-clickbait-blocker="marked"]')
    .forEach((span) => span.setAttribute('style', estilo));
}

/**
 * Quita el marcado de los spans que se crearon por una frase personalizada eliminada.
 * Reemplaza cada span por un nodo de texto con su contenido.
 */
function desmarcarPorFrasesEliminadas(removedPhrases) {
  if (!removedPhrases || removedPhrases.length === 0) return;
  const set = new Set(removedPhrases.map((p) => String(p).trim()).filter(Boolean));
  document.querySelectorAll('[data-clickbait-blocker="marked"][data-clickbait-trigger]').forEach((span) => {
    const trigger = span.getAttribute('data-clickbait-trigger');
    if (trigger != null && set.has(trigger)) {
      const textNode = document.createTextNode(span.textContent);
      span.parentNode.replaceChild(textNode, span);
    }
  });
}

function init() {
  chrome.storage.sync.get([STORAGE_KEY, STORAGE_KEY_CUSTOM], (data) => {
    const mode = data[STORAGE_KEY] || DEFAULT_MODE;
    const customPhrases = data[STORAGE_KEY_CUSTOM] || [];
    const frasesOrdenadas = buildFrasesOrdenadas(customPhrases);
    marcarPalabrasEnPagina(mode, frasesOrdenadas);
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'sync') return;
    if (changes[STORAGE_KEY]) {
      const newMode = changes[STORAGE_KEY].newValue || DEFAULT_MODE;
      actualizarEstiloMarcados(newMode);
    }
    if (changes[STORAGE_KEY_CUSTOM]) {
      const oldCustom = changes[STORAGE_KEY_CUSTOM].oldValue || [];
      const newCustom = changes[STORAGE_KEY_CUSTOM].newValue || [];
      const removedPhrases = oldCustom.filter((p) => !newCustom.includes(p));
      desmarcarPorFrasesEliminadas(removedPhrases);
      const frasesOrdenadas = buildFrasesOrdenadas(newCustom);
      chrome.storage.sync.get(STORAGE_KEY, (data) => {
        const mode = data[STORAGE_KEY] || DEFAULT_MODE;
        marcarPalabrasEnPagina(mode, frasesOrdenadas);
      });
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
