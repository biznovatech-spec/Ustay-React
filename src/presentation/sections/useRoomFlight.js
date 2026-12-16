import { useLayoutEffect, useRef, useState } from 'react';

const desktop = () => window.matchMedia?.('(min-width: 1024px) and (pointer: fine)').matches;
const motion = () => desktop() && window.matchMedia('(prefers-reduced-motion: no-preference)').matches && Element.prototype.animate;

function box(node, radius) {
  const { left, top, width, height } = node.getBoundingClientRect();
  return { left, top, width, height, radius };
}

function frame({ left, top, width, height, radius }) {
  return {
    transform: `translate3d(${left}px,${top}px,0)`,
    width: width + 'px', height: height + 'px', borderRadius: radius,
  };
}

// Arco parabólico con velocidad continua y aterrizaje horizontal preciso.
function arc(start, end) {
  return Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    const mix = key => start[key] + (end[key] - start[key]) * t;
    return frame({
      left: mix('left'), top: mix('top') - 4 * t * (1 - t) * Math.min(115, innerHeight * .12),
      width: mix('width'), height: mix('height'),
      radius: (parseFloat(start.radius) * (1 - t) + parseFloat(end.radius) * t) + 'px',
    });
  });
}

function fly(trip, reverse) {
  const card = trip.photo.parentElement;
  if (!motion() || !trip.src || !card?.isConnected) return;
  const end = reverse && box(card, trip.start.radius);
  if (reverse && (!end.width || end.top >= innerHeight || end.top + end.height <= 0)) return;

  const layer = document.createElement('div');
  layer.dataset.roomFlight = '';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;z-index:39;overflow:hidden;contain:strict;background:var(--page-bg)';
  const photo = new Image();
  photo.src = trip.src;
  photo.alt = '';
  photo.style.cssText = 'position:absolute;top:0;left:0;max-width:none;object-fit:cover';
  layer.append(photo);
  document.body.append(layer);
  const cover = document.querySelector('.room-gallery .room-cover');
  const section = cover?.closest('section');
  let animation;
  const root = document.documentElement;
  const oldOverflow = root.style.overflow;
  const oldGutter = root.style.scrollbarGutter;
  if (innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable';
  root.style.overflow = 'hidden';

  function finish() {
    if (!layer.isConnected) return;
    animation?.cancel();
    if (reverse) trip.photo.style.removeProperty('visibility');
    layer.remove();
    root.style.overflow = oldOverflow;
    root.style.scrollbarGutter = oldGutter;
    document.dispatchEvent(new Event('room-flight-end'));
    window.removeEventListener('resize', finish);
  }
  window.addEventListener('resize', finish);
  const move = (frames, duration, done, easing = 'cubic-bezier(.32,0,.14,1)') => {
    animation?.cancel();
    animation = photo.animate(frames, { duration, easing, fill: 'both' });
    animation.onfinish = done;
  };
  const reveal = () => {
    layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 155, fill: 'forwards' }).onfinish = finish;
  };

  if (reverse) {
    trip.photo.style.visibility = 'hidden';
    const start = trip.cover || trip.start;
    move(arc(start, end), 850, () => {
      // La tarjeta ya debe estar visible detrás antes de fundir la copia.
      trip.photo.style.removeProperty('visibility');
      reveal();
    });
    const backgroundColor = getComputedStyle(layer).backgroundColor;
    layer.animate([{ backgroundColor }, { backgroundColor, offset: .35 }, { backgroundColor: 'transparent' }],
      { duration: 850, fill: 'forwards' });
  } else {
    if (!cover) return finish();
    trip.cover = box(cover, getComputedStyle(cover).borderRadius);
    const duration = 1200;
    const easing = 'cubic-bezier(.42,0,.32,1)';
    // Mantener el fondo hasta que ambas fotos coincidan.
    const land = () => {
      if (section) section.dataset.roomLanded = '';
      reveal();
    };
    move(arc(trip.start, trip.cover), duration, () => {
      const target = document.querySelector('.room-gallery .room-cover');
      if (!target) return reveal();
      const finalBox = box(target, getComputedStyle(target).borderRadius);
      const previous = trip.cover;
      trip.cover = finalBox;
      // La ficha cargada puede tener menos fotos que el skeleton.
      if (['left', 'top', 'width', 'height'].some(k => Math.abs(previous[k] - finalBox[k]) > 1)) {
        move([frame(previous), frame(finalBox)], 180, land);
      } else land();
    }, easing);
  }
  return () => {
    section?.removeAttribute('data-room-landed');
    if (!reverse && layer.isConnected) trip.cover = box(photo, getComputedStyle(photo).borderRadius);
    finish();
  };
}

export function useRoomFlight(location) {
  const catalog = useRef(null);
  const [trip, setTrip] = useState(null);
  const index = /^\/room\/?$/.test(location.pathname);
  const catalogKey = index ? location.key : null;
  const { pathname } = location;
  const returning = trip?.path === location.pathname;

  useLayoutEffect(() => {
    if (!desktop() || !('scrollRestoration' in history)) return;
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = previous; };
  }, []);

  function remember(event) {
    if (!desktop() || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        event.target.closest('button')) return;
    const link = event.target.closest('.explore-card > a, [data-room-row]');
    const photo = link?.querySelector('img');
    if (!photo) return;
    setTrip({
      key: location.key, path: link.pathname || link.dataset.roomRow, y: window.scrollY,
      photo, src: photo.naturalWidth ? photo.currentSrc : null,
      start: box(photo.parentElement, getComputedStyle(link.closest('article')).borderRadius),
    });
  }

  useLayoutEffect(() => {
    const restore = index && trip?.key === catalogKey;
    if (restore && catalog.current?.contains(trip.photo) && !catalog.current.hidden && !trip.entered) return;
    if (index) catalog.current.hidden = false;
    window.scrollTo({ top: restore ? trip.y : 0, behavior: 'instant' });
    if (!trip) return;
    if (returning) {
      trip.entered = true;
      return fly(trip, false);
    }
    if (restore) {
      trip.photo.closest('a')?.focus({ preventScroll: true });
      return fly(trip, true);
    }
    setTrip(null);
  }, [catalogKey, pathname, index, returning, trip]);

  return { catalog, keepList: index || returning, remember, returning };
}
