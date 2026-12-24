import { Link } from 'react-router-dom'
import { FiCheck } from 'react-icons/fi'

// hecho: el texto que toma un momento cuando la accion salio bien (ver useHecho)
export function Button({
  to, href, type = 'button', variant = 'primary', size = 'md',
  inverse = false, busy = false, hecho, disabled = false, className = '', children: texto, ...props
}) {
  const classes = ['ui-button', className].filter(Boolean).join(' ')
  const appearance = {
    className: classes,
    'data-variant': variant,
    'data-size': size,
    'data-inverse': inverse || undefined,
    'aria-busy': busy || undefined,
    'data-hecho': hecho ? '' : undefined,
  }
  const children = hecho ? <span className="ui-hecho"><FiCheck aria-hidden />{hecho}</span> : texto

  if ((to || href) && (disabled || busy)) {
    return <span {...props} {...appearance} role="link" aria-disabled="true">{children}</span>
  }
  if (to) return <Link {...props} {...appearance} to={to}>{children}</Link>
  if (href) return <a {...props} {...appearance} href={href}>{children}</a>
  return <button {...props} {...appearance} type={type} disabled={disabled || busy}>{children}</button>
}
