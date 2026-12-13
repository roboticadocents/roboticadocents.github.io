(function (root) {
  'use strict';

  function createTranslator(messages = {}) {
    return function translate(text, ...values) {
      const message = Object.hasOwn(messages, text) ? messages[text] : text;
      return message.replace(/\{(\d+)\}/g, (placeholder, index) => values[index] ?? placeholder);
    };
  }

  if (typeof module === 'object' && module.exports) module.exports = { createTranslator };
  else {
    const dictionary = document.querySelector('#sim-locale');
    root.RoboticsTranslate = createTranslator(dictionary ? JSON.parse(dictionary.textContent) : undefined);
  }
})(globalThis);
