const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?/|~";
const AMBIGUOUS = new Set("0O1lI|`'\"{}[]()");

const form = document.querySelector("#password-form");
const output = document.querySelector("#password-output");
const lengthRange = document.querySelector("#length-range");
const lengthNumber = document.querySelector("#length-number");
const lengthValue = document.querySelector("#length-value");
const strengthBar = document.querySelector("#strength-bar");
const strengthLabel = document.querySelector("#strength-label");
const entropyLabel = document.querySelector("#entropy-label");
const statusLine = document.querySelector("#status-line");
const copyButton = document.querySelector("#copy-password");
const regenerateButton = document.querySelector("#regenerate-password");
const toggleVisibilityButton = document.querySelector("#toggle-visibility");

let visible = true;

function getRandomIndex(max) {
  if (!Number.isInteger(max) || max <= 0) {
    throw new Error("Limite aleatoire invalide.");
  }

  const cryptoApi = window.crypto || window.msCrypto;
  if (cryptoApi?.getRandomValues) {
    const values = new Uint32Array(1);
    const limit = Math.floor(0xffffffff / max) * max;
    let value;

    do {
      cryptoApi.getRandomValues(values);
      value = values[0];
    } while (value >= limit);

    return value % max;
  }

  return Math.floor(Math.random() * max);
}

function removeAmbiguous(charset) {
  return [...charset].filter((char) => !AMBIGUOUS.has(char)).join("");
}

function getSelectedGroups() {
  const data = new FormData(form);
  const avoidAmbiguous = data.get("avoidAmbiguous") === "on";
  const groups = [];

  const options = [
    ["lowercase", LOWERCASE],
    ["uppercase", UPPERCASE],
    ["numbers", NUMBERS],
    ["symbols", SYMBOLS],
  ];

  for (const [name, charset] of options) {
    if (data.get(name) === "on") {
      const filtered = avoidAmbiguous ? removeAmbiguous(charset) : charset;
      if (filtered.length > 0) {
        groups.push(filtered);
      }
    }
  }

  return groups;
}

function pick(charset) {
  return charset[getRandomIndex(charset.length)];
}

function shuffle(chars) {
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = getRandomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars;
}

function calculateEntropy(length, poolSize) {
  if (poolSize <= 1) {
    return 0;
  }

  return Math.round(length * Math.log2(poolSize));
}

function updateStrength(entropy) {
  let label = "Faible";
  let color = "var(--danger)";
  let width = "28%";

  if (entropy >= 110) {
    label = "Excellent";
    color = "var(--green)";
    width = "100%";
  } else if (entropy >= 80) {
    label = "Solide";
    color = "var(--blue)";
    width = "78%";
  } else if (entropy >= 55) {
    label = "Correct";
    color = "var(--accent)";
    width = "55%";
  }

  strengthLabel.textContent = label;
  entropyLabel.textContent = `${entropy} bits`;
  strengthBar.style.width = width;
  strengthBar.style.background = color;
}

function setStatus(message, tone = "ok") {
  statusLine.textContent = message;
  statusLine.style.color = tone === "error" ? "var(--danger)" : "var(--green)";
}

function clampLength(value) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    return 18;
  }

  return Math.min(64, Math.max(8, parsed));
}

function syncLength(value) {
  const nextLength = clampLength(value);
  lengthRange.value = String(nextLength);
  lengthNumber.value = String(nextLength);
  lengthValue.value = String(nextLength);
}

function generatePassword() {
  const length = clampLength(lengthRange.value);
  const groups = getSelectedGroups();
  const guaranteeAll = new FormData(form).get("guaranteeAll") === "on";

  if (groups.length === 0) {
    output.value = "";
    updateStrength(0);
    setStatus("Selectionne au moins un type de caractere.", "error");
    return;
  }

  const pool = groups.join("");
  const chars = [];

  if (guaranteeAll) {
    for (const group of groups) {
      chars.push(pick(group));
    }
  }

  while (chars.length < length) {
    chars.push(pick(pool));
  }

  output.value = shuffle(chars).slice(0, length).join("");
  updateStrength(calculateEntropy(length, new Set(pool).size));
  setStatus("Mot de passe genere.");
}

async function copyPassword() {
  if (!output.value) {
    setStatus("Aucun mot de passe a copier.", "error");
    return;
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(output.value);
    } else {
      output.focus();
      output.select();
      document.execCommand("copy");
      output.setSelectionRange(0, 0);
    }

    setStatus("Copie dans le presse-papiers.");
  } catch {
    output.focus();
    output.select();
    setStatus("Selectionne, tu peux copier manuellement.", "error");
  }
}

function toggleVisibility() {
  visible = !visible;
  output.classList.toggle("masked", !visible);
  toggleVisibilityButton.setAttribute("aria-label", visible ? "Masquer le mot de passe" : "Afficher le mot de passe");
  toggleVisibilityButton.setAttribute("title", visible ? "Masquer" : "Afficher");
}

lengthRange.addEventListener("input", (event) => {
  syncLength(event.target.value);
  generatePassword();
});

lengthNumber.addEventListener("input", (event) => {
  syncLength(event.target.value);
  generatePassword();
});

form.addEventListener("change", generatePassword);
regenerateButton.addEventListener("click", generatePassword);
copyButton.addEventListener("click", copyPassword);
toggleVisibilityButton.addEventListener("click", toggleVisibility);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  });
}

syncLength(lengthRange.value);
generatePassword();
