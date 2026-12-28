"use strict";
/**
 * Format displayed thousands groups without changing mathematical values.
 *
 * "1,456,239" -> "1 456 239"
 * "12,500.75" -> "12 500.75"
 * "3, 5, 8" stays "3, 5, 8" (a list of separate numbers)
 * Source data, answers, IDs, and teacher CSV output are left intact.
 * Ambiguous unspaced strings such as "1,234" are interpreted as one number.
 */
(function () {
  const GROUPS = /(^|[^\d])(\d{1,3}(?:,\d{3})+)(?!\d)/g;
  function format(value) {
    if (typeof value !== "string") return value;
    return value.replace(GROUPS, (_match, before, numeric) =>
      before + numeric.replace(/,/g, " ")
    );
  }
  function formatQuestion(question) {
    if (!question || typeof question !== "object") return question;
    return {
      ...question,
      question: format(question.question),
      prompt: format(question.prompt),
      options: Array.isArray(question.options)
        ? question.options.map(format)
        : question.options,
      ...("explanation" in question ? {explanation:format(question.explanation)} : {}),
      standardText: format(question.standardText)
    };
  }
  window.MQC_formatNumberGroups = format;
  window.MQC_formatQuestion = formatQuestion;
})();
