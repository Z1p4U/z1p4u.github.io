import {
  BufferGeometry,
  CubicBezierCurve3,
  CurvePath,
  Float32BufferAttribute,
  Vector3,
} from "three";

export type GlassShape = "infinity" | "z";
const turn = Math.PI * 2;

// The four bends turn into depth. The front diagonal crosses the return
// stroke without touching it, so the Z holds together from the sides too.
function zFrame() {
  const path = new CurvePath<Vector3>();
  const point = (x: number, y: number, z: number) => new Vector3(x, y, z);
  const start = point(-1.24, 0.76, -0.08);
  let last = start;
  function to(a: Vector3, b: Vector3, end: Vector3) {
    path.add(new CubicBezierCurve3(last, a, b, end));
    last = end;
  }

  to(
    point(-0.55, 0.9, 0.04),
    point(0.54, 1.17, -0.16),
    point(1.19, 1.29, -0.1),
  );
  to(point(1.8, 1.4, -0.04), point(1.62, 1.24, 0.59), point(1.17, 1, 0.77));
  to(
    point(0.38, 0.55, 1.12),
    point(-0.39, -0.51, 1.06),
    point(-1.17, -1, 0.76),
  );
  to(
    point(-1.6, -1.27, 0.58),
    point(-1.71, -1.44, 0.07),
    point(-1.23, -1.32, 0),
  );
  to(
    point(-0.48, -1.17, -0.13),
    point(0.56, -0.86, 0.12),
    point(1.25, -0.7, 0),
  );
  to(
    point(1.86, -0.56, -0.11),
    point(1.83, -0.32, -0.66),
    point(1.12, -0.22, -0.73),
  );
  to(
    point(0.44, -0.13, -0.8),
    point(-0.54, 0.2, -0.89),
    point(-1.22, 0.28, -0.78),
  );
  to(point(-1.82, 0.35, -0.68), point(-1.84, 0.64, -0.19), start);

  const up = point(0, 1, 0);
  return (t: number) => {
    const center = path.getPoint(t);
    const tangent = path.getTangent(t);
    const wide = up.clone().projectOnPlane(tangent).normalize();
    wide.applyAxisAngle(tangent, 0.32 * Math.sin(t * Math.PI * 6 - 1.1) + 0.29);
    const deep = tangent.cross(wide);
    return {
      center,
      wide: wide.multiplyScalar(0.302),
      deep: deep.multiplyScalar(0.17),
    };
  };
}

// A level figure eight. Keep the crossing slim and separate its two strokes
// in depth, then flare the band around the outer turns.
export function infinityPoint(a: number) {
  const s = Math.sin(a);
  const c = Math.cos(a);
  return new Vector3(
    (1.8 * s) / (1 + 0.1 * c * c),
    0.52 * Math.sin(2 * a) * (1.05 - 0.1 * c * c) + 0.085 * s ** 6,
    c * (0.24 + 0.56 * s * s),
  );
}

const front = new Vector3(0, 0, 1);

function infinityFrame(t: number) {
  const a = turn * t;
  const center = infinityPoint(a);
  const tangent = infinityPoint(a + 0.0002)
    .sub(infinityPoint(a - 0.0002))
    .normalize();
  const roll = 0.68 * Math.sin(3 * a - 0.35) + 0.23 * Math.sin(5 * a);
  const wide = front
    .clone()
    .cross(tangent)
    .normalize()
    .applyAxisAngle(tangent, roll);
  const deep = tangent.cross(wide);
  const flare = Math.sin(a) ** 4;
  wide.multiplyScalar(0.07 + 0.073 * flare);
  deep.multiplyScalar(0.029 + 0.019 * flare);
  return { center, wide, deep };
}

export function ribbonGeometry(shape: GlassShape) {
  const infinity = shape === "infinity";
  const frame = infinity ? infinityFrame : zFrame();
  const rings = infinity ? 440 : 320;
  const sides = infinity ? 32 : 40;
  const positions: number[] = [];
  const uvs: number[] = [];
  const along: number[] = [];
  const indices: number[] = [];

  // A rounded rectangular cross section with gently crowned faces.
  const profile = (x: number) =>
    Math.sign(x) * Math.pow(Math.abs(x), infinity ? 0.56 : 0.41);
  const section = Array.from({ length: sides }, (_, j) => {
    const a = ((j + 0.5) * turn) / sides;
    return { x: profile(Math.cos(a)), y: profile(Math.sin(a)) };
  });
  const vertex = new Vector3();
  for (let i = 0; i < rings; i++) {
    const t = i / rings;
    const { center, wide, deep } = frame(t);
    const next = (i + 1) % rings;
    const cos = Math.cos(t * turn),
      sin = Math.sin(t * turn);
    for (let j = 0; j < sides; j++) {
      const { x, y } = section[j];
      vertex.copy(center).addScaledVector(wide, x).addScaledVector(deep, y);
      positions.push(vertex.x, vertex.y, vertex.z);
      uvs.push(x, y);
      // Circular coordinates keep the streaks continuous at the seam.
      if (infinity) along.push(cos, sin);
      const k = (j + 1) % sides;
      const p = i * sides + j,
        q = i * sides + k;
      const r = next * sides + j,
        s = next * sides + k;
      indices.push(p, q, r, q, s, r);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  if (infinity) {
    geometry.setAttribute("pathCoord", new Float32BufferAttribute(along, 2));
  }
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
