import { useId, useRef, useState, useEffect } from 'react';
import { FiCheck, FiChevronDown } from 'react-icons/fi';

export function ChoiceField({ label, options, value, onChange, summary }) {
  const id = useId();
  const trigger = useRef(null);
  const [active, setActive] = useState(null);
  const open = active !== null;
  const selected = options.findIndex(option => option.value === value);

  useEffect(() => {
    if (!open) return;
    const close = event => {
      if (!trigger.current?.parentElement.contains(event.target)) setActive(null);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(id + '-' + active)?.scrollIntoView?.({ block: 'nearest' });
  }, [active, id, open]);

  function choose(index) {
    if (options[index] && index !== selected) onChange(options[index].value);
    setActive(null);
    trigger.current.focus({ preventScroll: true });
  }

  function handleKey(event) {
    const start = active ?? Math.max(0, selected);
    switch (event.key) {
      case 'ArrowDown': setActive(Math.min(options.length - 1, start + 1)); break;
      case 'ArrowUp': setActive(Math.max(0, start - 1)); break;
      case 'Home': setActive(0); break;
      case 'End': setActive(options.length - 1); break;
      case 'Escape': setActive(null); break;
      case 'Enter':
      case ' ':
        if (!open) return;
        choose(active);
        break;
      default: return;
    }
    event.preventDefault();
  }

  return (
    <div className="choice-field">
      <label htmlFor={id + '-trigger'}>{label}</label>
      <button type="button" ref={trigger} id={id + '-trigger'} role="combobox"
        aria-expanded={open} aria-controls={open ? id : undefined}
        aria-activedescendant={open ? id + '-' + active : undefined}
        onBlur={() => setActive(null)} onKeyDown={handleKey}
        onClick={() => setActive(open ? null : Math.max(0, selected))}>
        <span>{summary || options[selected]?.label || options[0].label}</span>
        <FiChevronDown aria-hidden />
      </button>
      {open && <ul id={id} role="listbox" aria-label={label}>
        {options.map((option, i) => (
          <li key={option.value} role="option" id={id + '-' + i}
            aria-selected={i === selected} data-active={i === active}
            onMouseDown={event => event.preventDefault()} onClick={() => choose(i)}>
            {option.label}{i === selected && <FiCheck aria-hidden />}
          </li>
        ))}
      </ul>}
    </div>
  );
}
