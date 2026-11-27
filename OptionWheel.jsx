import React, { useCallback, useEffect, useRef, useState } from 'react';
import './OptionWheel.css';

const OptionWheel = ({
  items,
  defaultSelected = 0,
  onChange,
  textColor = '#8a7a6c',
  activeColor = '#8a4518',
  side = 'left',
  fontSize = 1.2,
  spacing = 1.45,
  curve = 0.9,
  tilt = 7,
  blur = 0.45,
  fade = 0.18,
  minOpacity = 0.2,
  smoothing = 220,
  inset = 24,
  loop = false,
  draggable = true,
  className = ''
}) => {
  const rootRef = useRef(null);
  const itemRefs = useRef([]);
  const positionRef = useRef(defaultSelected);
  const targetRef = useRef(defaultSelected);
  const animationRef = useRef(null);
  const lastFrameRef = useRef(0);
  const changeRef = useRef(onChange);
  const selectedRef = useRef(defaultSelected);
  const wheelTimerRef = useRef(null);
  const dragRef = useRef(null);
  const dragMovedRef = useRef(false);
  const [selectedIndex, setSelectedIndex] = useState(defaultSelected);
  const [isDragging, setIsDragging] = useState(false);

  changeRef.current = onChange;

  const runFrame = useCallback((now) => {
    const elapsed = Math.min((now - lastFrameRef.current) / 1000, 0.05);
    lastFrameRef.current = now;
    const rowHeight = Math.max(fontSize * spacing * 16, 1);
    const easing = 1 - Math.exp(-elapsed / (Math.max(smoothing, 1) / 1000));
    const current = positionRef.current;
    const target = targetRef.current;
    let next = current + (target - current) * easing;
    const settled = Math.abs(target - next) < 0.001;
    if (settled) next = target;
    positionRef.current = next;

    const mirror = side === 'right' ? -1 : 1;
    const tiltRadians = (tilt * Math.PI) / 180;
    const radius = tiltRadians > 0.0005 ? rowHeight / tiltRadians : 0;

    itemRefs.current.forEach((element, index) => {
      if (!element) return;
      let distance = index - next;
      if (loop && items.length > 1) {
        distance = ((distance % items.length) + items.length) % items.length;
        if (distance > items.length / 2) distance -= items.length;
      }

      const absoluteDistance = Math.abs(distance);
      let x = 0;
      let y = distance * rowHeight;
      let rotation = 0;
      if (radius > 0) {
        const angle = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, distance * tiltRadians));
        y = radius * Math.sin(angle);
        x = -mirror * radius * (1 - Math.cos(angle)) * curve;
        rotation = mirror * angle * (180 / Math.PI);
      }

      element.style.transform = `translate(${x.toFixed(2)}px, calc(${y.toFixed(2)}px - 50%)) rotate(${rotation.toFixed(3)}deg)`;
      element.style.opacity = String(Math.max(minOpacity, 1 - absoluteDistance * fade));
      element.style.filter = blur > 0 ? `blur(${(absoluteDistance * blur).toFixed(2)}px)` : 'none';
      element.style.setProperty('--option-wheel-progress', Math.max(0, 1 - Math.min(absoluteDistance, 1)).toFixed(4));
    });

    animationRef.current = settled ? null : window.requestAnimationFrame(runFrame);
  }, [blur, curve, fade, fontSize, items.length, loop, minOpacity, side, smoothing, spacing, tilt]);

  const startAnimation = useCallback(() => {
    if (animationRef.current !== null) window.cancelAnimationFrame(animationRef.current);
    lastFrameRef.current = performance.now();
    animationRef.current = window.requestAnimationFrame(runFrame);
  }, [runFrame]);

  const setTarget = useCallback((value, snap) => {
    let nextTarget = value;
    if (!loop) nextTarget = Math.min(Math.max(nextTarget, 0), Math.max(items.length - 1, 0));
    if (snap) nextTarget = Math.round(nextTarget);
    targetRef.current = nextTarget;

    const nextIndex = ((Math.round(nextTarget) % items.length) + items.length) % items.length;
    if (nextIndex !== selectedRef.current) {
      selectedRef.current = nextIndex;
      setSelectedIndex(nextIndex);
      changeRef.current?.(nextIndex, items[nextIndex]);
    }

    startAnimation();
  }, [items, loop, startAnimation]);

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const handleWheel = (event) => {
      event.preventDefault();
      const rowHeight = Math.max(fontSize * spacing * 16, 1);
      const delta = event.deltaMode === 1 ? event.deltaY * 24 : event.deltaY;
      setTarget(targetRef.current + Math.max(-1, Math.min(1, delta / rowHeight)), false);
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = window.setTimeout(() => setTarget(targetRef.current, true), 140);
    };
    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      element.removeEventListener('wheel', handleWheel);
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    };
  }, [fontSize, setTarget, spacing]);

  const handlePointerDown = useCallback((event) => {
    if (!draggable || event.button !== 0) return;
    dragRef.current = { y: event.clientY, start: targetRef.current, pointerId: event.pointerId };
    dragMovedRef.current = false;
    setIsDragging(true);
  }, [draggable]);

  const handlePointerMove = useCallback((event) => {
    const drag = dragRef.current;
    if (!drag) return;
    const deltaY = event.clientY - drag.y;
    if (!dragMovedRef.current && Math.abs(deltaY) > 4) {
      dragMovedRef.current = true;
      rootRef.current?.setPointerCapture(drag.pointerId);
    }
    if (dragMovedRef.current) {
      const rowHeight = Math.max(fontSize * spacing * 16, 1);
      setTarget(drag.start - deltaY / rowHeight, false);
    }
  }, [fontSize, setTarget, spacing]);

  const handlePointerEnd = useCallback(() => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setIsDragging(false);
    if (dragMovedRef.current) setTarget(targetRef.current, true);
  }, [setTarget]);

  const handleItemClick = useCallback((index) => {
    if (dragMovedRef.current) return;
    let distance = index - (((targetRef.current % items.length) + items.length) % items.length);
    if (loop && items.length > 1) {
      if (distance > items.length / 2) distance -= items.length;
      else if (distance < -items.length / 2) distance += items.length;
    }
    setTarget(targetRef.current + distance, true);
  }, [items.length, loop, setTarget]);

  const handleKeyDown = useCallback((event) => {
    let delta = 0;
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') delta = -1;
    else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') delta = 1;
    if (!delta) return;
    event.preventDefault();
    setTarget(Math.round(targetRef.current) + delta, true);
  }, [setTarget]);

  useEffect(() => {
    setTarget(targetRef.current, false);
  }, [fontSize, items, setTarget, spacing]);

  useEffect(() => () => {
    if (animationRef.current !== null) window.cancelAnimationFrame(animationRef.current);
    if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
  }, []);

  return (
    <div
      ref={rootRef}
      role="listbox"
      tabIndex={0}
      aria-label="Frequently asked questions"
      className={`option-wheel${side === 'right' ? ' option-wheel--right' : ''}${isDragging ? ' option-wheel--dragging' : ''}${className ? ` ${className}` : ''}`}
      style={{
        '--option-wheel-text': textColor,
        '--option-wheel-active': activeColor,
        '--option-wheel-size': `${fontSize}rem`,
        '--option-wheel-inset': `${inset}px`
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
    >
      {items.map((label, index) => (
        <button
          key={`${label}-${index}`}
          ref={(element) => { itemRefs.current[index] = element; }}
          type="button"
          role="option"
          aria-selected={selectedIndex === index}
          className={`option-wheel__item${selectedIndex === index ? ' option-wheel__item--selected' : ''}`}
          onClick={() => handleItemClick(index)}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default OptionWheel;
