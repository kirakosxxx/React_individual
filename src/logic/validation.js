// Form checks. Each function returns an object of error messages.
// An empty object means "no errors".

export const LIMITS = {
  questionMin: 5,
  questionMax: 150,
  descriptionMax: 500,
  optionsMin: 2,
  optionsMax: 10,
  optionMax: 80,
  participantMin: 4,
  participantMax: 10,
};

/**
 * values = { question, description, closesAt, options: [{ id, text }] }
 * closesAt is the string from <input type="datetime-local">, e.g. "2027-01-31T20:00".
 * For a NEW poll the closing time must be in the future.
 */
export function validatePoll(values, { isNew = true, now = Date.now() } = {}) {
  const errors = {};
  const question = values.question.trim();

  if (!question) {
    errors.question = 'Question is required.';
  } else if (question.length < LIMITS.questionMin) {
    errors.question = `Question must be at least ${LIMITS.questionMin} characters.`;
  } else if (question.length > LIMITS.questionMax) {
    errors.question = `Question must be at most ${LIMITS.questionMax} characters.`;
  }

  if (values.description.trim().length > LIMITS.descriptionMax) {
    errors.description = `Description must be at most ${LIMITS.descriptionMax} characters.`;
  }

  if (!values.closesAt) {
    errors.closesAt = 'Closing date and time are required.';
  } else {
    const time = new Date(values.closesAt).getTime();
    if (Number.isNaN(time)) {
      errors.closesAt = 'Enter a valid date and time.';
    } else if (isNew && time <= now) {
      errors.closesAt = 'Closing time must be in the future.';
    }
  }

  const options = values.options;
  const optionErrors = {};
  const seen = new Map();
  options.forEach((option, index) => {
    const text = option.text.trim();
    if (!text) {
      optionErrors[index] = 'Option text is required.';
      return;
    }
    if (text.length > LIMITS.optionMax) {
      optionErrors[index] = `Option must be at most ${LIMITS.optionMax} characters.`;
      return;
    }
    const key = text.toLowerCase();
    if (seen.has(key)) {
      optionErrors[index] = 'This option is a duplicate.';
    } else {
      seen.set(key, index);
    }
  });
  if (Object.keys(optionErrors).length > 0) {
    errors.optionItems = optionErrors;
  }

  if (options.length < LIMITS.optionsMin) {
    errors.options = `Add at least ${LIMITS.optionsMin} options.`;
  } else if (options.length > LIMITS.optionsMax) {
    errors.options = `A poll can have at most ${LIMITS.optionsMax} options.`;
  }

  return errors;
}

/** Student ID: required, digits only, 4 to 10 digits (for example 100101). */
export function validateParticipantId(value) {
  const id = value.trim();
  if (!id) return 'Student ID is required.';
  if (!/^\d+$/.test(id)) return 'Student ID must contain digits only.';
  if (id.length < LIMITS.participantMin || id.length > LIMITS.participantMax) {
    return `Student ID must have ${LIMITS.participantMin} to ${LIMITS.participantMax} digits.`;
  }
  return '';
}

export function validateVote({ optionId, participantId }) {
  const errors = {};
  if (!optionId) errors.optionId = 'Choose one option.';
  const idError = validateParticipantId(participantId);
  if (idError) errors.participantId = idError;
  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
