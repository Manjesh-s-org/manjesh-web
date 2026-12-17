"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const VERTEX_SHADER = `
  precision highp float;
  attribute vec2 a_position;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 u_texel;

  void main() {
    vUv = 0.5 * (a_position + 1.0);
    vL = vUv - vec2(u_texel.x, 0.0);
    vR = vUv + vec2(u_texel.x, 0.0);
    vT = vUv + vec2(0.0, u_texel.y);
    vB = vUv - vec2(0.0, u_texel.y);
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const SPLAT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D u_input_texture;
  uniform float u_ratio;
  uniform vec2 u_point;
  uniform vec3 u_point_value;
  uniform float u_point_size;

  void main() {
    vec2 p = vUv - u_point;
    p.x *= u_ratio;
    vec3 splat = 0.6 * pow(2.0, -dot(p, p) / u_point_size) * u_point_value;
    vec3 base = texture2D(u_input_texture, vUv).xyz;
    gl_FragColor = vec4(base + splat, 1.0);
  }
`;

const DIVERGENCE_SHADER = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D u_velocity_texture;

  void main() {
    float L = texture2D(u_velocity_texture, vL).x;
    float R = texture2D(u_velocity_texture, vR).x;
    float T = texture2D(u_velocity_texture, vT).y;
    float B = texture2D(u_velocity_texture, vB).y;
    float div = 0.25 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const PRESSURE_SHADER = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D u_pressure_texture;
  uniform sampler2D u_divergence_texture;

  void main() {
    float L = texture2D(u_pressure_texture, vL).x;
    float R = texture2D(u_pressure_texture, vR).x;
    float T = texture2D(u_pressure_texture, vT).x;
    float B = texture2D(u_pressure_texture, vB).x;
    float divergence = texture2D(u_divergence_texture, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`;

const GRADIENT_SUBTRACT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D u_pressure_texture;
  uniform sampler2D u_velocity_texture;

  void main() {
    float L = texture2D(u_pressure_texture, vL).x;
    float R = texture2D(u_pressure_texture, vR).x;
    float T = texture2D(u_pressure_texture, vT).x;
    float B = texture2D(u_pressure_texture, vB).x;
    vec2 velocity = texture2D(u_velocity_texture, vUv).xy;
    velocity.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const ADVECTION_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D u_velocity_texture;
  uniform sampler2D u_input_texture;
  uniform vec2 u_texel;
  uniform float u_dt;
  uniform float u_dissipation;

  vec4 bilerp(sampler2D sam, vec2 uv, vec2 tsize) {
    vec2 st = uv / tsize - 0.5;
    vec2 iuv = floor(st);
    vec2 fuv = fract(st);
    vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
    vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
    vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
    vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
    return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
  }

  void main() {
    vec2 coord = vUv - u_dt * bilerp(u_velocity_texture, vUv, u_texel).xy * u_texel;
    vec4 result = bilerp(u_input_texture, coord, u_texel);
    gl_FragColor = result * u_dissipation;
  }
`;

const OUTPUT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D u_output_texture;
  uniform sampler2D u_image_texture;
  uniform float u_ratio;
  uniform float u_img_ratio;
  uniform float u_disturb_power;

  vec2 getCoverUv(vec2 uv) {
    vec2 s = vec2(1.0);
    if (u_ratio > u_img_ratio) {
      s.y = u_img_ratio / u_ratio;
    } else {
      s.x = u_ratio / u_img_ratio;
    }
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    vec2 fluid = texture2D(u_output_texture, vUv).xy;
    vec2 imgUv = vec2(vUv.x, 1.0 - vUv.y);
    imgUv = getCoverUv(imgUv);
    // Subtle overscan (1.06x) prevents edge clamping during fluid displacement
    imgUv = (imgUv - 0.5) / 1.06 + 0.5;
    imgUv += vec2(fluid.x, -fluid.y) * u_disturb_power;
    imgUv = clamp(imgUv, 0.001, 0.999);
    vec4 color = texture2D(u_image_texture, imgUv);
    // Subtle water-surface specular highlight from fluid curl/magnitude
    float ripple = clamp(length(fluid) * 0.04, 0.0, 0.04);
    color.rgb += vec3(ripple);
    gl_FragColor = color;
  }
`;

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
}

interface DoubleFBO {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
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

function createProgram(
  gl: WebGLRenderingContext,
  vsSource: string,
  fsSource: string
) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) {
      uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
  }
  return { program, uniforms };
}

