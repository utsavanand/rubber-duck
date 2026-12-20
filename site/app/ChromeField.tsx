"use client";

import { useEffect, useRef } from "react";

/** Decorative only: failed WebGL leaves the static background intact. */
export default function ChromeField({ className, playing, speed, bands }: {
  className: string; playing: boolean; speed: number; bands: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current;
    if (!node || !playing || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = node.getContext("webgl", { alpha: true, antialias: false, depth: false });
    if (!gl) return;
    const shaders: WebGLShader[] = [];
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let frame = 0;
    const cleanup = () => {
      cancelAnimationFrame(frame);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      shaders.forEach(shader => gl.deleteShader(shader));
    };
    const shader = (kind: number, source: string) => {
      const value = gl.createShader(kind);
      if (!value) throw new Error("Shader unavailable");
      shaders.push(value);
      gl.shaderSource(value, source);
      gl.compileShader(value);
      if (!gl.getShaderParameter(value, gl.COMPILE_STATUS)) throw new Error("Shader unsupported");
      return value;
    };
    try {
      program = gl.createProgram();
      if (!program) throw new Error("WebGL program unavailable");
      gl.attachShader(program, shader(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
      gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 r;uniform float t;
        void main(){vec2 uv=(gl_FragCoord.xy*2.-r)/min(r.x,r.y)*.8;
          for(float i=1.;i<6.;i++){uv.x+=.5/i*cos(i*2.2*uv.y+t);uv.y+=.5/i*cos(i*1.4*uv.x+t);}
          float v=.5+.5*sin(uv.x+uv.y);
          float band=pow(abs(sin(v*6.2832)),${bands.toFixed(1)});
          vec3 col=mix(vec3(.07,.075,.08),vec3(.42,.45,.48),v)+band*vec3(.55,.57,.6);
          gl_FragColor=vec4(col,1.);}`));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("WebGL link failed");
      gl.useProgram(program);
      buffer = gl.createBuffer();
      if (!buffer) throw new Error("WebGL buffer unavailable");
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      const resolution = gl.getUniformLocation(program, "r");
      const time = gl.getUniformLocation(program, "t");
      let last = -Infinity;
      const draw = (ms: number) => {
        if (gl.isContextLost()) return;
        frame = requestAnimationFrame(draw);
        if (ms - last < 1000 / 30) return;
        last = ms;
        const ratio = Math.min(devicePixelRatio || 1, 1.5);
        const width = Math.max(1, Math.round(node.clientWidth * ratio));
        const height = Math.max(1, Math.round(node.clientHeight * ratio));
        if (node.width !== width || node.height !== height) {
          node.width = width; node.height = height;
          gl.viewport(0, 0, width, height);
        }
        gl.uniform2f(resolution, width, height);
        gl.uniform1f(time, ms / 1000 * speed);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      frame = requestAnimationFrame(draw);
    } catch {
      cleanup();
      return;
    }
    return cleanup;
  }, [playing, speed, bands]);
  return <canvas ref={canvas} className={className} aria-hidden="true"/>;
}
