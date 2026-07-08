import React, { useEffect, useRef, useState } from 'react';

export interface WavesProps {
  lineColor?: string;
  backgroundColor?: string;
  waveSpeedX?: number;
  waveSpeedY?: number;
  waveAmpX?: number;
  waveAmpY?: number;
  friction?: number;
  tension?: number;
  maxCursorMove?: number;
  xGap?: number;
  yGap?: number;
}

interface Point {
  x: number; // rest X
  y: number; // rest Y
  cx: number; // current X
  cy: number; // current Y
  vx: number; // velocity X
  vy: number; // velocity Y
}

export default function Waves({
  lineColor = '#EAB308',
  backgroundColor = '#F97316',
  waveSpeedX = 0.03,
  waveSpeedY = 0.03,
  waveAmpX = 25,
  waveAmpY = 25,
  friction = 0.62,
  tension = 0.02,
  maxCursorMove = 80,
  xGap = 6,
  yGap = 18,
}: WavesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track mouse coordinates
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = 0;
    let height = 0;
    let points: Point[][] = [];
    let time = 0;

    const initGrid = (w: number, h: number) => {
      const cols = Math.ceil(w / xGap) + 2;
      const rows = Math.ceil(h / yGap) + 2;
      const grid: Point[][] = [];

      for (let r = 0; r < rows; r++) {
        const rowPoints: Point[] = [];
        for (let c = 0; c < cols; c++) {
          const x = (c - 0.5) * xGap;
          const y = (r - 0.5) * yGap;
          rowPoints.push({
            x,
            y,
            cx: x,
            cy: y,
            vx: 0,
            vy: 0,
          });
        }
        grid.push(rowPoints);
      }
      points = grid;
    };

    const handleResize = () => {
      if (!canvas || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.scale(dpr, dpr);
      initGrid(width, height);
    };

    handleResize();

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    const render = () => {
      if (!ctx || width === 0 || height === 0) return;

      // Fill background
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, width, height);

      time += 0.05;

      const mouse = mouseRef.current;

      // Update points physics
      for (let r = 0; r < points.length; r++) {
        for (let c = 0; c < points[r].length; c++) {
          const p = points[r][c];

          // Compute target position including background wave
          const ambientX = Math.sin(time * waveSpeedX * 15 + r * 0.15 + c * 0.08) * waveAmpX;
          const ambientY = Math.cos(time * waveSpeedY * 15 + c * 0.15 + r * 0.08) * waveAmpY;
          const targetX = p.x + ambientX;
          const targetY = p.y + ambientY;

          // Spring physics pull to target
          const dx = targetX - p.cx;
          const dy = targetY - p.cy;
          const ax = dx * tension;
          const ay = dy * tension;

          p.vx = (p.vx + ax) * friction;
          p.vy = (p.vy + ay) * friction;

          // Mouse interaction (push away)
          if (mouse.active) {
            const mx = mouse.x;
            const my = mouse.y;
            const rx = p.cx - mx;
            const ry = p.cy - my;
            const dist = Math.sqrt(rx * rx + ry * ry);

            if (dist < maxCursorMove && dist > 0) {
              const force = (maxCursorMove - dist) / maxCursorMove;
              // Push velocity away from mouse
              p.vx += (rx / dist) * force * 5;
              p.vy += (ry / dist) * force * 5;
            }
          }

          p.cx += p.vx;
          p.cy += p.vy;
        }
      }

      // Draw horizontal waves
      ctx.beginPath();
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1.2;

      for (let r = 0; r < points.length; r++) {
        const row = points[r];
        if (row.length === 0) continue;
        ctx.moveTo(row[0].cx, row[0].cy);
        for (let c = 1; c < row.length; c++) {
          ctx.lineTo(row[c].cx, row[c].cy);
        }
      }
      ctx.stroke();

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
    };
  }, [
    lineColor,
    backgroundColor,
    waveSpeedX,
    waveSpeedY,
    waveAmpX,
    waveAmpY,
    friction,
    tension,
    maxCursorMove,
    xGap,
    yGap,
  ]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden select-none"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <canvas
        ref={canvasRef}
        className="block pointer-events-none"
      />
    </div>
  );
}
