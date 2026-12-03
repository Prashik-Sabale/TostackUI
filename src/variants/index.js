import { createElement } from 'react'
import { ErrorIcon, InfoIcon, Spinner, SuccessIcon, WarningIcon } from '../components/icons.jsx'

/**
 * Per-type variants: the default icon of each toast type.
 * Per-type colours (richColors) are tokens in styles/theme.css.
 */
const TYPE_ICONS = {
  success: SuccessIcon,
  error: ErrorIcon,
  warning: WarningIcon,
  info: InfoIcon,
  loading: Spinner,
}

/** The default icon element for a toast type, or null (the default type has no icon). */
export function getTypeIcon(type) {
  const Icon = TYPE_ICONS[type]
  return Icon ? createElement(Icon) : null
}
