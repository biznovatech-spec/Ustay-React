import { afterEach, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import Daylight from '@/presentation/components/Daylight'

afterEach(() => {
  vi.useRealTimers()
  window.history.replaceState(null, '', '/home')
})

function loadScene(hour) {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 5, 1, hour))
  const video = render(<Daylight />).container.querySelector('video')
  Object.defineProperty(video, 'duration', { value: 20 })
  vi.spyOn(video, 'play').mockResolvedValue()
  fireEvent.loadedMetadata(video)
  return video
}

it('entra desde el atardecer por la noche y se sincroniza con la hora local', () => {
  const video = loadScene(21)
  expect(video.previousElementSibling.src).toContain('cycle-sunset')
  expect(video.currentTime).toBeCloseTo(14.95)
  fireEvent.ended(video)
  expect(video.currentTime).toBeCloseTo(19.95)
  vi.setSystemTime(new Date(2026, 5, 2, 12))
  fireEvent(document, new Event('visibilitychange'))
  expect(video.currentTime).toBeCloseTo(10)
})

it('reproduce el ciclo entero solo en la vista previa', () => {
  window.history.replaceState(null, '', '/home?ciclo=1')
  const video = loadScene(12)
  expect(video.previousElementSibling.src).toContain('cycle-night')
  expect(video.loop).toBe(true)
  expect(video.currentTime).toBe(0)
  expect(video.play).toHaveBeenCalledOnce()
})

it('muestra directamente la escena local si se prefiere reducir el movimiento', () => {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  vi.spyOn(window, 'matchMedia').mockReturnValue({ ...media, matches: true })
  const video = loadScene(18)
  expect(video.play).not.toHaveBeenCalled()
  expect(video.currentTime).toBe(15)
  expect(video.previousElementSibling.src).toContain('cycle-sunset')
})

it('espera al fotograma elegido antes de mostrar el vídeo y conserva la imagen si falla', () => {
  const video = loadScene(12)
  Object.defineProperty(video, 'readyState', { value: 2 })
  Object.defineProperty(video, 'seeking', { value: true, configurable: true })
  fireEvent.loadedData(video)
  expect(video).not.toHaveClass('ready')
  Object.defineProperty(video, 'seeking', { value: false })
  fireEvent.seeked(video)
  expect(video).toHaveClass('ready')
  fireEvent.error(video)
  expect(video).not.toHaveClass('ready')
})
