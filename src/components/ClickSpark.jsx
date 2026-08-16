import React, { useCallback, useEffect, useRef } from 'react';
import './ClickSpark.css';

const easingFunctions = {
  linear: (value) => value,
  'ease-in': (value) => value * value,
  'ease-in-out': (value) => (value < 0.5 ? 2 * value * value : -1 + (4 - 2 * value) * value),
  'ease-out': (value) => value * (2 - value),
};

export default function ClickSpark({
  sparkColor = '#59d8d0',
  sparkSize = 9,
  sparkRadius = 24,
  sparkCount = 8,
  duration = 520,
  easing = 'ease-out',
  extraScale = 1.1,
  children,
}) {
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);
  const animationRef = useRef(0);
  const ease = easingFunctions[easing] || easingFunctions['ease-out'];

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const compact = window.matchMedia('(max-width: 720px)').matches;
    const dpr = compact ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
    canvas.dataset.dpr = String(dpr);
  }, []);

  const draw = useCallback((timestamp) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    const dpr = Number(canvas.dataset.dpr || 1);
    context.clearRect(0, 0, canvas.width, canvas.height);

    sparksRef.current = sparksRef.current.filter((spark) => {
      const progress = Math.min(1, (timestamp - spark.startTime) / duration);
      if (progress >= 1) return false;
      const eased = ease(progress);
      const distance = eased * sparkRadius * extraScale * spark.scale;
      const lineLength = sparkSize * (1 - eased) * spark.scale;
      const x1 = (spark.x + distance * Math.cos(spark.angle)) * dpr;
      const y1 = (spark.y + distance * Math.sin(spark.angle)) * dpr;
      const x2 = (spark.x + (distance + lineLength) * Math.cos(spark.angle)) * dpr;
      const y2 = (spark.y + (distance + lineLength) * Math.sin(spark.angle)) * dpr;

      context.globalAlpha = 1 - progress;
      context.strokeStyle = sparkColor;
      context.lineWidth = Math.max(1, 1.5 * dpr * spark.scale);
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
      context.stroke();
      return true;
    });

    context.globalAlpha = 1;
    if (sparksRef.current.length) animationRef.current = requestAnimationFrame(draw);
    else animationRef.current = 0;
  }, [duration, ease, extraScale, sparkColor, sparkRadius, sparkSize]);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationRef.current);
    };
  }, [resizeCanvas]);

  const createSpark = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const now = performance.now();
    const touchScale = event.pointerType === 'touch' ? 0.86 : 1;
    const angleOffset = Math.PI / sparkCount;
    const newSparks = Array.from({ length: sparkCount }, (_, index) => ({
      x: event.clientX,
      y: event.clientY,
      angle: angleOffset + (Math.PI * 2 * index) / sparkCount,
      startTime: now,
      scale: touchScale,
    }));
    sparksRef.current.push(...newSparks);
    if (!animationRef.current) animationRef.current = requestAnimationFrame(draw);
  };

  return (
    <div className="click-spark-root" onPointerDown={createSpark}>
      <canvas ref={canvasRef} className="click-spark-canvas" aria-hidden="true" />
      {children}
    </div>
  );
}
