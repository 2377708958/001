import React, { useEffect, useRef } from 'react';
import './Grainient.css';

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return [1, 1, 1];
  return [
    parseInt(result[1], 16) / 255,
    parseInt(result[2], 16) / 255,
    parseInt(result[3], 16) / 255,
  ];
};

const vertexShader = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragmentShader = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform float uTimeSpeed;
uniform float uColorBalance;
uniform float uWarpStrength;
uniform float uWarpFrequency;
uniform float uWarpSpeed;
uniform float uWarpAmplitude;
uniform float uBlendAngle;
uniform float uBlendSoftness;
uniform float uRotationAmount;
uniform float uNoiseScale;
uniform float uGrainAmount;
uniform float uGrainScale;
uniform float uGrainAnimated;
uniform float uContrast;
uniform float uGamma;
uniform float uSaturation;
uniform vec2 uCenterOffset;
uniform float uZoom;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
out vec4 fragColor;

#define S(a,b,t) smoothstep(a,b,t)

mat2 Rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(2127.1, 81.17)), dot(p, vec2(1269.5, 283.37)));
  return fract(sin(p) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  float n = mix(
    mix(dot(-1.0 + 2.0 * hash(i + vec2(0.0)), f), dot(-1.0 + 2.0 * hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(-1.0 + 2.0 * hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(-1.0 + 2.0 * hash(i + vec2(1.0)), f - vec2(1.0)), u.x),
    u.y
  );
  return 0.5 + 0.5 * n;
}

void main() {
  float t = iTime * uTimeSpeed;
  vec2 uv = gl_FragCoord.xy / iResolution.xy;
  float ratio = iResolution.x / iResolution.y;
  vec2 tuv = uv - 0.5 + uCenterOffset;
  tuv /= max(uZoom, 0.001);

  float degree = noise(vec2(t * 0.1, tuv.x * tuv.y) * uNoiseScale);
  tuv.y *= 1.0 / ratio;
  tuv *= Rot(radians((degree - 0.5) * uRotationAmount + 180.0));
  tuv.y *= ratio;

  float frequency = uWarpFrequency;
  float ws = max(uWarpStrength, 0.001);
  float amplitude = uWarpAmplitude / ws;
  float warpTime = t * uWarpSpeed;
  tuv.x += sin(tuv.y * frequency + warpTime) / amplitude;
  tuv.y += sin(tuv.x * (frequency * 1.5) + warpTime) / (amplitude * 0.5);

  float b = uColorBalance;
  float s = max(uBlendSoftness, 0.0);
  mat2 blendRot = Rot(radians(uBlendAngle));
  float blendX = (tuv * blendRot).x;
  float edge0 = -0.3 - b - s;
  float edge1 = 0.2 - b + s;
  float v0 = 0.5 - b + s;
  float v1 = -0.3 - b - s;
  vec3 layer1 = mix(uColor3, uColor2, S(edge0, edge1, blendX));
  vec3 layer2 = mix(uColor2, uColor1, S(edge0, edge1, blendX));
  vec3 col = mix(layer1, layer2, S(v0, v1, tuv.y));

  vec2 grainUv = uv * max(uGrainScale, 0.001);
  if (uGrainAnimated > 0.5) grainUv += vec2(iTime * 0.05);
  float grain = fract(sin(dot(grainUv, vec2(12.9898, 78.233))) * 43758.5453);
  col += (grain - 0.5) * uGrainAmount;
  col = (col - 0.5) * uContrast + 0.5;
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, uSaturation);
  col = pow(max(col, 0.0), vec3(1.0 / max(uGamma, 0.001)));
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const defaults = {
  timeSpeed: 0.25,
  colorBalance: 0.0,
  warpStrength: 1.0,
  warpFrequency: 5.0,
  warpSpeed: 2.0,
  warpAmplitude: 45.0,
  blendAngle: 0.0,
  blendSoftness: 0.2,
  rotationAmount: 500.0,
  noiseScale: 2.0,
  grainAmount: 0.1,
  grainScale: 2.0,
  grainAnimated: false,
  contrast: 1.5,
  gamma: 1.0,
  saturation: 1.0,
  centerX: 0.0,
  centerY: 0.0,
  zoom: 0.9,
  color1: '#000000',
  color2: '#154443',
  color3: '#648788',
};

const uniformNames = [
  'iResolution', 'iTime', 'uTimeSpeed', 'uColorBalance', 'uWarpStrength',
  'uWarpFrequency', 'uWarpSpeed', 'uWarpAmplitude', 'uBlendAngle',
  'uBlendSoftness', 'uRotationAmount', 'uNoiseScale', 'uGrainAmount',
  'uGrainScale', 'uGrainAnimated', 'uContrast', 'uGamma', 'uSaturation',
  'uCenterOffset', 'uZoom', 'uColor1', 'uColor2', 'uColor3',
];

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || 'Grainient shader compilation failed');
  }
  return shader;
}

