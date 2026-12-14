import { useEffect, useRef, useState } from 'react'
import cycleUrl from '../assets/day-cycle.mp4'
import night from '../assets/cycle-night.webp'
import dawn from '../assets/cycle-dawn.webp'
import sunrise from '../assets/cycle-sunrise.webp'
import day from '../assets/cycle-day.webp'
import sunset from '../assets/cycle-sunset.webp'

// El vídeo de 20 s dedica más fotogramas a las horas de transición.
// Cada par indica la hora local y el segundo correspondiente del vídeo.
const timeline = [
  [0, 0], [4.5, 0], [5.75, 4], [6.5, 6], [8.5, 9],
  [12, 10], [15.5, 11], [18, 15], [18.75, 17], [20, 19.95], [24, 19.95],
]

function localFrame() {
  const now = new Date()
  const hour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600
  const end = timeline.findIndex(([time]) => time > hour)
  const [from, first] = timeline[end - 1]
  const [to, last] = timeline[end]
  return first + (last - first) * (hour - from) / (to - from)
}

function introStart(target, preview) {
  return preview ? 0 : Math.max(0, target - 5)
}

// Fotogramas del propio vídeo para conservar la luz mientras se carga.
function initialPoster(preview) {
  const time = localFrame()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const start = reduced ? time : introStart(time || 19.95, preview)
  if (start < 2 || start >= 18) return night
  if (start < 5.6 || start >= 15.4) return dawn
  if (start < 7.3) return sunrise
  if (start < 13.5) return day
  return sunset
}

function reveal(event) {
  const video = event.currentTarget
  if (!video.seeking && video.readyState >= 2) video.classList.add('ready')
}

export default function Daylight() {
  const ref = useRef(null)
  const preview = new URLSearchParams(window.location.search).get('ciclo') === '1'
  const [poster] = useState(() => initialPoster(preview))

  useEffect(() => {
    const video = ref.current
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let disposed = false
    let timer
    let frame
    let target

    function updateFrame() {
      const time = localFrame()
      // Los extremos del ciclo representan la misma noche.
      const desired = time === 0 && video.currentTime > 19.8 ? 19.95 : time
      if (Math.abs(video.currentTime - desired) > .12) video.currentTime = desired
    }

    function pauseAndTrack() {
      cancelAnimationFrame(frame)
      video.pause()
      clearInterval(timer)
      if (!motion.matches) {
        timer = setInterval(() => {
          if (!document.hidden) updateFrame()
        }, 15000)
      }
    }

    function sync() {
      if (disposed || !video.duration) return
      pauseAndTrack()
      updateFrame()
    }

    function start() {
      clearInterval(timer)
      cancelAnimationFrame(frame)
      if (motion.matches) return sync()
      video.classList.remove('ready')
      video.loop = preview
      target = localFrame()
      // Antes del alba, la entrada llega a la noche desde el ocaso anterior.
      if (target === 0) target = 19.95
      video.currentTime = introStart(target, preview)
      video.play().then(() => {
        if (!preview && !disposed) checkIntro()
      }).catch(sync)
    }

    function checkIntro() {
      if (video.paused || disposed) return
      if (video.currentTime >= target - .025) return pauseAndTrack()
      frame = requestAnimationFrame(checkIntro)
    }

    function resume() {
      if (!document.hidden && !preview) sync()
    }

    video.addEventListener('loadedmetadata', start)
    video.addEventListener('ended', pauseAndTrack)
    document.addEventListener('visibilitychange', resume)
    motion.addEventListener('change', start)
    video.src = cycleUrl

    return () => {
      disposed = true
      clearInterval(timer)
      video.removeEventListener('loadedmetadata', start)
      cancelAnimationFrame(frame)
      video.removeEventListener('ended', pauseAndTrack)
      document.removeEventListener('visibilitychange', resume)
      motion.removeEventListener('change', start)
      if (!video.paused) video.pause()
      video.removeAttribute('src')
    }
  }, [preview])

  return (
    <>
      <img className="scene-poster" src={poster} alt="" fetchPriority="high" />
      <video
        className="scene-video"
        ref={ref}
        muted
        playsInline
        aria-hidden="true"
        onLoadedData={reveal}
        onSeeked={reveal}
        onError={event => event.currentTarget.classList.remove('ready')}
      />
    </>
  )
}
