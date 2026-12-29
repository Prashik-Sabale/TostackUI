# TostackUI

A lightweight, modern toast notification library for React: stacked toasts that
expand on hover, swipe to dismiss, light and dark themes, and no dependencies.

Published on npm as `tostackui`.

## Install

```bash
npm install tostackui
```

Requires `react` and `react-dom` 18 or newer. TypeScript types are included.

## Usage

```jsx
import { Toaster, toast } from 'tostackui'
import 'tostackui/styles.css'

export function App() {
  return (
    <>
      <button onClick={() => toast.success('Event has been created')}>Create</button>
      <Toaster />
    </>
  )
}
```

Mount `<Toaster />` once, near the root of your app. Every `<Toaster />` shows
every toast, so two of them would show each toast twice. `toast()` works from any
file, even outside React components. With the Next.js App Router, `<Toaster />`
can go straight into your root `layout`. Toasts only exist in the browser:
`toast()` calls made while rendering on the server are ignored.

## toast()

```js
toast('Event has been created')
toast('Event has been created', { description: 'Monday, January 3rd at 6:00pm' })
toast.success('Saved')
toast.info('Heads up')
toast.warning('Almost full')
toast.error('Something went wrong')

toast('File deleted', {
  action: { label: 'Undo', onClick: () => restore() },   // event.preventDefault() keeps it open
  cancel: { label: 'Cancel' },
})

const id = toast.loading('Saving…')
toast.success('Saved', { id })                       // updates the same toast

toast.promise(saveFile(), {
  loading: 'Saving…',
  success: (data) => `${data.name} saved`,
  error: (error) => `Could not save: ${error.message}`,
})

const upload = toast.loading('Uploading report.pdf', { progress: 0 })
toast.loading('Uploading report.pdf', { id: upload, progress: 64 })   // moves the bar
toast.success('report.pdf uploaded', { id: upload })                  // no progress: bar goes away

toast.custom((id) => <MyToast onClose={() => toast.dismiss(id)} />)

toast.dismiss(id)   // one toast
toast.dismiss()     // all toasts
```

With `toast.promise`, if the user closes the loading toast before the promise
settles, the success or error toast is not shown.

Every call returns the toast id. Options for each toast:

