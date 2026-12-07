// The bifrost: five concentric arcs, one per spectrum hue. It draws itself once as the page opens.
const ARCS = ['coral', 'amber', 'mint', 'sky', 'violet'];

export function Bridge() {
  return (
    <svg className="bridge" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
      {ARCS.map((hue, i) => {
        const r = 560 - i * 62;
        return <path key={hue} className={`arc ${hue}`} d={`M ${600 - r} 600 A ${r} ${r} 0 0 1 600 ${600 - r}`} pathLength={1} style={{ animationDelay: `${i * 90}ms` }} />;
      })}
    </svg>
  );
}
