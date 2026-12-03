/**
 * Liquid glass variant.
 *
 *   glass={true}                                        default glass
 *   glass={{ blur: 28, opacity: 0.25, tint: '#1e293b' }}  tuned glass
 *
 * blur:       background blur in px                           (default 20)
 * opacity:    0–1, how strongly the tint colours the glass     (default 0.32 light, 0.4 dark)
 * tint:       any CSS colour for the glass                     (default neutral grey)
 * saturation: colour boost of what shows through, 1 = none     (default 1.6)
 * brightness: dims (<1) or lifts (>1) what shows through       (default 0.92)
 * radius:     corner radius in px                              (default 20)
 *
 * Returns the CSS variables to set on the toast; the look itself is in styles/toaster.css.
 */
const OPTIONS = {
  blur: (value) => ['--tnv-glass-blur', `${value}px`],
  opacity: (value) => ['--tnv-glass-opacity', `${value * 100}%`],
  tint: (value) => ['--tnv-glass-tint', value],
  saturation: (value) => ['--tnv-glass-saturation', `${value * 100}%`],
  brightness: (value) => ['--tnv-glass-brightness', `${value * 100}%`],
  radius: (value) => ['--tnv-glass-radius', `${value}px`],
}

export function getGlassStyle(glass) {
  if (!glass || glass === true) return {}
  return Object.fromEntries(
    Object.entries(OPTIONS)
      .filter(([key]) => glass[key] !== undefined)
      .map(([key, toVariable]) => toVariable(glass[key])),
  )
}
