// El vídeo de 20 s dedica más fotogramas a las horas de transición.
// Cada par indica la hora local y el segundo correspondiente del vídeo.
const timeline = [
  [0, 0], [4.5, 0], [5.75, 4], [6.5, 6], [8.5, 9],
  [12, 10], [15.5, 11], [18, 15], [18.75, 17], [20, 19.95], [24, 19.95],
]

// la escena que mejor se parece a ese segundo del vídeo
export function escena(segundo) {
  if (segundo < 2 || segundo >= 18) return 'night'
  if (segundo < 5.6 || segundo >= 15.4) return 'dawn'
  if (segundo < 7.3) return 'sunrise'
  return segundo < 13.5 ? 'day' : 'sunset'
}

export function localFrame(now = new Date()) {
  const hour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600
  const end = timeline.findIndex(([time]) => time > hour)
  const [from, first] = timeline[end - 1]
  const [to, last] = timeline[end]
  return first + (last - first) * (hour - from) / (to - from)
}
