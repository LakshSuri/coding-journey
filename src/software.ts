import { knotMesh, type Mesh, type Painter } from "./mesh";

// Interpolate the lighting and the spiral grooves across each triangle, so the
// software path retains the brushed surface when WebGL is unavailable.
const stride = 7;
const grooves = Float32Array.from({ length: 1024 }, (_, i) => {
  const f = 0.5 + 0.5 * Math.cos((i * Math.PI) / 512);
  const t = Math.max(0, Math.min(1, (f - 0.1) / 0.78));
  return 0.64 + 0.36 * t * t * (3 - 2 * t);
});

export function canvasPainter(canvas: HTMLCanvasElement): Painter | null {
  const ctx = canvas.getContext("2d");
  const buffer = document.createElement("canvas");
  const raster = buffer.getContext("2d");
  if (!ctx || !raster) return null;
  let mesh: Mesh, projected: Float32Array;
  let pixels: ImageData, depth: Float32Array;
  function triangle(ia: number, ib: number, ic: number) {
    const v = projected,
      w = buffer.width,
      h = buffer.height;
    const a = ia * stride,
      b = ib * stride,
      c = ic * stride;
    const ax = v[a],
      ay = v[a + 1],
      bx = v[b],
      by = v[b + 1],
      cx = v[c],
      cy = v[c + 1];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 0.005) return;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5));
    const x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5));
    const y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    const du = (cy - ay) / area,
      dv = (ay - by) / area;
    for (let y = y0; y <= y1; y++) {
      let u = ((x0 + 0.5 - ax) * (cy - ay) - (y + 0.5 - ay) * (cx - ax)) / area;
      let t = ((bx - ax) * (y + 0.5 - ay) - (by - ay) * (x0 + 0.5 - ax)) / area;
      for (let x = x0; x <= x1; x++, u += du, t += dv) {
        const v0 = 1 - u - t;
        if (u < 0 || t < 0 || v0 < 0) continue;
        const index = y * w + x,
          z = v0 * v[a + 2] + u * v[b + 2] + t * v[c + 2];
        if (z < depth[index]) continue;
        depth[index] = z;
        const phase = v0 * v[a + 6] + u * v[b + 6] + t * v[c + 6];
        const wire = grooves[Math.floor(phase * 1024) & 1023];
        const pixel = index * 4;
        for (let k = 0; k < 3; k++)
          pixels.data[pixel + k] =
            (v0 * v[a + 3 + k] + u * v[b + 3 + k] + t * v[c + 3 + k]) * wire;
        pixels.data[pixel + 3] = 255;
      }
    }
  }
  return {
    setShape(p, q) {
      mesh = knotMesh(p, q, 158, 42);
      projected = new Float32Array((mesh.vertices.length / 8) * stride);
    },
    draw(yaw, pitch) {
      // Cap work on high-density displays; the browser downsamples to CSS pixels.
      const ratio = Math.min(1, 960 / canvas.width, 720 / canvas.height);
      const w = Math.max(1, Math.round(canvas.width * ratio)),
        h = Math.max(1, Math.round(canvas.height * ratio));
      if (!pixels || w !== buffer.width || h !== buffer.height) {
        buffer.width = w;
        buffer.height = h;
        pixels = raster.createImageData(w, h);
        depth = new Float32Array(w * h);
      }
      pixels.data.fill(0);
      depth.fill(-Infinity);
      const v = mesh.vertices,
        cy = Math.cos(yaw),
        sy = Math.sin(yaw),
        cp = Math.cos(pitch),
        sp = Math.sin(pitch);
      const scale = Math.min(w / 4.2, h / 4.2);
      for (let i = 0, j = 0; i < v.length; i += 8, j += stride) {
        const a = v[i] * cy + v[i + 2] * sy,
          b = -v[i] * sy + v[i + 2] * cy,
          c = v[i + 1] * cp - b * sp,
          z = v[i + 1] * sp + b * cp;
        projected[j] = w / 2 + (0.984 * a + 0.178 * c) * scale;
        projected[j + 1] = h / 2 - (-0.178 * a + 0.984 * c) * scale;
        projected[j + 2] = z;
        const na = v[i + 3] * cy + v[i + 5] * sy,
          nb = -v[i + 3] * sy + v[i + 5] * cy,
          nc = v[i + 4] * cp - nb * sp;
        const nx = 0.984 * na + 0.178 * nc,
          ny = -0.178 * na + 0.984 * nc,
          nz = v[i + 4] * sp + nb * cp;
        const light = Math.max(0, -0.45 * nx + 0.74 * ny + 0.52 * nz);
        const spec = Math.max(0, -0.326 * nx + 0.591 * ny + 0.738 * nz) ** 17;
        const edge = (1 - Math.max(0, Math.min(1, nz))) ** 3;
        const fill = Math.max(0, 0.81 * nx - 0.3 * ny + 0.5 * nz);
        const base = (0.3 + 0.7 * light) * (0.85 + 0.085 * z);
        projected[j + 3] = 44 + 177 * base + 114 * spec + 27 * edge + 29 * fill;
        projected[j + 4] = 10 + 58 * base + 155 * spec + 32 * edge + 14 * fill;
        projected[j + 5] = 4 + 17 * base + 106 * spec + 14 * edge + 9 * fill;
        projected[j + 6] = v[i + 7] * 44 + v[i + 6] * 3;
      }
      for (let i = 0; i < mesh.indices.length; i += 3)
        triangle(mesh.indices[i], mesh.indices[i + 1], mesh.indices[i + 2]);
      raster.putImageData(pixels, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(buffer, 0, 0, canvas.width, canvas.height);
    },
    dispose() {
      buffer.width = 1;
      buffer.height = 1;
    },
  };
}
