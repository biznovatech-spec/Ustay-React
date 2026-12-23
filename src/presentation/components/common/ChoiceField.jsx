import { Children, isValidElement, useLayoutEffect, useId, useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './choice.css';
import { FiCheck, FiChevronDown } from 'react-icons/fi';

export function ChoiceField({ label, options, value, onChange, summary, compact, title, disabled }) {
  const id = useId();
  const popup = useRef(null);
  const trigger = useRef(null);
  const [active, setActive] = useState(null);
  const open = active !== null;
  const selected = options.findIndex(option => option.value === value);

  useEffect(() => {
    if (!open) return;
    const close = event => {
      if (!popup.current?.contains(event.target) && !trigger.current?.parentElement.contains(event.target)) setActive(null);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(id + '-' + active)?.scrollIntoView?.({ block: 'nearest' });
  }, [active, id, open]);

  useLayoutEffect(() => {
    if (!open || !compact) return;
    function position() {
      const rect = trigger.current.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom;
      const above = below < 235 && rect.top > below;
      const width = Math.min(window.innerWidth - 24, Math.max(185, rect.width));
      Object.assign(popup.current.style, {
        width: width + 'px',
        left: Math.max(12, Math.min(rect.left, window.innerWidth - width - 12)) + 'px',
        maxHeight: Math.max(0, Math.min(280, (above ? rect.top : below) - 16)) + 'px',
        top: above ? 'auto' : rect.bottom + 6 + 'px',
        bottom: above ? window.innerHeight - rect.top + 6 + 'px' : 'auto',
      });
    }
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open, compact]);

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
      default: {
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
        const next = options.findIndex(o => String(o.label).toLowerCase().startsWith(event.key.toLowerCase()));
        if (next >= 0) setActive(next);
      }
    }
    event.preventDefault();
  }

  const Wrapper = compact ? 'span' : 'div';
  const list = open && <ul ref={popup} className={compact ? "va-options" : undefined} id={id} role="listbox" aria-label={label}>
        {options.map((option, i) => (
          <li key={option.value} role="option" id={id + '-' + i}
            aria-selected={i === selected} data-active={i === active}
            onMouseDown={event => event.preventDefault()} onClick={() => choose(i)}>
            {option.label}{i === selected && <FiCheck aria-hidden />}
          </li>
        ))}
      </ul>;
  return (
    <Wrapper className={compact ? "va-select" : "choice-field"}>
      {!compact && <label htmlFor={id + "-trigger"}>{label}</label>}
      <button type="button" ref={trigger} title={title} disabled={disabled} aria-label={compact ? label : undefined} id={id + '-trigger'} role="combobox"
        aria-expanded={open} aria-controls={open ? id : undefined}
        aria-activedescendant={open ? id + '-' + active : undefined}
        onBlur={() => setActive(null)} onKeyDown={handleKey}
        onClick={() => setActive(open ? null : Math.max(0, selected))}>
        <span>{summary || options[selected]?.label || options[0]?.label}</span>
        <FiChevronDown aria-hidden />
      </button>
      {open && (compact ? createPortal(list, document.body) : list)}
    </Wrapper>
  );
}

export function SelectUI({ children, value, defaultValue, onChange, name, title, disabled, 'aria-label': label }) {
  const options = Children.toArray(children).filter(isValidElement).map(({ props }) => ({
    label: props.children, value: String(props.value ?? props.children),
  }));
  const initial = defaultValue ?? options[0]?.value;
  const [local, setLocal] = useState(initial);
  const current = String(value ?? local);
  const selected = options.some(o => o.value === current) ? current : options[0]?.value;
  const input = useRef(null);
  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const reset = () => setLocal(initial);
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [initial]);
  return <>
    <ChoiceField compact title={title} label={label} options={options} value={selected}
      disabled={disabled || !options.length}
      onChange={next => {
        setLocal(next);
        onChange?.({ target: { name, value: next } });
      }} />
    {name && <input type="hidden" ref={input} name={name} value={selected ?? ''} disabled={disabled} />}
  </>;
}
