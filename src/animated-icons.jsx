/*
 * Opt-in animated icons: `import { animatedIcons } from 'tostackui/animated-icons'`,
 * then `<Toaster icons={animatedIcons} />`.
 *
 * A separate entry point so the main package stays dependency-free: only apps
 * that import this file need @animateicons/react (an optional peer dependency),
 * and only they pay for its animation code. Icons are Lucide shapes (ISC) animated
 * by AnimateIcons (MIT).
 */
/* eslint-disable react-refresh/only-export-components -- a package entry point
   exporting ready-made elements; hot-reload boundaries don't apply here. */
import { useEffect, useRef } from 'react'
import {
  CircleCheckIcon,
  CircleXIcon,
  InfoIcon,
  LoaderCircleIcon,
  TriangleAlertIcon,
  XIcon,
} from '@animateicons/react/lucide'

const SIZE = 16

/** Plays the icon's animation once, when its toast appears or changes type. */
function PlayOnMount({ icon: Icon }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current?.startAnimation()
  }, [])
  return <Icon ref={ref} size={SIZE} aria-hidden="true" />
}

/** The Lucide loader, turning for as long as the toast is loading. */
function LoadingIcon() {
  return (
    <span data-tostack-spin="" aria-hidden="true">
      <LoaderCircleIcon size={SIZE} isAnimated={false} />
    </span>
  )
}

export const animatedIcons = {
  success: <PlayOnMount icon={CircleCheckIcon} />,
  error: <PlayOnMount icon={CircleXIcon} />,
  warning: <PlayOnMount icon={TriangleAlertIcon} />,
  info: <PlayOnMount icon={InfoIcon} />,
  loading: <LoadingIcon />,
  // Plays on hover, like the rest of the close button's feedback.
  close: <XIcon size={12} aria-hidden="true" />,
}
