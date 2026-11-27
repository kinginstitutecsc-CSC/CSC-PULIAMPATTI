import React, { useEffect, useRef, useState } from 'react';
import './lab-panorama.css';

const panoramaSource = './panoarama%20csc%20.jpg';

const vertexShaderSource = `
  attribute vec2 a_position;
  varying vec2 v_uv;

  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const fragmentShaderSource = `
  precision mediump float;

  uniform sampler2D u_panorama;
  uniform vec2 u_resolution;
  uniform float u_yaw;
  uniform float u_pitch;
  uniform float u_fov;
  varying vec2 v_uv;

  const float PI = 3.141592653589793;

  void main() {
    vec2 screen = v_uv * 2.0 - 1.0;
    screen.x *= u_resolution.x / u_resolution.y;

    float focalLength = 1.0 / tan(u_fov * 0.5);
    vec3 ray = normalize(vec3(screen, focalLength));

    float pitchCos = cos(u_pitch);
    float pitchSin = sin(u_pitch);
    ray.yz = mat2(pitchCos, -pitchSin, pitchSin, pitchCos) * ray.yz;

    float yawCos = cos(u_yaw);
    float yawSin = sin(u_yaw);
    ray.xz = mat2(yawCos, yawSin, -yawSin, yawCos) * ray.xz;

    float longitude = atan(ray.x, ray.z);
    float latitude = asin(clamp(ray.y, -1.0, 1.0));
    vec2 panoramaUv = vec2(
      fract(0.5 + longitude / (2.0 * PI)),
      0.5 - latitude / PI
    );

    gl_FragColor = texture2D(u_panorama, panoramaUv);
  }
`;

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Could not create panorama shader.');

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Could not compile panorama shader: ${message}`);
  }

  return shader;
}

function createProgram(gl) {
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
  const program = gl.createProgram();

  if (!program) throw new Error('Could not create panorama program.');

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Could not link panorama program: ${message}`);
  }

  return program;
}

export default function LabPanorama() {
  const canvasRef = useRef(null);
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const dragRef = useRef(null);
  const drawRef = useRef(() => {});
  const [isReady, setIsReady] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      powerPreference: 'low-power'
    });

    if (!gl) {
      setLoadError('Interactive 360° viewing is not supported in this browser.');
      return undefined;
    }

    let program;
    let texture;
    let resizeObserver;
    let isDisposed = false;

    try {
      program = createProgram(gl);
      texture = gl.createTexture();
      if (!texture) throw new Error('Could not create panorama texture.');

      const positionLocation = gl.getAttribLocation(program, 'a_position');
      const resolutionLocation = gl.getUniformLocation(program, 'u_resolution');
      const yawLocation = gl.getUniformLocation(program, 'u_yaw');
      const pitchLocation = gl.getUniformLocation(program, 'u_pitch');
      const fovLocation = gl.getUniformLocation(program, 'u_fov');
      const vertexBuffer = gl.createBuffer();

      if (!vertexBuffer) throw new Error('Could not create panorama geometry.');

      gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
      gl.useProgram(program);
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(program, 'u_panorama'), 0);
      gl.uniform1f(fovLocation, Math.PI / 2.5);

      const draw = () => {
        if (isDisposed) return;

        const bounds = canvas.getBoundingClientRect();
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.max(1, Math.round(bounds.width * pixelRatio));
        const height = Math.max(1, Math.round(bounds.height * pixelRatio));

        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          gl.viewport(0, 0, width, height);
        }

        gl.uniform2f(resolutionLocation, width, height);
        gl.uniform1f(yawLocation, yawRef.current);
        gl.uniform1f(pitchLocation, pitchRef.current);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      };

      drawRef.current = draw;
      resizeObserver = new ResizeObserver(draw);
      resizeObserver.observe(canvas);

      const panorama = new Image();
      panorama.onload = () => {
        if (isDisposed) return;
        try {
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, panorama);
          draw();
          setIsReady(true);
        } catch (error) {
          console.error('Could not load the lab panorama into WebGL.', error);
          setLoadError('The lab panorama could not be displayed.');
        }
      };
      panorama.onerror = () => {
        if (isDisposed) return;
        setLoadError('The lab panorama image could not be loaded.');
      };
      panorama.src = panoramaSource;
    } catch (error) {
      console.error('Could not initialize the lab panorama.', error);
      setLoadError('Interactive 360° viewing is temporarily unavailable.');
    }

    return () => {
      isDisposed = true;
      resizeObserver?.disconnect();
      if (texture) gl.deleteTexture(texture);
      if (program) gl.deleteProgram(program);
      drawRef.current = () => {};
    };
  }, []);

  function moveView(horizontal, vertical = 0) {
    yawRef.current += horizontal;
    pitchRef.current = Math.max(-0.65, Math.min(0.65, pitchRef.current + vertical));
    drawRef.current();
  }

  function handlePointerDown(event) {
    if (!isReady || event.pointerType === 'mouse' && event.button !== 0) return;
    dragRef.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - dragRef.current.x;
    const deltaY = event.clientY - dragRef.current.y;
    dragRef.current = { ...dragRef.current, x: event.clientX, y: event.clientY };
    moveView(deltaX * 0.004, deltaY * 0.003);
  }

  function handlePointerUp(event) {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  }

  function handleKeyDown(event) {
    const step = event.shiftKey ? 0.22 : 0.1;
    const directions = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step]
    };
    const direction = directions[event.key];

    if (direction) {
      event.preventDefault();
      moveView(direction[0], direction[1]);
    }
  }

  function resetView() {
    yawRef.current = 0;
    pitchRef.current = 0;
    drawRef.current();
  }

  return (
    <div className={`lab-panorama${isReady ? ' is-ready' : ''}`}>
      {!isReady && (
        <img
          className="lab-panorama__fallback"
          src={panoramaSource}
          alt="Panoramic view across the CSC computer lab, with learners at their workstations."
        />
      )}
      <canvas
        ref={canvasRef}
        className="lab-panorama__canvas"
        role="application"
        aria-label="Interactive 360-degree view of the CSC computer lab. Drag to look around or use the arrow keys."
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      />
      {loadError && <p className="lab-panorama__error" role="status">{loadError}</p>}
      <div className="lab-panorama__vignette" aria-hidden="true" />
      <div className="lab-panorama__controls">
        <span className="lab-panorama__hint">DRAG OR USE ARROW KEYS · 360° VIEW</span>
        <button type="button" className="lab-panorama__reset" onClick={resetView}>
          Reset view
        </button>
      </div>
      <div className="lab-panorama__caption">
        <p>“No passive listeners. Only active practitioners.”</p>
        <span>Puliampatti Learning Centre</span>
      </div>
    </div>
  );
}
