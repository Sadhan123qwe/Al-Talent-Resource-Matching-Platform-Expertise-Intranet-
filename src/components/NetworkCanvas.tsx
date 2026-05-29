import React from 'react';

interface NetworkCanvasProps {
  id?: string;
  opacity?: number;
  connectionDistance?: number;
}

export default function NetworkCanvas({ id = 'network-canvas', opacity = 0.35, connectionDistance = 130 }: NetworkCanvasProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Aurora color palette for particles
    const colors = [
      'rgba(124, 58, 237,',   // violet
      'rgba(16, 185, 129,',   // emerald
      'rgba(167, 139, 250,',  // aurora lavender
      'rgba(6, 255, 165,',    // neon pulse
      'rgba(20, 184, 166,',   // teal
    ];

    interface Particle {
      x: number; y: number;
      vx: number; vy: number;
      r: number;
      color: string;
      pulsePhase: number;
      pulseSpeed: number;
    }

    const particles: Particle[] = Array.from({ length: 70 }, () => ({
      x: Math.random() * (canvas.width || 800),
      y: Math.random() * (canvas.height || 600),
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      r: Math.random() * 2.5 + 1,
      color: colors[Math.floor(Math.random() * colors.length)],
      pulsePhase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.02 + Math.random() * 0.03,
    }));

    // Data stream particles
    const streams: { x: number; y: number; vy: number; opacity: number; color: string }[] = 
      Array.from({ length: 15 }, () => ({
        x: Math.random() * (canvas.width || 800),
        y: Math.random() * (canvas.height || 600),
        vy: 0.8 + Math.random() * 1.5,
        opacity: Math.random(),
        color: Math.random() > 0.5 ? 'rgba(16, 185, 129,' : 'rgba(124, 58, 237,',
      }));

    let frame = 0;

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw data streams
      streams.forEach(s => {
        s.y += s.vy;
        s.opacity -= 0.003;
        if (s.y > canvas.height || s.opacity <= 0) {
          s.y = -10;
          s.x = Math.random() * canvas.width;
          s.opacity = Math.random() * 0.6 + 0.2;
        }
        ctx.save();
        ctx.globalAlpha = s.opacity * opacity * 0.5;
        ctx.fillStyle = s.color + '0.8)';
        ctx.fillRect(s.x, s.y, 1.5, 8);
        ctx.restore();
      });

      // Update & draw particles
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.pulsePhase += p.pulseSpeed;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        const pulse = 0.6 + 0.4 * Math.sin(p.pulsePhase);

        // Node glow
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        grd.addColorStop(0, p.color + (opacity * pulse) + ')');
        grd.addColorStop(1, p.color + '0)');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // Node core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
        ctx.fillStyle = p.color + (opacity * 0.9) + ')';
        ctx.fill();

        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDistance) {
            const alpha = (1 - dist / connectionDistance) * opacity * 0.5;

            // Gradient line between different colored nodes for aurora effect
            const grad = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
            grad.addColorStop(0, p.color + alpha + ')');
            grad.addColorStop(1, q.color + alpha + ')');

            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 0.8;
            ctx.stroke();

            // Animated data pulse along connections
            if (frame % 90 === i % 90) {
              const t = (frame % 60) / 60;
              const px = p.x + (q.x - p.x) * t;
              const py = p.y + (q.y - p.y) * t;
              ctx.beginPath();
              ctx.arc(px, py, 1.5, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(6, 255, 165, 0.8)';
              ctx.fill();
            }
          }
        }
      });

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [opacity, connectionDistance]);

  return (
    <canvas
      ref={canvasRef}
      id={id}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity }}
    />
  );
}
