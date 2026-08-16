import React, { forwardRef, useCallback, useEffect, useRef } from 'react';
import './BorderGlow.css';

const GRADIENT_POSITIONS = ['80% 55%', '69% 34%', '8% 6%', '41% 38%', '86% 85%', '82% 18%', '51% 4%'];
const GRADIENT_KEYS = ['--gradient-one', '--gradient-two', '--gradient-three', '--gradient-four', '--gradient-five', '--gradient-six', '--gradient-seven'];
const COLOR_MAP = [0, 1, 2, 0, 1, 2, 1];

function parseHSL(value) {
  const match = value.match(/([\d.]+)\s*([\d.]+)%?\s*([\d.]+)%?/);
  if (!match) return { h: 176, s: 48, l: 58 };
  return { h: Number(match[1]), s: Number(match[2]), l: Number(match[3]) };
}

function buildGlowVars(glowColor, intensity) {
  const { h, s, l } = parseHSL(glowColor);
  const opacities = [100, 60, 50, 40, 30, 20, 10];
  const keys = ['', '-60', '-50', '-40', '-30', '-20', '-10'];

  return opacities.reduce((vars, opacity, index) => {
    vars[`--glow-color${keys[index]}`] = `hsl(${h}deg ${s}% ${l}% / ${Math.min(opacity * intensity, 100)}%)`;
    return vars;
  }, {});
}

function buildGradientVars(colors) {
  const palette = colors.length ? colors : ['#153f3d'];
  const vars = {};

  GRADIENT_KEYS.forEach((key, index) => {
    const color = palette[Math.min(COLOR_MAP[index], palette.length - 1)];
    vars[key] = `radial-gradient(at ${GRADIENT_POSITIONS[index]}, ${color} 0px, transparent 50%)`;
  });
  vars['--gradient-base'] = `linear-gradient(${palette[0]} 0 100%)`;
  vars['--glow-accent-one'] = palette[0];
  vars['--glow-accent-two'] = palette[Math.min(1, palette.length - 1)];
  vars['--glow-accent-three'] = palette[Math.min(2, palette.length - 1)];
  return vars;
}

function setForwardedRef(forwardedRef, value) {
  if (typeof forwardedRef === 'function') forwardedRef(value);
  else if (forwardedRef) forwardedRef.current = value;
}

const BorderGlow = forwardRef(function BorderGlow({
  as: Component = 'div',
  children,
  className = '',
  edgeSensitivity = 30,
  glowColor = '176 48 58',
  backgroundColor = 'transparent',
  borderRadius = 10,
  glowRadius = 28,
  glowIntensity = 0.65,
  coneSpread = 22,
  colors = ['#153f3d', '#58d8cf', '#b6ddd8'],
  fillOpacity = 0.18,
  onPointerMove,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
  style,
  ...rest
}, forwardedRef) {
  const cardRef = useRef(null);

  const assignRef = useCallback((node) => {
    cardRef.current = node;
    setForwardedRef(forwardedRef, node);
  }, [forwardedRef]);

  const updateGlow = useCallback((event) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const dx = x - cx;
    const dy = y - cy;
    const kx = dx === 0 ? Infinity : cx / Math.abs(dx);
    const ky = dy === 0 ? Infinity : cy / Math.abs(dy);
    const edge = Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (angle < 0) angle += 360;

    card.style.setProperty('--edge-proximity', (edge * 100).toFixed(3));
    card.style.setProperty('--cursor-angle', `${angle.toFixed(3)}deg`);
  }, []);

  const clearGlow = useCallback(() => {
    cardRef.current?.classList.remove('is-glow-active');
  }, []);

  useEffect(() => clearGlow, [clearGlow]);

  const handlePointerMove = (event) => {
    updateGlow(event);
    onPointerMove?.(event);
  };

  const handlePointerDown = (event) => {
    cardRef.current?.classList.add('is-glow-active');
    updateGlow(event);
    onPointerDown?.(event);
  };

  return (
    <Component
      ref={assignRef}
      className={`border-glow-card ${className}`.trim()}
      style={{
        '--card-bg': backgroundColor,
        '--edge-sensitivity': edgeSensitivity,
        '--border-radius': `${borderRadius}px`,
        '--glow-padding': `${glowRadius}px`,
        '--cone-spread': coneSpread,
        '--fill-opacity': fillOpacity,
        ...buildGlowVars(glowColor, glowIntensity),
        ...buildGradientVars(colors),
        ...style,
      }}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={(event) => { clearGlow(); onPointerUp?.(event); }}
      onPointerCancel={(event) => { clearGlow(); onPointerCancel?.(event); }}
      onPointerLeave={(event) => { clearGlow(); onPointerLeave?.(event); }}
      {...rest}
    >
      <span className="edge-light" aria-hidden="true" />
      {children}
    </Component>
  );
});

export default BorderGlow;
