// The site's own decoration, not part of the library: the spectrum rule and the voxel corner.
const HUES = ['coral', 'amber', 'mint', 'sky', 'violet'];

export function SpectrumBar() {
  return <span className="spectrumBar" aria-hidden="true" />;
}

// A cube of n³ voxels cut along its diagonal, seen from the cut side: what's left is every voxel
// with x + y + z < n, stepping up into the far corner. Seen close up and from near the ground, with
// the page's right edge cutting it off before the top: the stack climbs out of view. Faces are filled with the page colour, so only the edges
// show and the ones behind stay hidden.
const EDGE = 94;
// Turned well off 45°, so the two sides differ: a long slope to the left, a short one to the right.
const YAW = (76 * Math.PI) / 180;
const PITCH = (12 * Math.PI) / 180;

type Point = [x: number, y: number, z: number];

/** Orthographic view of the cut: x runs down to the left, y down to the right, z up. */
const project = ([x, y, z]: Point): [number, number] => [
  (y * Math.cos(YAW) - x * Math.sin(YAW)) * EDGE,
  ((x * Math.cos(YAW) + y * Math.sin(YAW)) * Math.sin(PITCH) - z * Math.cos(PITCH)) * EDGE,
];

// The three faces you can see: top, left, right.
const FACES: Point[][] = [
  [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
  [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]],
  [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]],
];

/** `crop`: how many edges short of the top corner the page edge cuts the drawing off. */
function corner(n: number, crop: number) {
  const right = -crop * EDGE;
  // Only the voxels on the cut have a face in view, and none of them hides another.
  const voxels = Array.from({ length: n }, (_, z) =>
    Array.from({ length: n - z }, (_, x) => {
      const y = n - 1 - z - x;
      const faces = FACES.map((face) => face.map((c) => project([x + c[0], y + c[1], z + c[2]])));
      return {
        key: `${x}-${z}`,
        points: faces.flat(),
        d: faces.map((face) => `M${face.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`).join(''),
        hue: HUES[Math.min(y, HUES.length - 1)],
        // Builds up from the far left along the slope, in the same time whatever the size.
        delay: Math.round(((n - 1 - x + y) * 450) / n),
      };
    }),
  ).flat().filter((v) => Math.min(...v.points.map((p) => p[0])) < right);
  const xs = voxels.flatMap((v) => v.points.map((p) => p[0]));
  const ys = voxels.flatMap((v) => v.points.map((p) => p[1]));
  const [left, top] = [Math.min(...xs) - 2, Math.min(...ys) - 2];
  return { voxels, view: [left, top, right - left, Math.max(...ys) + 2 - top].map((v) => v.toFixed(1)).join(' ') };
}

// Beside the hero text; and smaller under it, where a tall one pushes the page down.
const SIZES = [
  { className: 'voxels voxelsWide', ...corner(7, 1.7) },
  { className: 'voxels voxelsPhone', ...corner(5, 1.4) },
];

export function VoxelCorner() {
  return SIZES.map(({ className, voxels, view }) => (
    <svg key={className} className={className} viewBox={view} aria-hidden="true" focusable="false">
      {voxels.map(({ key, d, hue, delay }) => (
        <path key={key} d={d} style={{ stroke: `var(--ygg-solid-${hue})`, animationDelay: `${delay}ms` }} />
      ))}
    </svg>
  ));
}
