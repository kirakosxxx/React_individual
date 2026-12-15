import { useRef, useState } from 'react';
import { LIMITS, hasErrors, validatePoll } from '../logic/validation';
import { newId } from '../api/errors';

/**
 * Form for creating AND editing a poll.
 * initialValues = { question, description, closesAt, options: [{ id, text }] }
 * lockedOptionIds = options that already have votes: they can be renamed but not removed.
 */
export default function PollForm({ initialValues, isNew, lockedOptionIds = [], submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  // useRef: a map of field name -> input element, to focus the first field with an error.
  const fieldRefs = useRef({});
  const setRef = (name) => (element) => {
    fieldRefs.current[name] = element;
  };

  const update = (name) => (event) => setValues((v) => ({ ...v, [name]: event.target.value }));

  function updateOption(index, text) {
    setValues((v) => ({
      ...v,
      options: v.options.map((o, i) => (i === index ? { ...o, text } : o)),
    }));
  }

  function addOption() {
    setValues((v) => ({ ...v, options: [...v.options, { id: newId('o'), text: '' }] }));
  }

  function removeOption(index) {
    setValues((v) => ({ ...v, options: v.options.filter((_, i) => i !== index) }));
  }

  function focusFirstError(found) {
    const order = ['question', 'description', 'closesAt'];
    const firstField = order.find((name) => found[name]);
    if (firstField) return fieldRefs.current[firstField]?.focus();
    if (found.optionItems) {
      const index = Math.min(...Object.keys(found.optionItems).map(Number));
      return fieldRefs.current[`option-${index}`]?.focus();
    }
    if (found.options) fieldRefs.current.addOption?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');
    const found = validatePoll(values, { isNew });
    setErrors(found);
    if (hasErrors(found)) {
      focusFirstError(found);
      return;
    }
    setSaving(true);
    try {
      await onSubmit(values);
    } catch (e) {
      setServerError(e.message);
      setSaving(false);
    }
  }

  const optionError = (index) => errors.optionItems?.[index];

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="question">Question *</label>
        <input
          id="question"
          ref={setRef('question')}
          value={values.question}
          onChange={update('question')}
          maxLength={LIMITS.questionMax + 20}
          aria-invalid={Boolean(errors.question)}
          aria-describedby={errors.question ? 'question-error' : undefined}
        />
        {errors.question && (
          <p id="question-error" className="field-error">
            {errors.question}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="description">Description (optional)</label>
        <textarea
          id="description"
          ref={setRef('description')}
          rows={3}
          value={values.description}
          onChange={update('description')}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'description-error' : undefined}
        />
        {errors.description && (
          <p id="description-error" className="field-error">
            {errors.description}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="closesAt">Closing date and time *</label>
        <input
          id="closesAt"
          type="datetime-local"
          ref={setRef('closesAt')}
          value={values.closesAt}
          onChange={update('closesAt')}
          aria-invalid={Boolean(errors.closesAt)}
          aria-describedby={errors.closesAt ? 'closesAt-error' : undefined}
        />
        {errors.closesAt && (
          <p id="closesAt-error" className="field-error">
            {errors.closesAt}
          </p>
        )}
      </div>

      <fieldset>
        <legend>
          Answer options * ({LIMITS.optionsMin}–{LIMITS.optionsMax})
        </legend>
        {values.options.map((option, index) => {
          const locked = lockedOptionIds.includes(option.id);
          const inputId = `option-${index}`;
          return (
            <div className="option-row" key={option.id}>
              <label htmlFor={inputId} className="sr-only">
                Option {index + 1}
              </label>
              <span className="option-number" aria-hidden="true">
                {index + 1}.
              </span>
              <div className="option-input">
                <input
                  id={inputId}
                  ref={setRef(inputId)}
                  value={option.text}
                  placeholder={`Option ${index + 1}`}
                  onChange={(e) => updateOption(index, e.target.value)}
                  aria-invalid={Boolean(optionError(index))}
                  aria-describedby={optionError(index) ? `${inputId}-error` : undefined}
                />
                {optionError(index) && (
                  <p id={`${inputId}-error`} className="field-error">
                    {optionError(index)}
                  </p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-small"
                onClick={() => removeOption(index)}
                disabled={locked}
                title={locked ? 'This option already has votes' : undefined}
                aria-label={locked ? `Option ${index + 1} has votes and cannot be removed` : `Remove option ${index + 1}`}
              >
                Remove
              </button>
            </div>
          );
        })}
        {errors.options && (
          <p id="options-error" className="field-error">
            {errors.options}
          </p>
        )}
        <button
          type="button"
          ref={setRef('addOption')}
          className="btn btn-small"
          onClick={addOption}
          disabled={values.options.length >= LIMITS.optionsMax}
        >
          + Add option
        </button>
      </fieldset>

      {serverError && (
        <div className="notice notice-error" role="alert">
          <p>{serverError}</p>
        </div>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
