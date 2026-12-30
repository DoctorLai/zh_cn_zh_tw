"use strict";

const NONE = [];

function createDictionary() {
  return {
    replacements: new Map(),
    // The lengths of the texts to replace, by their last character. Long texts come first.
    lengths: new Map(),
  };
}

/**
 * Adds a replacement to a dictionary. If the text already has one, that stays.
 */
function addReplacement({ replacements, lengths }, from, to) {
  if (replacements.has(from)) {
    return;
  }
  replacements.set(from, to);

  const last = from.charAt(from.length - 1);
  const known = lengths.get(last) || NONE;
  if (!known.includes(from.length)) {
    lengths.set(
      last,
      [...known, from.length].sort((a, b) => b - a),
    );
  }
}

/**
 * Converts a text with a dictionary.
 *
 * It goes from the end of the text to its start and takes the longest word that ends there, because
 * that splits Chinese text more accurately than the other way around.
 */
function convert(text, dictionary) {
  const parts = [];
  let end = text.length;

  while (end > 0) {
    const word = findWord(text, end, dictionary);

    if (word === undefined) {
      end -= 1;
      parts.push(text.charAt(end));
    } else {
      end -= word.length;
      parts.push(dictionary.replacements.get(word));
    }
  }

  return parts.reverse().join("");
}

/**
 * Converts a text, but replaces some words in the way that the user wants.
 */
function convertAroundWords(text, dictionary, words) {
  const ownWords = createDictionary();
  for (const [from, to] of Object.entries(words)) {
    addReplacement(ownWords, from, to);
  }

  const parts = [];
  let end = text.length;
  let position = end;

  while (position > 0) {
    const word = findWord(text, position, ownWords);

    if (word === undefined) {
      position -= 1;
    } else {
      parts.push(convert(text.slice(position, end), dictionary));
      parts.push(ownWords.replacements.get(word));
      position -= word.length;
      end = position;
    }
  }
  parts.push(convert(text.slice(0, end), dictionary));

  return parts.reverse().join("");
}

// Returns the longest word of the dictionary that ends at this position of the text.
function findWord(text, end, { replacements, lengths }) {
  for (const length of lengths.get(text.charAt(end - 1)) || NONE) {
    const word = text.substring(end - length, end);
    if (replacements.has(word)) {
      return word;
    }
  }
  return undefined;
}

module.exports = {
  addReplacement,
  convert,
  convertAroundWords,
  createDictionary,
};