| Option        | Default | Description                                       |
| ------------- | ------- | ------------------------------------------------- |
| `id`          | auto    | Reuse an id to update an existing toast           |
| `description` | —       | Second line of text (string or JSX)               |
| `duration`    | `4000`  | ms before closing; `Infinity` keeps it open       |
| `icon`        | by type | Custom icon; `null` hides it                      |
| `action`      | —       | `{ label, onClick }` or your own JSX              |
| `cancel`      | —       | `{ label, onClick }` or your own JSX              |
| `closeButton` | `false` | Show the close button                             |
| `timestamp`   | `false` | Show the toast's age: "just now", "1m ago", …      |
| `richColors`  | `false` | Tint the toast with its type's colours            |
| `glass`       | `false` | Liquid glass look; see [Liquid glass](#liquid-glass) |
| `dismissible` | `true`  | Allow closing by swipe                            |
| `position`    | Toaster | Show this toast at another position               |
| `sound`       | Toaster | Sound for this toast; `false` silences it         |
| `progress`    | —       | 0–100: progress bar along the bottom. Only lasts for the call that sets it |
| `className`   | —       | Extra classes on the toast                        |
| `style`       | —       | Inline styles on the toast                        |
| `onDismiss`   | —       | Called when closed by the user or `toast.dismiss` |
| `onAutoClose` | —       | Called when the timer closes it                   |

## &lt;Toaster /&gt;

| Prop            | Default          | Description                                                     |
| --------------- | ---------------- | --------------------------------------------------------------- |
| `position`      | `'bottom-right'` | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right` |
| `theme`         | `'light'`        | `'light'`, `'dark'` or `'system'`                               |
| `richColors`    | `false`          | Coloured success / info / warning / error toasts                |
| `glass`         | `false`          | Liquid glass toasts: `true` or `{ blur, opacity, saturation }`  |
| `expand`        | `false`          | Always show toasts expanded instead of stacked                  |
| `closeButton`   | `false`          | Close button on every toast                                     |
| `timestamp`     | `false`          | Show each toast's age: "just now", "1m ago", …; see [Timestamp](#timestamp) |
| `visibleToasts` | `3`              | How many toasts are visible at once                             |
| `duration`      | `4000`           | Default duration in ms                                          |
| `gap`           | `14`             | Space between expanded toasts (px)                              |
| `offset`        | `32`             | Distance from the screen edge (number = px, or any CSS length)  |
| `mobileOffset`  | `16`             | Distance from the edge on screens up to 600px wide              |
| `hotkey`        | `['altKey', 'KeyT']` | Keys that focus and expand the toasts                       |
| `icons`         | —                | Replace icons per type or the close button: `{ success: <Check />, close: <X /> }`; see [Animated icons](#animated-icons) |
| `sound`         | `false`          | Play a sound when a toast appears; see [Sound](#sound)          |
| `toastOptions`  | `{}`             | Defaults for every toast: `className`, `style`, `duration`, `closeButton`, `timestamp`, `glass`, `sound`, `classNames` |

`toastOptions.classNames` accepts `toast`, `title`, `description`, `icon`,
`actionButton`, `cancelButton`, `closeButton`, `timestamp` and `progress`.

## Liquid glass

An opt-in smoked-glass look: rounded cards with white text, a grey tint over a
blurred, slightly dimmed view of the page behind, and a bright gradient rim.
With `richColors`, success / info / warning / error toasts stay neutral and are
lit from the bottom edge in their colour.

```jsx
<Toaster glass />                                                         // default glass
<Toaster glass={{ blur: 28, opacity: 0.25, tint: '#1e293b', radius: 24 }} /> // tuned
<Toaster glass richColors />                                              // coloured glow

toast('Saved', { glass: true })                                           // one toast only
toast('Plain', { glass: false })                                          // opt one toast out
toast.custom(<MyToast />, { glass: true })                                // custom JSX on glass
```

| Option       | Default        | Description                                          |
| ------------ | -------------- | ---------------------------------------------------- |
| `blur`       | `20`           | Background blur in px                                |
| `opacity`    | `0.32` / `0.4` | 0–1: how strongly the tint colours the glass (light / dark theme) |
| `tint`       | neutral grey   | Any CSS colour for the glass                         |
| `saturation` | `1.6`          | Colour boost of what shows through (`1` = none)      |
| `brightness` | `0.92`         | Dims (< 1) or lifts (> 1) what shows through         |
| `radius`     | `20`           | Corner radius in px                                  |

For full control, override the CSS variables: `--tnv-glass-blur`,
`--tnv-glass-opacity`, `--tnv-glass-tint`, `--tnv-glass-saturation`,
`--tnv-glass-brightness`, `--tnv-glass-radius`, `--tnv-glass-rim` (edge colour),
`--tnv-glass-highlight` (inner top edge), `--tnv-glass-shadow` and
`--tnv-glass-glow` (light from the bottom).

Custom toasts are glass only when the toast itself sets `glass`; the
`<Toaster glass />` setting leaves them as you styled them. On glass, keep your
JSX's background transparent so the glass shows through.

Glass is made for imagery, colourful or dark backgrounds. On a plain white page
the white text has little contrast; raise `opacity` or pick a darker `tint`
there. Browsers without `backdrop-filter` show a plain translucent toast instead.

## Animated icons

Opt-in Lucide icons that play a short animation when a toast appears (the
close icon animates on hover), from [AnimateIcons](https://animateicons.in).
They live in a separate entry point, so the main package stays
dependency-free and only apps that use them pay for the animation code
(about 30 kB gzipped).

```bash
npm install @animateicons/react
```

```jsx
import { Toaster } from 'tostackui'
import { animatedIcons } from 'tostackui/animated-icons'

<Toaster icons={animatedIcons} />
```

Mix them with your own: `icons={{ ...animatedIcons, success: <MyCheck /> }}`.
With reduced motion the icons stay still.

## Sound

Off by default. Each toast plays its sound once, when it appears. A loading
toast plays it when it settles (for example loading → success), not while the
spinner shows.

```jsx
<Toaster sound />                                  // built-in tone
<Toaster sound="/sounds/ping.mp3" />               // your own file (any URL)
<Toaster sound={{ src: '/ping.mp3', volume: 0.4 }} />
<Toaster sound={{ volume: 0.3 }} />                // built-in tone, quieter

toast.error('Payment failed', { sound: '/alert.mp3' })  // one toast only
toast('Quiet update', { sound: false })                 // silence one toast
```

`volume` is 0–1 (default `0.5`). The built-in tone is downloaded only when sound
is first used. Browsers block audio until the user has clicked or typed on the
page, so a toast that appears before that stays silent.

## Timestamp

```jsx
<Toaster timestamp />                       // every toast
toast('New message', { timestamp: true })   // one toast; `false` hides it
```

Shows "just now" for the first minute, then "1m ago", "1h ago", "1d ago", and
keeps itself up to date. It starts over when a toast changes type (loading →
success), but not on progress updates. `toast.custom()` toasts don't get one.

## Behaviour

- Toasts stack; hover (or press Alt+T) to expand them.
- Timers pause while you hover over or touch the toasts, and while the tab is hidden.
- Swipe a toast toward the screen edge it sits on to dismiss it.
- Animations are turned off for users who prefer reduced motion.

## Styling

Every colour is a CSS variable on the toaster, so you can restyle it without
touching the classes:

```css
[data-tostack] {
  --tnv-bg: #fff;
  --tnv-fg: #111;
  --tnv-border: #eee;
}
```

The stylesheet uses cascade layers and `tn:`-prefixed utilities, so your own CSS
always wins and it never clashes with your app's Tailwind.

## Development

```bash
npm run dev               # playground with hot reload (playground/)
npm run build             # build the package into dist/
npm run build:playground  # build the playground into playground-dist/
npm run lint
```
