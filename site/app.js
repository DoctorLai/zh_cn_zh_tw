import {
  convertToSimplifiedChinese,
  convertToTraditionalChinese,
  detectChinese,
} from "../index.js";
import { isSupported, LANGUAGES, matchLanguage, pathOf } from "./languages.mjs";
import { load, save } from "./storage.js";
import { isDark, toggleTheme } from "./theme.js";

// The same characters mean different things here, so they need different traditional forms.
const EXAMPLE =
  "皇后后来发现，理发师把她的头发剪短了。干部们周末在周围游览，每人吃了一碗干净的面条。";

const CONVERTERS = {
  "zh-TW": {
    name: "convertToTraditionalChinese",
    convert: convertToTraditionalChinese,
  },
  "zh-CN": {
    name: "convertToSimplifiedChinese",
    convert: convertToSimplifiedChinese,
  },
};

const find = (id) => document.getElementById(id);

/**
 * Connects the page to the library.
 */
export function startApp() {
  startLanguage();
  startTheme();
  startConverter();
  startCopy();
}

function startTheme() {
  const button = find("theme");
  button.setAttribute("aria-pressed", isDark());
  button.addEventListener("click", () => {
    toggleTheme();
    button.setAttribute("aria-pressed", isDark());
  });
}

function startConverter() {
  const input = find("input");
  const output = find("output");
  const select = find("target");

  function render() {
    const target =
      select.value === "auto" ? chooseTarget(input.value) : select.value;
    const { name, convert } = CONVERTERS[target];
    const option = [...select.options].find(({ value }) => value === target);

    output.value = convert(input.value);
    // The browser picks a font for this language. The scripts share many characters that look
    // different in each of them.
    output.lang = target;
    find("output-label").textContent = option.text;
    for (const element of document.querySelectorAll(".function")) {
      element.textContent = name;
    }
  }

  function setInput(text) {
    input.value = text;
    render();
  }

  function showExample() {
    setInput(
      select.value === "zh-CN" ? convertToTraditionalChinese(EXAMPLE) : EXAMPLE,
    );
  }

  const saved = load("target");
  if (Object.keys(CONVERTERS).includes(saved)) {
    select.value = saved;
  }
  select.addEventListener("change", () => {
    save("target", select.value);
    render();
  });
  input.addEventListener("input", render);
  find("example").addEventListener("click", showExample);
  find("clear").addEventListener("click", () => {
    setInput("");
    input.focus();
  });
  showExample();
  // After a click on "Back", the browser can bring back the text that the visitor typed.
  window.addEventListener("pageshow", render);
}

function chooseTarget(text) {
  return detectChinese(text) === "zh-TW" ? "zh-CN" : "zh-TW";
}

function startCopy() {
  const output = find("output");
  const status = find("status");

  find("copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = status.dataset.copied;
      setTimeout(() => (status.textContent = ""), 2000);
    } catch {
      // The browser denied access, so select the text for copying by hand.
      output.select();
    }
  });
}

function startLanguage() {
  const select = find("language");
  const current = document.documentElement.lang;
  const saved = load("language");

  // The start page is in English. Visitors who prefer another language go on to its page, unless
  // they chose English.
  const preferred = isSupported(saved)
    ? saved
    : matchLanguage(navigator.languages);
  const hasChosen = new URLSearchParams(location.search).has("lang");
  if (current === "en" && preferred !== "en" && !hasChosen) {
    location.replace(pathOf(preferred));
  }

  select.addEventListener("change", () => {
    const { code } = LANGUAGES.find(
      (language) => language.code === select.value,
    );
    save("language", code);
    // The browser can come back to this page, which should then show its own language.
    select.value = current;
    // The address keeps the choice of English for browsers that block storage.
    const path = code === "en" ? "?lang=en" : pathOf(code);
    location.assign((current === "en" ? "./" : "../") + path);
  });
}
