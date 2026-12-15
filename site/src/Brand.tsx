// The site's own decoration, not part of the library: the spectrum rule and the voxel corner.
const HUES = ['coral', 'amber', 'mint', 'sky', 'violet'];

export function SpectrumBar() {
  return <span className="spectrumBar" aria-hidden="true" />;
}

// A cube of N³ voxels cut along its diagonal, seen from the cut side: what's left is every voxel
// with x + y + z < N, stepping up into the far corner. That corner sits just inside the right edge of
// the page, so the stack climbs into it. Faces are filled with the page colour, so only the edges
// show and the ones behind stay hidden.
const N = 10;
const EDGE = 42;
const YAW = Math.PI / 4;
const PITCH = (36 * Math.PI) / 180;
/** How far past the corner the drawing goes before the page edge cuts it off. */
const CROP = 2.5 * EDGE;

type Point = [x: number, y: number, z: number];

/** Orthographic view from above the cut: x runs down to the left, y down to the right, z up. */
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

// Only the voxels on the cut have a face in view, and none of them hides another.
const VOXELS = Array.from({ length: N }, (_, z) =>
  Array.from({ length: N - z }, (_, x) => {
    const y = N - 1 - z - x;
    const faces = FACES.map((face) => face.map((c) => project([x + c[0], y + c[1], z + c[2]])));
    return {
      key: `${x}-${z}`,
      points: faces.flat(),
      d: faces.map((face) => `M${face.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`).join(''),
      hue: HUES[Math.min(y, HUES.length - 1)],
      // Builds up from the far left along the slope.
      delay: (N - 1 - x + y) * 45,
    };
  }),
).flat().filter((v) => Math.min(...v.points.map((p) => p[0])) < CROP);

const xs = VOXELS.flatMap((v) => v.points.map((p) => p[0]));
const ys = VOXELS.flatMap((v) => v.points.map((p) => p[1]));
const [left, top] = [Math.min(...xs) - 2, Math.min(...ys) - 2];
const VIEW = [left, top, CROP - left, Math.max(...ys) + 2 - top].map((n) => n.toFixed(1)).join(' ');

export function VoxelCorner() {
  return (
    <svg className="voxels" viewBox={VIEW} aria-hidden="true" focusable="false">
      {VOXELS.map(({ key, d, hue, delay }) => (
        <path key={key} d={d} style={{ stroke: `var(--ygg-solid-${hue})`, animationDelay: `${delay}ms` }} />
      ))}
    </svg>
  );
}