/**
 * Interactive WebGL 2D Navier-Stokes fluid distortion canvas matching the hero
 * portrait effect on https://td-axis.framer.website/. Falls back seamlessly to
 * the underlying <img> if WebGL/float textures are unavailable or reduced motion
 * is enabled.
 */
export default function HeroFluidCanvas({
  imageUrl,
  containerRef,
  enabled = true,
  onReady,
}: {
  imageUrl: string;
  containerRef: React.RefObject<HTMLElement | null>;
  enabled?: boolean;
  onReady?: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [readyUrl, setReadyUrl] = useState<string | null>(null);

  const active = enabled && !prefersReduced && Boolean(imageUrl);
  const ready = active && readyUrl === imageUrl;

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl2 = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
    });
    const gl1 = gl2
      ? null
      : canvas.getContext("webgl", {
          alpha: true,
          antialias: false,
          depth: false,
          stencil: false,
          preserveDrawingBuffer: false,
        });
    const gl: WebGLRenderingContext | WebGL2RenderingContext | null = gl2 || gl1;
    if (!gl) return;

    let internalFormat: number = gl.RGBA;
    let texType: number = gl.UNSIGNED_BYTE;

    if (gl2) {
      const colorBufferFloat = gl2.getExtension("EXT_color_buffer_float");
      gl2.getExtension("OES_texture_float_linear");
      if (colorBufferFloat) {
        internalFormat = gl2.RGBA16F;
        texType = gl2.HALF_FLOAT;
      } else {
        return;
      }
    } else {
      const floatExt = gl.getExtension("OES_texture_float");
      const floatLinear = gl.getExtension("OES_texture_float_linear");
      const halfFloatExt = gl.getExtension("OES_texture_half_float");
      const halfFloatLinear = gl.getExtension("OES_texture_half_float_linear");

      if (halfFloatExt && halfFloatLinear) {
        texType = halfFloatExt.HALF_FLOAT_OES;
      } else if (floatExt && floatLinear) {
        texType = gl.FLOAT;
      } else {
        return;
      }
    }

    const splatProg = createProgram(gl, VERTEX_SHADER, SPLAT_SHADER);
    const divProg = createProgram(gl, VERTEX_SHADER, DIVERGENCE_SHADER);
    const pressProg = createProgram(gl, VERTEX_SHADER, PRESSURE_SHADER);
    const gradProg = createProgram(gl, VERTEX_SHADER, GRADIENT_SUBTRACT_SHADER);
    const advProg = createProgram(gl, VERTEX_SHADER, ADVECTION_SHADER);
    const outProg = createProgram(gl, VERTEX_SHADER, OUTPUT_SHADER);
    if (!splatProg || !divProg || !pressProg || !gradProg || !advProg || !outProg) {
      return;
    }

    // Fullscreen quad buffer
    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    function blit(target: FBO | null) {
      if (!gl) return;
      if (target) {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      } else {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function createFBO(w: number, h: number, type: number): FBO | null {
      if (!gl) return null;
      const texture = gl.createTexture();
      const fbo = gl.createFramebuffer();
      if (!texture || !fbo) return null;

      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        internalFormat,
        w,
        h,
        0,
        gl.RGBA,
        type,
        null
      );

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0
      );

      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        gl.deleteTexture(texture);
        gl.deleteFramebuffer(fbo);
        return null;
      }

      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { texture, fbo, width: w, height: h };
    }

    function createDoubleFBO(w: number, h: number, type: number): DoubleFBO | null {
      let a = createFBO(w, h, type);
      let b = createFBO(w, h, type);
      if (!a || !b) return null;
      return {
        width: w,
        height: h,
        texelSizeX: 1 / w,
        texelSizeY: 1 / h,
        get read() {
          return a!;
        },
        get write() {
          return b!;
        },
        swap() {
          const tmp = a;
          a = b;
          b = tmp;
        },
      };
    }

    // Verify FBO support with selected texType
    const simRes = 128;
    const probe = createFBO(4, 4, texType);
    if (!probe) {
      return;
    } else {
      gl.deleteTexture(probe.texture);
      gl.deleteFramebuffer(probe.fbo);
    }

    let velocity: DoubleFBO | null = null;
    let output: DoubleFBO | null = null;
    let pressure: DoubleFBO | null = null;
    let divergence: FBO | null = null;

    function initFBOs() {
      if (!canvas) return;
      const ratio = canvas.width / Math.max(1, canvas.height);
      const w = Math.max(64, Math.round(simRes * ratio));
      const h = simRes;
      velocity = createDoubleFBO(w, h, texType);
      output = createDoubleFBO(w, h, texType);
      pressure = createDoubleFBO(w, h, texType);
      divergence = createFBO(w, h, texType);
    }

    function resize() {
      if (!canvas || !container) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        initFBOs();
      }
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Load portrait texture
    const imgTex = gl.createTexture();
    let imgRatio = 16 / 9;
    let imgLoaded = false;
    let notifiedReady = false;
    let disposed = false;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (disposed || !gl || !imgTex) return;
      imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, imgTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      imgLoaded = true;
    };
    img.src = imageUrl;

    // Pointer tracking
    const pointer = { x: 0.65, y: 0.5, dx: 0, dy: 0, moved: false };
    let hasPrev = false;

    function updatePointer(clientX: number, clientY: number) {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const nx = (clientX - rect.left) / Math.max(1, rect.width);
      const ny = 1 - (clientY - rect.top) / Math.max(1, rect.height);
      if (hasPrev) {
        const rawDx = (nx - pointer.x) * 16;
        const rawDy = (ny - pointer.y) * 16;
        pointer.dx = Math.max(-1.4, Math.min(1.4, rawDx));
        pointer.dy = Math.max(-1.4, Math.min(1.4, rawDy));
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.moved = Math.abs(pointer.dx) > 0 || Math.abs(pointer.dy) > 0;
      hasPrev = true;
    }

    function onPointerMove(e: PointerEvent) {
      updatePointer(e.clientX, e.clientY);
    }

    function onTouchMove(e: TouchEvent) {
      if (e.touches.length > 0) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    }

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("touchmove", onTouchMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    // Tuned for a gentle, fluent water-ripple transition
    const cursorSize = 0.018;
    const cursorPower = 12;
    const distortionPower = 0.045;

    function bindProgram(p: NonNullable<ReturnType<typeof createProgram>>) {
      if (!gl) return;
      gl.useProgram(p.program);
      const loc = gl.getAttribLocation(p.program, "a_position");
      gl.enableVertexAttribArray(loc);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    }

    function step(now: number) {
      if (disposed || !gl || !canvas) return;
      const dt = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;

      if (imgLoaded && velocity && output && pressure && divergence && imgTex) {
        const ratio = canvas.width / Math.max(1, canvas.height);

        if (pointer.moved) {
          pointer.moved = false;
          // Velocity splat
          bindProgram(splatProg!);
          gl.uniform1i(splatProg!.uniforms.u_input_texture, 0);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
          gl.uniform1f(splatProg!.uniforms.u_ratio, ratio);
          gl.uniform2f(splatProg!.uniforms.u_point, pointer.x, pointer.y);
          gl.uniform3f(
            splatProg!.uniforms.u_point_value,
            pointer.dx * cursorPower,
            pointer.dy * cursorPower,
            0
          );
          gl.uniform1f(splatProg!.uniforms.u_point_size, cursorSize);
          blit(velocity.write);
          velocity.swap();

          // Output displacement splat
          gl.bindTexture(gl.TEXTURE_2D, output.read.texture);
          gl.uniform3f(
            splatProg!.uniforms.u_point_value,
            pointer.dx * 0.85,
            pointer.dy * 0.85,
            0
          );
          blit(output.write);
          output.swap();
        }

        // Divergence
        bindProgram(divProg!);
        gl.uniform2f(divProg!.uniforms.u_texel, velocity.texelSizeX, velocity.texelSizeY);
        gl.uniform1i(divProg!.uniforms.u_velocity_texture, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
        blit(divergence);

        // Pressure Jacobi iterations
        bindProgram(pressProg!);
        gl.uniform2f(pressProg!.uniforms.u_texel, velocity.texelSizeX, velocity.texelSizeY);
        gl.uniform1i(pressProg!.uniforms.u_divergence_texture, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, divergence.texture);
        gl.uniform1i(pressProg!.uniforms.u_pressure_texture, 1);
        for (let i = 0; i < 12; i++) {
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, pressure.read.texture);
          blit(pressure.write);
          pressure.swap();
        }

        // Gradient subtract
        bindProgram(gradProg!);
        gl.uniform2f(gradProg!.uniforms.u_texel, velocity.texelSizeX, velocity.texelSizeY);
        gl.uniform1i(gradProg!.uniforms.u_pressure_texture, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, pressure.read.texture);
        gl.uniform1i(gradProg!.uniforms.u_velocity_texture, 1);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
        blit(velocity.write);
        velocity.swap();

        // Advect velocity
        bindProgram(advProg!);
        gl.uniform2f(advProg!.uniforms.u_texel, velocity.texelSizeX, velocity.texelSizeY);
        gl.uniform1i(advProg!.uniforms.u_velocity_texture, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
        gl.uniform1i(advProg!.uniforms.u_input_texture, 0);
        gl.uniform1f(advProg!.uniforms.u_dt, dt);
        gl.uniform1f(advProg!.uniforms.u_dissipation, 0.985);
        blit(velocity.write);
        velocity.swap();

        // Advect output displacement
        gl.uniform1i(advProg!.uniforms.u_velocity_texture, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
        gl.uniform1i(advProg!.uniforms.u_input_texture, 1);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, output.read.texture);
        gl.uniform1f(advProg!.uniforms.u_dissipation, 0.982);
        blit(output.write);
        output.swap();

        // Render distorted portrait to screen
        bindProgram(outProg!);
        gl.uniform1i(outProg!.uniforms.u_output_texture, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, output.read.texture);
        gl.uniform1i(outProg!.uniforms.u_image_texture, 1);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, imgTex);
        gl.uniform1f(outProg!.uniforms.u_ratio, ratio);
        gl.uniform1f(outProg!.uniforms.u_img_ratio, imgRatio);
        gl.uniform1f(outProg!.uniforms.u_disturb_power, distortionPower);
        blit(null);

        if (!notifiedReady) {
          notifiedReady = true;
          setReadyUrl(imageUrl);
          onReady?.();
        }
      }

      rafId = requestAnimationFrame(step);
    }

    rafId = requestAnimationFrame(step);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("touchmove", onTouchMove);
      if (imgTex) gl.deleteTexture(imgTex);
      if (quadBuf) gl.deleteBuffer(quadBuf);
    };
  }, [active, containerRef, imageUrl, onReady]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 h-full w-full pointer-events-none transition-opacity duration-300 ${
        ready ? "opacity-80" : "opacity-0"
      }`}
    />
  );
}