function createProgram(gl) {
  const program = gl.createProgram();
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexShader);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(message || 'Grainient program linking failed');
  }
  return program;
}

function setUniforms(gl, locations, values) {
  gl.uniform2f(locations.iResolution, values.width, values.height);
  gl.uniform1f(locations.iTime, values.time);
  gl.uniform1f(locations.uTimeSpeed, values.timeSpeed);
  gl.uniform1f(locations.uColorBalance, values.colorBalance);
  gl.uniform1f(locations.uWarpStrength, values.warpStrength);
  gl.uniform1f(locations.uWarpFrequency, values.warpFrequency);
  gl.uniform1f(locations.uWarpSpeed, values.warpSpeed);
  gl.uniform1f(locations.uWarpAmplitude, values.warpAmplitude);
  gl.uniform1f(locations.uBlendAngle, values.blendAngle);
  gl.uniform1f(locations.uBlendSoftness, values.blendSoftness);
  gl.uniform1f(locations.uRotationAmount, values.rotationAmount);
  gl.uniform1f(locations.uNoiseScale, values.noiseScale);
  gl.uniform1f(locations.uGrainAmount, values.grainAmount);
  gl.uniform1f(locations.uGrainScale, values.grainScale);
  gl.uniform1f(locations.uGrainAnimated, values.grainAnimated ? 1 : 0);
  gl.uniform1f(locations.uContrast, values.contrast);
  gl.uniform1f(locations.uGamma, values.gamma);
  gl.uniform1f(locations.uSaturation, values.saturation);
  gl.uniform2f(locations.uCenterOffset, values.centerX, values.centerY);
  gl.uniform1f(locations.uZoom, values.zoom);
  gl.uniform3fv(locations.uColor1, hexToRgb(values.color1));
  gl.uniform3fv(locations.uColor2, hexToRgb(values.color2));
  gl.uniform3fv(locations.uColor3, hexToRgb(values.color3));
}

export default function Grainient(inputProps) {
  const props = { ...defaults, ...inputProps };
  const containerRef = useRef(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false });
    if (!gl) {
      container.classList.add('grainient-fallback');
      return undefined;
    }

    let program;
    let buffer;
    let locations;
    try {
      program = createProgram(gl);
      locations = Object.fromEntries(uniformNames.map((name) => [name, gl.getUniformLocation(program, name)]));
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.useProgram(program);
      const position = gl.getAttribLocation(program, 'position');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    } catch (error) {
      container.classList.add('grainient-fallback');
      return undefined;
    }

    container.appendChild(canvas);
    const isCompactViewport = window.matchMedia('(max-width: 720px)').matches;
    const dpr = isCompactViewport ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    const maxBufferWidth = isCompactViewport ? 720 : 1920;
    const maxBufferHeight = isCompactViewport ? 1600 : 2200;
    const frameInterval = isCompactViewport ? 1000 / 30 : 0;
    let width = 1;
    let height = 1;
    let frame = 0;
    let lastRenderedAt = 0;
    let isVisible = true;
    let isPageVisible = !document.hidden;
    const startedAt = performance.now();

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const rawWidth = Math.max(1, rect.width * dpr);
      const rawHeight = Math.max(1, rect.height * dpr);
      const renderScale = Math.min(1, maxBufferWidth / rawWidth, maxBufferHeight / rawHeight);
      width = Math.max(1, Math.floor(rawWidth * renderScale));
      height = Math.max(1, Math.floor(rawHeight * renderScale));
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${Math.max(1, Math.floor(rect.width))}px`;
      canvas.style.height = `${Math.max(1, Math.floor(rect.height))}px`;
      gl.viewport(0, 0, width, height);
    };

    const render = (now) => {
      gl.useProgram(program);
      setUniforms(gl, locations, { ...propsRef.current, width, height, time: (now - startedAt) * 0.001 });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now) => {
      if (!frameInterval || now - lastRenderedAt >= frameInterval) {
        render(now);
        lastRenderedAt = now;
      }
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (isVisible && isPageVisible && frame === 0) frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) start(); else stop();
    }, { threshold: 0 });
    const onVisibility = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) start(); else stop();
    };

    resizeObserver.observe(container);
    visibilityObserver.observe(container);
    document.addEventListener('visibilitychange', onVisibility);
    resize();
    render(performance.now());
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      canvas.remove();
    };
  }, []);

  return <div ref={containerRef} className={`grainient-container ${props.className || ''}`.trim()} aria-hidden="true" />;
}
