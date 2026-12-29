import { useEffect, useRef, useState } from 'react'
import cycleUrl from '../assets/day-cycle.mp4'
import night from '../assets/cycle-night.webp'
import dawn from '../assets/cycle-dawn.webp'
import sunrise from '../assets/cycle-sunrise.webp'
import day from '../assets/cycle-day.webp'
import sunset from '../assets/cycle-sunset.webp'
import nightM from '../assets/cycle-night-m.webp'
import dawnM from '../assets/cycle-dawn-m.webp'
import sunriseM from '../assets/cycle-sunrise-m.webp'
import dayM from '../assets/cycle-day-m.webp'
import sunsetM from '../assets/cycle-sunset-m.webp'

// en el celular basta la mitad de ancho. vite.adelanto.js pide la misma imagen antes de que esto cargue
const escenas = { night, dawn, sunrise, day, sunset }
const pequenas = { [night]: nightM, [dawn]: dawnM, [sunrise]: sunriseM, [day]: dayM, [sunset]: sunsetM }

import { escena, localFrame } from './daylightTime'

function introStart(target, preview, introSeconds) {
  return preview ? 0 : Math.max(0, target - introSeconds)
}

// Fotogramas del propio vídeo para conservar la luz mientras se carga.
function initialPoster(preview, introSeconds, posters) {
  const time = localFrame()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const start = reduced ? time : introStart(time || 19.95, preview, introSeconds)
  if (posters) {
    if (start < 3 || start >= 17) return posters.night
    return start < 6.5 || start >= 13 ? posters.golden : posters.day
  }
  return escenas[escena(start)]
}

function reveal(event) {
  const video = event.currentTarget
  if (!video.seeking && video.readyState >= 2) video.classList.add('ready')
}

export default function Daylight({ introSeconds = 5, src = cycleUrl, posters }) {
  const ref = useRef(null)
  const preview = new URLSearchParams(window.location.search).get('ciclo') === '1'
  const [poster] = useState(() => initialPoster(preview, introSeconds, posters))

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
      video.currentTime = introStart(target, preview, introSeconds)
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
    video.addEventListener('ended', sync)
    document.addEventListener('visibilitychange', resume)
    motion.addEventListener('change', start)
    // el video pesa 7 MB: espera a que la pagina este lista, y con señal lenta o ahorro de datos queda la imagen
    const red = navigator.connection
    const ligera = red?.saveData || /2g|3g/.test(red?.effectiveType) || red?.downlink < 3
    const pedir = () => { if (!disposed && !ligera) video.src = src }
    if (document.readyState === 'complete') pedir()
    else window.addEventListener('load', pedir, { once: true })

    return () => {
      disposed = true
      window.removeEventListener('load', pedir)
      clearInterval(timer)
      video.removeEventListener('loadedmetadata', start)
      cancelAnimationFrame(frame)
      video.removeEventListener('ended', sync)
      document.removeEventListener('visibilitychange', resume)
      motion.removeEventListener('change', start)
      if (!video.paused) video.pause()
      video.removeAttribute('src')
    }
  }, [preview, introSeconds, src])

  return (
    <>
      <img className="scene-poster" srcSet={pequenas[poster] && `${pequenas[poster]} 860w, ${poster} 1312w`}
        sizes={pequenas[poster] && '(max-width: 700px) 60vw, 100vw'} src={poster} alt="" fetchPriority="high" />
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
