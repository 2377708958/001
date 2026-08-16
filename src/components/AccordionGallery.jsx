import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import BorderGlow from './BorderGlow';
import './AccordionGallery.css';

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function AccordionGallery({
  items,
  defaultIndex = 1,
  accentColor = '#fff1c2',
  overlayColor = '#03090d',
  textColor = '#ffffff',
  height = 500,
  gap = 12,
  radius = 10,
  expandRatio = 0.52,
  parallax = 0.5,
  tilt = 4,
  grayscale = true,
  glowProps = {},
  onItemOpen,
  className = '',
}) {
  const count = items.length;
  const initialIndex = clamp(defaultIndex, 0, Math.max(count - 1, 0));
  const [active, setActive] = useState(initialIndex);
  const [isAnimating, setIsAnimating] = useState(false);
  const pointerStartedOnActive = useRef(false);
  const animationTimer = useRef(null);
  const mobileCollapsedHeight = 82;
  const mobileExpandedHeight = 280;
  const mobileGap = 10;
  const mobileTotalHeight = mobileExpandedHeight
    + Math.max(count - 1, 0) * mobileCollapsedHeight
    + Math.max(count - 1, 0) * mobileGap;
  const grow = useMemo(() => {
    const ratio = clamp(expandRatio, 0.2, 0.9);
    return count > 1 ? (ratio * (count - 1)) / (1 - ratio) : 1;
  }, [count, expandRatio]);

  useEffect(() => () => window.clearTimeout(animationTimer.current), []);

  const activate = (index) => {
    if (index === active) return;
    setIsAnimating(true);
    setActive(index);
    window.clearTimeout(animationTimer.current);
    animationTimer.current = window.setTimeout(() => setIsAnimating(false), 460);
  };

  const handleClick = (index) => {
    if (index !== active || !pointerStartedOnActive.current) {
      activate(index);
      pointerStartedOnActive.current = false;
      return;
    }
    pointerStartedOnActive.current = false;
    onItemOpen?.(index);
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      activate((index + 1) % count);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      activate((index - 1 + count) % count);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (index === active) onItemOpen?.(index);
      else activate(index);
    }
  };

  return (
    <div
      className={`accordion-gallery${isAnimating ? ' accordion-gallery--animating' : ''} ${className}`.trim()}
      style={{
        '--ag-accent': accentColor,
        '--ag-overlay': overlayColor,
        '--ag-text': textColor,
        '--ag-gap': `${gap}px`,
        '--ag-radius': `${radius}px`,
        '--ag-height': `${height}px`,
        '--ag-mobile-total': `${mobileTotalHeight}px`,
      }}
      role="list"
      aria-label="视频制作过程图片画廊"
    >
      {items.map((item, index) => {
        const isActive = index === active;
        const distance = clamp(active - index, -1.5, 1.5);
        const shift = distance * parallax * 16;
        const rotation = isActive ? 0 : index < active ? tilt : -tilt;
        const mobileY = index * (mobileCollapsedHeight + mobileGap)
          + (index > active ? mobileExpandedHeight - mobileCollapsedHeight : 0);

        return (
          <BorderGlow
            {...glowProps}
            as="figure"
            borderRadius={radius}
            className={`ag-panel${isActive ? ' ag-panel--active' : ''}`}
            key={item.title || item.label || index}
            style={{
              '--ag-grow': isActive ? grow : 1,
              '--ag-shift': `${shift}px`,
              '--ag-rotation': `${rotation}deg`,
              '--ag-gray': grayscale && !isActive ? 1 : 0,
              '--ag-dim': isActive ? 0.06 : 0.38,
              '--ag-mobile-y': `${mobileY}px`,
              '--ag-mobile-panel-height': `${isActive ? mobileExpandedHeight : mobileCollapsedHeight}px`,
            }}
            onPointerEnter={(event) => {
              const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
              if (supportsHover && event.pointerType === 'mouse') activate(index);
            }}
          >
            <button
              className="ag-panel__button"
              type="button"
              onPointerDown={() => { pointerStartedOnActive.current = index === active; }}
              onClick={() => handleClick(index)}
              onFocus={() => activate(index)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              aria-current={isActive ? 'true' : undefined}
              aria-label={`${isActive ? '放大查看' : '展开'}${item.title || item.label}`}
            >
              <span className="ag-panel__clip">
                <span className="ag-panel__media">
                  <img src={item.image} alt={item.alt || item.title || item.label || ''} draggable="false" />
                </span>
                <span className="ag-panel__overlay" aria-hidden="true" />
                <Maximize2 className="ag-panel__expand" size={18} aria-hidden="true" />
                <span className="ag-panel__caption">
                  <span className="ag-panel__bar" aria-hidden="true" />
                  <span className="ag-panel__copy">
                    <small>{item.label}</small>
                    <strong>{item.title}</strong>
                  </span>
                  <span className="ag-panel__index">0{index + 1}</span>
                </span>
              </span>
            </button>
          </BorderGlow>
        );
      })}
    </div>
  );
}

export default AccordionGallery;
