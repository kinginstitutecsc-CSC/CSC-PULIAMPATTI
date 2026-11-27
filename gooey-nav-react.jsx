import React, { useEffect, useRef } from 'react';
import './gooey-nav-react.css';

const vertexShaderSource = `#version 300 es
in vec2 a_position;
out vec2 v_uv;

void main() {
  v_uv = (a_position + 1.0) * 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const fragmentShaderSource = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_resolution;
uniform vec2 u_center;
uniform vec2 u_size;
uniform vec2 u_fromCenter;
uniform vec2 u_toCenter;
uniform vec2 u_fromSize;
uniform vec2 u_toSize;
uniform float u_progress;
uniform float u_particlesActive;

float roundedBoxDistance(vec2 point, vec2 center, vec2 size, float radius) {
  vec2 q = abs(point - center) - (size * 0.5 - radius);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

float randomValue(float value) {
  return fract(sin(value * 127.1 + 311.7) * 43758.5453123);
}

void main() {
  vec2 point = vec2(v_uv.x * u_resolution.x, (1.0 - v_uv.y) * u_resolution.y);
  float distanceToShape = roundedBoxDistance(point, u_center, u_size, u_size.y * 0.5);

  if (u_particlesActive > 0.5) {
    for (int i = 0; i < 9; i++) {
      float index = float(i);
      float seed = index + 1.0;
      float angle = randomValue(seed) * 6.28318530718;
      float delay = randomValue(seed + 12.0) * 0.13;
      float particleProgress = clamp((u_progress - delay) / (1.0 - delay), 0.0, 1.0);
      float life = sin(particleProgress * 3.14159265359);
      float arc = sin(particleProgress * 3.14159265359) * (8.0 + randomValue(seed + 25.0) * 20.0);
      vec2 startOffset = vec2(cos(angle) * u_fromSize.x * 0.32, sin(angle) * u_fromSize.y * 0.22);
      vec2 endOffset = vec2(cos(angle) * u_toSize.x * 0.28, sin(angle) * u_toSize.y * 0.18);
      vec2 particleCenter = mix(u_fromCenter + startOffset, u_toCenter + endOffset, particleProgress);
      particleCenter.y -= arc;
      float radius = (2.5 + randomValue(seed + 38.0) * 4.5) * life;
      distanceToShape = min(distanceToShape, length(point - particleCenter) - radius);
    }
  }

  float alpha = 1.0 - smoothstep(-1.25, 1.25, distanceToShape);
  outColor = vec4(0.541, 0.271, 0.094, alpha);
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to allocate a GooeyNav shader.');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || 'Unknown shader compilation error.';
    gl.deleteShader(shader);
    throw new Error(`GooeyNav shader compilation failed: ${message}`);
  }

  return shader;
}

function createProgram(gl) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
  const program = gl.createProgram();
  if (!program) throw new Error('Unable to allocate the GooeyNav WebGL program.');

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) || 'Unknown WebGL program link error.';
    gl.deleteProgram(program);
    throw new Error(`GooeyNav WebGL program link failed: ${message}`);
  }

  return program;
}

function measureLink(nav, link) {
  const navRect = nav.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  return {
    center: [
      (linkRect.left + linkRect.width / 2 - navRect.left) * pixelRatio,
      (linkRect.top + linkRect.height / 2 - navRect.top) * pixelRatio
    ],
    size: [linkRect.width * pixelRatio, linkRect.height * pixelRatio]
  };
}

function interpolateGeometry(from, to, progress) {
  const eased = 1 - Math.pow(1 - progress, 3);
  const centerX = from.center[0] + (to.center[0] - from.center[0]) * eased;
  const centerY = from.center[1] + (to.center[1] - from.center[1]) * eased;
  const width = from.size[0] + (to.size[0] - from.size[0]) * eased;
  const height = from.size[1] + (to.size[1] - from.size[1]) * eased;
  const stretch = Math.sin(progress * Math.PI) * Math.min(Math.abs(to.center[0] - from.center[0]) * 0.16, 36);

  return {
    center: [centerX, centerY],
    size: [width + stretch, height]
  };
}

export function GooeyNavEffect() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const nav = document.getElementById('desktop-navigation');
    const links = nav ? [...nav.querySelectorAll('.hero-nav-item')] : [];
    if (!canvas || !nav || !links.length) return undefined;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true
    });
    if (!gl) {
      console.error('GooeyNav requires WebGL2; the standard navigation remains available.');
      return undefined;
    }

    const program = createProgram(gl);
    const positions = gl.createBuffer();
    if (!positions) throw new Error('Unable to allocate the GooeyNav vertex buffer.');

    gl.bindBuffer(gl.ARRAY_BUFFER, positions);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.useProgram(program);

    const positionLocation = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      center: gl.getUniformLocation(program, 'u_center'),
      size: gl.getUniformLocation(program, 'u_size'),
      fromCenter: gl.getUniformLocation(program, 'u_fromCenter'),
      toCenter: gl.getUniformLocation(program, 'u_toCenter'),
      fromSize: gl.getUniformLocation(program, 'u_fromSize'),
      toSize: gl.getUniformLocation(program, 'u_toSize'),
      progress: gl.getUniformLocation(program, 'u_progress'),
      particlesActive: gl.getUniformLocation(program, 'u_particlesActive')
    };

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let activeIndex = Math.max(0, links.findIndex((link) => link.hasAttribute('aria-current')));
    let activeGeometry = measureLink(nav, links[activeIndex]);
    let transition = null;
    let frameId = 0;
    let disposed = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = 620;

    const resizeCanvas = () => {
      if (disposed) return;
      const rect = nav.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      if (!rect.width || !rect.height) return;

      const width = Math.round(rect.width * pixelRatio);
      const height = Math.round(rect.height * pixelRatio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      gl.viewport(0, 0, width, height);
      gl.uniform2f(uniforms.resolution, width, height);
      activeGeometry = measureLink(nav, links[activeIndex]);
      transition = null;
      draw(performance.now());
    };

    const draw = (now) => {
      if (disposed || !canvas.width || !canvas.height) return;

      let progress = 1;
      let geometry = activeGeometry;
      if (transition) {
        progress = Math.min((now - transition.startedAt) / duration, 1);
        geometry = interpolateGeometry(transition.from, transition.to, progress);
        if (progress === 1) {
          activeGeometry = transition.to;
          transition = null;
        }
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.center, geometry.center[0], geometry.center[1]);
      gl.uniform2f(uniforms.size, geometry.size[0], geometry.size[1]);
      gl.uniform2f(uniforms.fromCenter, transition ? transition.from.center[0] : geometry.center[0], transition ? transition.from.center[1] : geometry.center[1]);
      gl.uniform2f(uniforms.toCenter, transition ? transition.to.center[0] : geometry.center[0], transition ? transition.to.center[1] : geometry.center[1]);
      gl.uniform2f(uniforms.fromSize, transition ? transition.from.size[0] : geometry.size[0], transition ? transition.from.size[1] : geometry.size[1]);
      gl.uniform2f(uniforms.toSize, transition ? transition.to.size[0] : geometry.size[0], transition ? transition.to.size[1] : geometry.size[1]);
      gl.uniform1f(uniforms.progress, progress);
      gl.uniform1f(uniforms.particlesActive, transition ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (transition) frameId = window.requestAnimationFrame(draw);
    };

    const onActiveChange = (event) => {
      const nextIndex = Number(event.detail && event.detail.index);
      if (!Number.isInteger(nextIndex) || nextIndex < 0 || nextIndex >= links.length || nextIndex === activeIndex) return;

      activeIndex = nextIndex;
      if (reducedMotion) {
        activeGeometry = measureLink(nav, links[nextIndex]);
        transition = null;
        window.cancelAnimationFrame(frameId);
        draw(performance.now());
        return;
      }

      const now = performance.now();
      if (transition) {
        const progress = Math.min((now - transition.startedAt) / duration, 1);
        activeGeometry = interpolateGeometry(transition.from, transition.to, progress);
      } else {
        activeGeometry = measureLink(nav, links[activeIndex]);
      }

      transition = {
        from: activeGeometry,
        to: measureLink(nav, links[nextIndex]),
        startedAt: now
      };
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(draw);
    };

    const onResize = () => resizeCanvas();
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(nav);
    links.forEach((link) => resizeObserver.observe(link));
    window.addEventListener('resize', onResize);
    window.addEventListener('gooey-nav-active-change', onActiveChange);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
    resizeCanvas();
    nav.classList.add('gooey-nav-ready');

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('gooey-nav-active-change', onActiveChange);
      nav.classList.remove('gooey-nav-ready');
      gl.deleteBuffer(positions);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas aria-hidden="true" className="gooey-nav__canvas" ref={canvasRef} />;
}

