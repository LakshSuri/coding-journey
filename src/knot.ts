import { canvasPainter } from "./software";
import { knotMesh, type Painter } from "./mesh";

const vertexShader = `
  attribute vec3 position, normal;
  attribute vec2 uv;
  uniform vec2 angle, scale;
  varying vec3 vNormal, vPos;
  varying vec2 vUv;
  vec3 orient(vec3 v) {
    float s = sin(angle.x), c = cos(angle.x);
    vec3 a = vec3(c*v.x + s*v.z, v.y, -s*v.x + c*v.z);
    s = sin(angle.y); c = cos(angle.y);
    vec3 b = vec3(a.x, c*a.y - s*a.z, s*a.y + c*a.z);
    return vec3(.984*b.x + .178*b.y, -.178*b.x + .984*b.y, b.z);
  }
  void main() {
    vPos = orient(position); vNormal = orient(normal); vUv = uv;
    gl_Position = vec4(vPos.xy*scale, -vPos.z*.20, 1.0);
  }`;
const fragmentShader = `
  precision highp float;
  varying vec3 vNormal, vPos;
  varying vec2 vUv;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 key = normalize(vec3(-.50,.82,.58));
    vec3 strip = normalize(vec3(-.38,.69,.86));
    float light = max(dot(n,key),0.0);
    float reflection = pow(max(dot(n,strip),0.0),12.0);
    float rim = pow(1.0-clamp(n.z,0.0,1.0),2.5);
    float filament = .5+.5*cos(6.28318*(vUv.y*44.0+vUv.x*3.0));
    float groove = smoothstep(.1,.88,filament);
    float bounce = max(dot(n, normalize(vec3(.8,-.3,.5))),0.0);
    vec3 base = mix(vec3(.30,.064,.020), vec3(.99,.32,.115), .29+.71*light);
    base *= (.61+.39*groove)*(.82+.10*vPos.z);
    base += vec3(1.0,.67,.39)*reflection*(.32+.56*groove);
    base += vec3(.72,.19,.052)*bounce*.30 + vec3(.72,.32,.13)*rim*.42;
    gl_FragColor = vec4(base,1.);
  }`;

function webglPainter(
  canvas: HTMLCanvasElement,
  gl: WebGLRenderingContext,
): Painter | null {
  const shaders: WebGLShader[] = [];
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    gl.attachShader(program, shader);
    shaders.push(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const vertex = gl.createBuffer(),
    index = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertex);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  for (const [name, size, offset] of [
    ["position", 3, 0],
    ["normal", 3, 12],
    ["uv", 2, 24],
  ] as const) {
    const attribute = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, size, gl.FLOAT, false, 32, offset);
  }
  const angle = gl.getUniformLocation(program, "angle"),
    scale = gl.getUniformLocation(program, "scale");
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  let count = 0;
  return {
    setShape(p, q) {
      const mesh = knotMesh(p, q);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
      count = mesh.indices.length;
    },
    draw(yaw, pitch) {
      const { width: w, height: h } = canvas;
      const s = Math.min(w / 4.2, h / 4.2);
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(angle, yaw, pitch);
      gl.uniform2f(scale, (2 * s) / w, (2 * s) / h);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(vertex);
      gl.deleteBuffer(index);
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteProgram(program);
    },
  };
}

export function makePainter(
  canvas: HTMLCanvasElement,
  fallback: HTMLCanvasElement,
): Painter | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (gl) {
    const painter = webglPainter(canvas, gl);
    if (painter) return painter;
  }
  canvas.hidden = true;
  fallback.hidden = false;
  return canvasPainter(fallback);
}
