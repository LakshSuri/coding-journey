// A tube around a (p,q) torus knot. The same mesh drives both renderers.
type Vec3 = [number, number, number];
export type Mesh = {
  vertices: Float32Array;
  indices: Uint16Array;
  rings: number;
  sides: number;
};
const tau = 2 * Math.PI;

function unit([x, y, z]: Vec3): Vec3 {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}
function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function knotMesh(p: number, q: number, rings = 256, sides = 56): Mesh {
  const vertices = new Float32Array((rings + 1) * (sides + 1) * 8);
  const indices: number[] = [];
  let offset = 0;
  for (let i = 0; i <= rings; i++) {
    const t = (tau * i) / rings;
    const cp = Math.cos(p * t),
      sp = Math.sin(p * t);
    const cq = Math.cos(q * t),
      sq = Math.sin(q * t);
    const orbit = 1.04 + 0.65 * cq;
    const center: Vec3 = [orbit * cp, 0.72 * sq, orbit * sp];
    const tangent = unit([
      -0.65 * q * sq * cp - p * orbit * sp,
      0.72 * q * cq,
      -0.65 * q * sq * sp + p * orbit * cp,
    ]);
    const binormal = unit(cross(tangent, [cq * cp, sq, cq * sp]));
    const normal = cross(binormal, tangent);
    for (let j = 0; j <= sides; j++) {
      const a = (tau * j) / sides;
      const radial = normal.map(
        (n, k) => n * Math.cos(a) + binormal[k] * Math.sin(a),
      );
      const radius = p === 2 && q === 3 ? 0.3 : 0.23;
      vertices.set(
        [
          ...center.map((c, k) => c + radius * radial[k]),
          ...radial,
          i / rings,
          j / sides,
        ],
        offset,
      );
      offset += 8;
      if (i < rings && j < sides) {
        const a0 = i * (sides + 1) + j,
          b0 = a0 + sides + 1;
        indices.push(a0, b0, b0 + 1, a0, b0 + 1, a0 + 1);
      }
    }
  }
  return { vertices, indices: new Uint16Array(indices), rings, sides };
}

export type Painter = {
  setShape(p: number, q: number): void;
  draw(yaw: number, pitch: number): void;
  dispose(): void;
};
