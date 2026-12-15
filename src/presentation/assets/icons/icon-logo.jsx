export const IconLogo = ({ className, full = false, color }) => {
  const src = full ? '/viveaca-com.svg' : '/viveaca.svg';
  const aspectRatio = full ? '928 / 830' : '940 / 586';
  // Render the brushwork directly unless the view requests a tint.
  if (!color) {
    return <img src={src} alt="Viveaca" className={className}
      srcSet={full ? '/viveaca-com-sm.svg 309w, /viveaca-com.svg 928w' : undefined}
      sizes={full ? '112px' : undefined}
      style={{ aspectRatio, objectFit: 'contain' }} />;
  }
  const mask = `url(${src}) center / contain no-repeat`;
  return <span role="img" aria-label="Viveaca" className={className}
    style={{ display: 'inline-block', aspectRatio, backgroundColor: color, mask, WebkitMask: mask }} />;
};
