import { useEffect, useRef } from "react";

const PARTICLE_COUNT = 3400;
const SHAPE_COUNT = 5;
const SHAPE_DURATION = 5.2;
const MORPH_START = 3;
const MORPH_DURATION = SHAPE_DURATION - MORPH_START;
const VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute float aSize;
  attribute float aPhase;
  attribute float aTint;
  uniform float uTime;
  uniform float uRotation;
  uniform float uTilt;
  uniform float uAspect;
  uniform float uPointScale;
  varying float vTint;
  varying float vDepth;

  void main() {
    vec3 position = aPosition;
    float sway = sin(uTime * 0.8 + aPhase) * 0.008;
    position.x += sway;
    position.y += cos(uTime * 0.65 + aPhase) * 0.008;

    float cosY = cos(uRotation);
    float sinY = sin(uRotation);
    position.xz = mat2(cosY, -sinY, sinY, cosY) * position.xz;

    float cosX = cos(uTilt);
    float sinX = sin(uTilt);
    position.yz = mat2(cosX, -sinX, sinX, cosX) * position.yz;
    position.y += sin(uTime * 0.55) * 0.035;

    float depth = 3.1 - position.z;
    gl_Position = vec4(position.x * 1.85 / (depth * uAspect), position.y * 1.85 / depth, 0.1 * (3.1 + position.z) / depth, 1.0);
    gl_PointSize = aSize * uPointScale / depth;
    vTint = aTint;
    vDepth = position.z;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying float vTint;
  varying float vDepth;

  void main() {
    vec2 point = gl_PointCoord - 0.5;
    float radius = length(point);
    float core = exp(-radius * radius * 30.0);
    float halo = exp(-radius * radius * 9.0);
    float alpha = (core * 0.82 + halo * 0.22) * (0.56 + 0.44 * smoothstep(-0.68, 0.52, vDepth));
    vec3 violet = vec3(0.39, 0.16, 0.96);
    vec3 lavender = vec3(0.79, 0.58, 1.0);
    vec3 color = mix(violet, lavender, vTint * 0.72 + 0.12);
    color *= 0.82 + (vDepth + 1.0) * 0.22;
    gl_FragColor = vec4(color, alpha);
  }
`;

function random(index, seed = 0) {
  const value = Math.sin((index + 1) * 127.1 + (seed + 1) * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function createTargets(count) {
  const sphere = new Float32Array(count * 3);
  const globe = new Float32Array(count * 3);
  const atom = new Float32Array(count * 3);
  const rocket = new Float32Array(count * 3);
  const emblem = new Float32Array(count * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const globeColumns = Math.ceil(count / 34);

  for (let index = 0; index < count; index += 1) {
    const offset = index * 3;
    const y = 1 - 2 * (index + 0.5) / count;
    const radius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * index;
    sphere[offset] = Math.cos(angle) * radius * 0.87;
    sphere[offset + 1] = y * 0.87;
    sphere[offset + 2] = Math.sin(angle) * radius * 0.87;

    const row = Math.floor(index / globeColumns);
    const column = index % globeColumns;
    const latitude = (row / 33 - 0.5) * Math.PI;
    const longitude = column / globeColumns * Math.PI * 2 + (row % 2) * 0.018;
    const globeRadius = Math.cos(latitude) * 0.86;
    globe[offset] = Math.cos(longitude) * globeRadius;
    globe[offset + 1] = Math.sin(latitude) * 0.86;
    globe[offset + 2] = Math.sin(longitude) * globeRadius;

    const orbit = index % 3;
    const orbitIndex = Math.floor(index / 3);
    const orbitCount = Math.ceil(count / 3);
    const orbitAngle = orbitIndex / orbitCount * Math.PI * 2;
    const orbitRadius = 0.48 + random(index, 2) * 0.28;
    let ax = Math.cos(orbitAngle) * orbitRadius;
    let ay = Math.sin(orbitAngle) * orbitRadius;
    let az = 0;
    if (orbit === 1) {
      ay = Math.sin(orbitAngle) * orbitRadius * 0.72;
      az = Math.cos(orbitAngle) * orbitRadius * 0.72;
    } else if (orbit === 2) {
      ax = Math.cos(orbitAngle) * orbitRadius * 0.72;
      az = Math.sin(orbitAngle) * orbitRadius * 0.72;
    }
    atom[offset] = ax;
    atom[offset + 1] = ay;
    atom[offset + 2] = az;

    const rocketPart = random(index, 3);
    const rocketAngle = random(index, 4) * Math.PI * 2;
    let rocketRadius;
    let rocketY;
    if (rocketPart < 0.18) {
      rocketY = 0.83 - random(index, 5) * 0.52;
      rocketRadius = (0.83 - rocketY) * 0.31;
    } else if (rocketPart < 0.73) {
      rocketY = 0.31 - random(index, 6) * 0.91;
      rocketRadius = 0.17;
    } else if (rocketPart < 0.9) {
      rocketY = -0.42 - random(index, 7) * 0.3;
      rocketRadius = random(index, 8) * 0.34;
    } else {
      rocketY = -0.21 - random(index, 9) * 0.37;
      rocketRadius = 0.17 + random(index, 10) * 0.31;
    }
    rocket[offset] = Math.cos(rocketAngle) * rocketRadius;
    rocket[offset + 1] = rocketY;
    rocket[offset + 2] = Math.sin(rocketAngle) * rocketRadius;

    const emblemPart = index % 5;
    const along = random(index, 11) * 1.6 - 0.8;
    const side = random(index, 12) * 0.035;
    if (emblemPart < 2) {
      const left = emblemPart === 0;
      emblem[offset] = (left ? -0.63 + (along + 0.8) * 0.4 : 0.63 - (along + 0.8) * 0.4) + side;
      emblem[offset + 1] = along;
    } else if (emblemPart < 4) {
      emblem[offset] = along * 0.78;
      emblem[offset + 1] = -0.13 + side;
    } else {
      const orbitAngle = random(index, 13) * Math.PI * 2;
      emblem[offset] = Math.cos(orbitAngle) * 0.91;
      emblem[offset + 1] = Math.sin(orbitAngle) * 0.91;
    }
    emblem[offset + 2] = (random(index, 14) - 0.5) * 0.24;
  }

  return [sphere, globe, atom, rocket, emblem];
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create a WebGL shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || "Unknown shader compilation error.";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function createProgram(gl) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!program) throw new Error("Unable to create a WebGL program.");
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) || "Unknown shader linking error.";
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
}

export default function ParticleMorph() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) {
      console.error("TechAlfa particle morphing requires WebGL, which is unavailable in this browser.");
      return undefined;
    }

    let program;
    let animationFrame = 0;
    let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = createTargets(PARTICLE_COUNT);
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const phases = new Float32Array(PARTICLE_COUNT);
    const tints = new Float32Array(PARTICLE_COUNT);
    for (let index = 0; index < PARTICLE_COUNT; index += 1) {
      sizes[index] = 0.72 + random(index, 15) * 0.82;
      phases[index] = random(index, 16) * Math.PI * 2;
      tints[index] = random(index, 17);
    }

    try {
      program = createProgram(gl);
    } catch (error) {
      console.error("Unable to initialize the TechAlfa particle morphing shaders.", error);
      return undefined;
    }

    gl.useProgram(program);
    const positionBuffer = gl.createBuffer();
    const attributeLocations = {
      position: gl.getAttribLocation(program, "aPosition"),
      size: gl.getAttribLocation(program, "aSize"),
      phase: gl.getAttribLocation(program, "aPhase"),
      tint: gl.getAttribLocation(program, "aTint"),
    };
    const uniformLocations = {
      time: gl.getUniformLocation(program, "uTime"),
      rotation: gl.getUniformLocation(program, "uRotation"),
      tilt: gl.getUniformLocation(program, "uTilt"),
      aspect: gl.getUniformLocation(program, "uAspect"),
      pointScale: gl.getUniformLocation(program, "uPointScale"),
    };

    function bindAttribute(location, values, size) {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
      return buffer;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(attributeLocations.position);
    gl.vertexAttribPointer(attributeLocations.position, 3, gl.FLOAT, false, 0, 0);
    const sizeBuffer = bindAttribute(attributeLocations.size, sizes, 1);
    const phaseBuffer = bindAttribute(attributeLocations.phase, phases, 1);
    const tintBuffer = bindAttribute(attributeLocations.tint, tints, 1);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    let width = 0;
    let height = 0;
    function resize() {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const drawingWidth = Math.round(width * pixelRatio);
      const drawingHeight = Math.round(height * pixelRatio);
      if (canvas.width !== drawingWidth || canvas.height !== drawingHeight) {
        canvas.width = drawingWidth;
        canvas.height = drawingHeight;
        gl.viewport(0, 0, drawingWidth, drawingHeight);
      }
    }

    function render(elapsed) {
      if (!width || !height) return;
      const elapsedSeconds = Number.isFinite(elapsed) ? Math.max(0, elapsed / 1000) : 0;
      const cyclePosition = reducedMotion ? 0 : elapsedSeconds % (targets.length * SHAPE_DURATION);
      const shapeIndex = Math.min(targets.length - 1, Math.floor(cyclePosition / SHAPE_DURATION));
      const nextShape = (shapeIndex + 1) % SHAPE_COUNT;
      const shapeTime = cyclePosition % SHAPE_DURATION;
      const rawMix = reducedMotion ? 0 : Math.max(0, Math.min(1, (shapeTime - MORPH_START) / MORPH_DURATION));
      const mix = rawMix * rawMix * (3 - 2 * rawMix);
      const from = targets[shapeIndex];
      const to = targets[nextShape];
      for (let index = 0; index < positions.length; index += 1) {
        positions[index] = from[index] + (to[index] - from[index]) * mix;
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions);
      gl.uniform1f(uniformLocations.time, reducedMotion ? 0 : elapsedSeconds);
      gl.uniform1f(uniformLocations.rotation, reducedMotion ? 0 : elapsedSeconds * 0.12);
      gl.uniform1f(uniformLocations.tilt, reducedMotion ? 0.18 : 0.28 + Math.sin(elapsedSeconds / 5.2) * 0.08);
      gl.uniform1f(uniformLocations.aspect, width / height);
      gl.uniform1f(uniformLocations.pointScale, height * 0.022 * Math.min(window.devicePixelRatio || 1, 2));
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, PARTICLE_COUNT);
    }

    function animate(now) {
      render(now - startTime);
      if (!reducedMotion) animationFrame = window.requestAnimationFrame(animate);
    }

    function onMotionChange(event) {
      reducedMotion = event.matches;
      window.cancelAnimationFrame(animationFrame);
      render(reducedMotion ? 0 : performance.now() - startTime);
      if (!reducedMotion) animationFrame = window.requestAnimationFrame(animate);
    }

    const startTime = performance.now();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionQuery.addEventListener("change", onMotionChange);
    render(0);
    if (!reducedMotion) animationFrame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      gl.deleteBuffer(positionBuffer);
      gl.deleteBuffer(sizeBuffer);
      gl.deleteBuffer(phaseBuffer);
      gl.deleteBuffer(tintBuffer);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-particles" width="960" height="760" role="img" aria-label="A glowing purple particle sculpture morphs through five technology-inspired forms." />;
}
