/**
 * Underwater light for the first scenes: surface glow, moving caustics and
 * slanted light shafts, rendered by one small fragment shader at reduced
 * resolution and screen-blended over the photograph. Returns null when WebGL
 * is unavailable (the photograph stays on its own).
 */

const VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAGMENT = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

// Thin bright filaments where a domain-warped noise field crosses its midpoint.
float caustic(vec2 p, float t) {
  vec2 w = vec2(noise(p * 0.9 + vec2(t * 0.11, -t * 0.07)),
                noise(p * 0.9 + vec2(4.1 - t * 0.08, 1.7 + t * 0.1)));
  float v = noise(p * 1.6 + w * 2.6 + vec2(0.0, t * 0.05));
  float ridge = 1.0 - abs(v * 2.0 - 1.0);
  return pow(ridge, 10.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Light only: the canvas is screen-blended over the meadow photograph.
  vec3 col = vec3(0.0);

  // Glow from the surface, drifting slightly towards the pointer.
  vec2 sunPos = vec2(0.72 + (u_pointer.x - 0.5) * 0.1, 1.1);
  float sun = exp(-pow(length((uv - sunPos) * vec2(aspect * 0.55, 1.0)), 2.0) * 2.4);
  col += vec3(0.30, 0.46, 0.40) * sun * 0.42;

  float depthFade = smoothstep(0.0, 0.95, uv.y);
  float c = caustic(p * vec2(4.4, 5.6), u_time) + 0.6 * caustic(p * vec2(7.0, 8.6) + 3.7, u_time * 1.3);
  col += vec3(0.62, 0.84, 0.74) * c * 0.16 * depthFade;

  float x = p.x * 1.3 + (1.0 - uv.y) * 0.45;
  float shafts = pow(0.5 + 0.5 * sin(x * 6.0 + sin(x * 2.3 + u_time * 0.12) * 1.4 + u_time * 0.05), 6.0);
  col += vec3(0.55, 0.76, 0.66) * shafts * 0.09 * smoothstep(0.15, 1.0, uv.y);

  gl_FragColor = vec4(col, 1.0);
}
`;

export interface Caustics {
  resize(width: number, height: number): void;
  render(time: number, pointerX: number, pointerY: number): void;
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createCaustics(canvas: HTMLCanvasElement, scale = 0.5): Caustics | null {
  const getContext = (): WebGLRenderingContext | null => {
    try {
      return canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
        preserveDrawingBuffer: false,
      });
    } catch {
      return null;
    }
  };
  const gl = getContext();
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle covering the whole viewport.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, 'u_res');
  const uTime = gl.getUniformLocation(program, 'u_time');
  const uPointer = gl.getUniformLocation(program, 'u_pointer');
  const ctx = gl;

  return {
    resize(width, height) {
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      ctx.viewport(0, 0, canvas.width, canvas.height);
      ctx.uniform2f(uRes, canvas.width, canvas.height);
    },
    render(time, pointerX, pointerY) {
      ctx.uniform1f(uTime, time);
      ctx.uniform2f(uPointer, pointerX, pointerY);
      ctx.drawArrays(ctx.TRIANGLES, 0, 3);
    },
  };
}
