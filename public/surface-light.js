// Aplicar la paleta antes del primer pintado, incluso en enlaces directos.
(() => {
  const day = ['ffffff', 'ffffff', 'f6f5f3', 'efeeeb']
  const golden = ['f6f5f2', 'fcfbf9', 'f0ede8', 'e9e6e1']
  const night = ['e4e8ef', 'f0f2f6', 'e9edf3', 'd7dde7']
  const stops = [
    [0, night], [5, night], [6.5, golden], [8, day],
    [16, day], [18, golden], [20, night], [24, night],
  ]
  const root = document.documentElement
  const names = ['--page-bg', '--surface-bg', '--panel-bg', '--band-bg']

  function update() {
    const now = new Date()
    const hour = now.getHours() + now.getMinutes() / 60
    const next = stops.findIndex(([time]) => time > hour)
    const [start, from] = stops[next - 1]
    const [end, to] = stops[next]
    const progress = (hour - start) / (end - start)
    names.forEach((name, index) => {
      const channels = [0, 2, 4].map(offset => {
        const a = parseInt(from[index].slice(offset, offset + 2), 16)
        const b = parseInt(to[index].slice(offset, offset + 2), 16)
        return Math.round(a + (b - a) * progress)
      })
      root.style.setProperty(name, 'rgb(' + channels.join(',') + ')')
    })
    root.style.backgroundColor = 'var(--page-bg)'
  }

  update()
  window.setInterval(update, 60000)
  document.addEventListener('visibilitychange', update)
  window.addEventListener('pageshow', update)
})()
