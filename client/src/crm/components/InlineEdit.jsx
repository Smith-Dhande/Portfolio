import { useState, useRef, useEffect } from 'react';
import { Pencil, Check } from 'lucide-react';

/**
 * Click-to-edit inline text/number/date/url field.
 * Saves on Enter (single-line) or blur; cancels on Escape.
 */
export const InlineText = ({
  value,
  onSave,
  type = 'text',
  placeholder = 'Click to edit',
  className = '',
  inputClassName = '',
  multiline = false,
  rows = 3,
  formatDisplay,
  emptyLabel = '—',
  ariaLabel,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value ?? '');
  const inputRef = useRef(null);

  const startEditing = () => {
    setDraft(value ?? '');
    setEditing(true);
  };

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      if (type === 'text' && !multiline && inputRef.current.select) {
        inputRef.current.select();
      }
    }
  }, [editing, type, multiline]);

  const commit = () => {
    setEditing(false);
    const nextVal = type === 'number' ? Number(draft) || 0 : String(draft);
    if (nextVal !== (value ?? '')) {
      onSave(nextVal);
    }
  };

  const cancel = () => {
    setDraft(value ?? '');
    setEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    } else if (e.key === 'Enter' && (!multiline || (e.metaKey || e.ctrlKey))) {
      e.preventDefault();
      commit();
    }
  };

  if (editing) {
    if (multiline) {
      return (
        <div className="w-full space-y-1.5">
          <textarea
            ref={inputRef}
            rows={rows}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={ariaLabel || placeholder}
            className={`w-full px-2.5 py-1.5 rounded-lg bg-bg border border-accent-blue text-text text-sm focus:outline-none resize-y ${inputClassName}`}
          />
          <div className="flex items-center justify-end gap-2 text-[10px] font-mono text-text-muted">
            <span>Ctrl+Enter or click outside to save · Esc to cancel</span>
          </div>
        </div>
      );
    }

    return (
      <input
        ref={inputRef}
        type={type}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={ariaLabel || placeholder}
        className={`w-full px-2 py-1 rounded-md bg-bg border border-accent-blue text-text focus:outline-none ${inputClassName || className}`}
      />
    );
  }

  const displayText = formatDisplay
    ? formatDisplay(value)
    : value !== undefined && value !== null && String(value).trim() !== ''
      ? String(value)
      : null;

  return (
    <button
      type="button"
      onClick={startEditing}
      title="Click to edit inline"
      className={`group/inline text-left rounded-md px-1.5 -mx-1.5 py-0.5 hover:bg-bg-tertiary/70 border border-transparent hover:border-border transition-colors inline-flex items-start gap-1.5 max-w-full ${className}`}
    >
      <span className={`min-w-0 break-words ${displayText ? '' : 'text-text-muted italic'}`}>
        {displayText || emptyLabel}
      </span>
      <Pencil
        size={11}
        className="shrink-0 mt-1 opacity-0 group-hover/inline:opacity-60 text-text-secondary transition-opacity"
      />
    </button>
  );
};

/**
 * Compact inline dropdown pill for statuses, stages, priorities, and categories.
 */
export const InlineSelectPill = ({
  value,
  options,
  onChange,
  toneMap = {},
  className = '',
  ariaLabel = 'Change status',
}) => {
  const toneClass =
    toneMap[value] ||
    'bg-bg-tertiary text-text-secondary border-border hover:border-accent-blue';

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={ariaLabel}
      className={`text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none focus:ring-1 focus:ring-accent-blue transition-colors appearance-none ${toneClass} ${className}`}
    >
      {options.map((opt) => {
        const optVal = typeof opt === 'string' ? opt : opt.value;
        const optLabel = typeof opt === 'string' ? opt : opt.label;
        return (
          <option
            key={optVal}
            value={optVal}
            className="bg-bg-secondary text-text font-sans normal-case"
          >
            {optLabel}
          </option>
        );
      })}
    </select>
  );
};

/**
 * Inline toggle pill (e.g. Featured, Verified, Done)
 */
export const InlineToggle = ({ checked, onChange, labelTrue = 'Yes', labelFalse = 'No' }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider border transition-colors ${
      checked
        ? 'bg-accent-blue text-white border-accent-blue'
        : 'bg-bg-tertiary text-text-muted border-border hover:text-text'
    }`}
  >
    {checked && <Check size={11} strokeWidth={2.5} />}
    <span>{checked ? labelTrue : labelFalse}</span>
  </button>
);
