// The site's own decoration, not part of the library: the spectrum rule and the rainbow arcs.
const HUES = ['coral', 'amber', 'mint', 'sky', 'violet'];

export function SpectrumBar() {
  return <span className="spectrumBar" aria-hidden="true" />;
}

export function SpectrumArcs() {
  return (
    <svg className="arcs" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
      {HUES.map((hue, i) => {
        const r = 560 - i * 62;
        return (
          <path
            key={hue}
            d={`M ${600 - r} 600 A ${r} ${r} 0 0 1 600 ${600 - r}`}
            pathLength={1}
            style={{ stroke: `var(--ygg-solid-${hue})`, animationDelay: `${i * 90}ms` }}
          />
        );
      })}
    </svg>
  );
}
