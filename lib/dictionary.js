"use strict";

const characters = require("../data/characters");
const commonWords = require("../data/common-words");
const words = require("../data/words");
const { addReplacement, convert, createDictionary } = require("./convert");

const toSimplified = createDictionary();
const toTraditional = createDictionary();

for (const [simplified, forms] of Object.entries(characters)) {
  addForms(simplified, forms.split(" "));
}

const commonForms = commonWords
  .trim()
  .split(/\s+/)
  .map((word) => [word, convert(word, toTraditional)]);

for (const [simplified, forms] of [...Object.entries(words), ...commonForms]) {
  addForms(simplified, forms.split(" "));

  // Words that are already in the right script stay as they are.
  addReplacement(toSimplified, simplified, simplified);
  for (const form of forms.split(" ")) {
    addReplacement(toTraditional, form, form);
  }
}

function addForms(simplified, forms) {
  addReplacement(toTraditional, simplified, forms[0]);
  for (const form of forms) {
    addReplacement(toSimplified, form, simplified);
  }
}

module.exports = { toSimplified, toTraditional };
