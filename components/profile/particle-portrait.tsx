'use client';

import { useEffect, useRef } from 'react';

/** A light avatar made from a photo: sampled dots drift gently. Paused when off screen. */
export function ParticlePortrait({ photo, size = 168 }: { photo: string; size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * ratio;
    canvas.height = size * ratio;
    context.scale(ratio, ratio);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let visible = true;
    const particles: { x: number; y: number; r: number; g: number; b: number; phase: number; drift: number }[] = [];

    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      const sampler = document.createElement('canvas');
      const sampleSize = 64;
      sampler.width = sampleSize;
      sampler.height = sampleSize;
      const samplerContext = sampler.getContext('2d');
      if (!samplerContext) return;
      const side = Math.min(image.width, image.height);
      samplerContext.drawImage(
        image,
        (image.width - side) / 2,
        (image.height - side) / 2,
        side,
        side,
        0,
        0,
        sampleSize,
        sampleSize,
      );
      const { data } = samplerContext.getImageData(0, 0, sampleSize, sampleSize);
      const step = 2;
      for (let y = 0; y < sampleSize; y += step) {
        for (let x = 0; x < sampleSize; x += step) {
          const index = (y * sampleSize + x) * 4;
          const luminance = (data[index] + data[index + 1] + data[index + 2]) / 3;
          if (luminance < 26) continue;
          particles.push({
            x: (x / sampleSize) * size,
            y: (y / sampleSize) * size,
            r: data[index],
            g: data[index + 1],
            b: data[index + 2],
            phase: Math.random() * Math.PI * 2,
            drift: 0.5 + Math.random(),
          });
        }
      }
      draw(0);
    };
    image.src = photo;

    const draw = (time: number) => {
      context.clearRect(0, 0, size, size);
      particles.forEach((particle) => {
        const wobbleX = Math.sin(time * 0.0008 * particle.drift + particle.phase) * (reduce ? 0 : 1.4);
        const wobbleY = Math.cos(time * 0.001 * particle.drift + particle.phase) * (reduce ? 0 : 1.4);
        context.fillStyle = `rgba(${particle.r}, ${particle.g}, ${particle.b}, 0.92)`;
        context.beginPath();
        context.arc(particle.x + wobbleX, particle.y + wobbleY, 1.35, 0, Math.PI * 2);
        context.fill();
      });
    };

    const loop = (time: number) => {
      if (!visible) return;
      draw(time);
      frame = requestAnimationFrame(loop);
    };
    if (!reduce) frame = requestAnimationFrame(loop);

    const observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && !reduce) frame = requestAnimationFrame(loop);
      else cancelAnimationFrame(frame);
    });
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [photo, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size, borderRadius: '50%', background: 'color-mix(in srgb, var(--line) 28%, transparent)' }}
      role="img"
      aria-label="A soft particle portrait made from your photo"
    />
  );
}
