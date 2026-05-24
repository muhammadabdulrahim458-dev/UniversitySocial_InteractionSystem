// components/network-background.jsx
"use client";

import React, { useEffect, useRef } from "react";

const ICON_PATHS = {
  hat: "M2 10 L12 5 L22 10 L12 15 Z M12 15 V20 M17 12.5 V17.5",
  book: "M4 19.5 A2.5 2.5 0 0 1 6.5 17 H20 M4 4.5 A2.5 2.5 0 0 1 6.5 2 H20 V22 H6.5 A2.5 2.5 0 0 1 4 19.5 Z",
  user: "M19 21 v-2 a4 4 0 0 0-4-4 H9 a4 4 0 0 0-4 4 v2 M12 11 a4 4 0 1 0 0-8 4 4 0 0 0 0 8 z",
};

export function NetworkBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let animationFrameId;

    const mouse = {
      x: 0,
      y: 0,
      radius: 180,
    };

    let nodes = [];

    const nodeCount = window.innerWidth < 768 ? 45 : 110;

    const connectionDistance = 140;

    const pathObjects = Object.values(ICON_PATHS).map(
      (pathStr) => new Path2D(pathStr),
    );

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const createGradient = () => {
      const gradient = ctx.createLinearGradient(
        0,
        0,
        canvas.width,
        canvas.height,
      );

      gradient.addColorStop(0, "rgba(139, 92, 246, 0.12)");
      gradient.addColorStop(0.5, "rgba(59, 130, 246, 0.08)");
      gradient.addColorStop(1, "rgba(236, 72, 153, 0.08)");

      return gradient;
    };

    const initNodes = () => {
      nodes = [];

      for (let i = 0; i < nodeCount; i++) {
        const hasIcon = Math.random() < 0.25;

        const randomIconPath =
          pathObjects[Math.floor(Math.random() * pathObjects.length)];

        nodes.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,

          vx: (Math.random() - 0.5) * 0.7,
          vy: (Math.random() - 0.5) * 0.7,

          radius: hasIcon ? 12 : Math.random() * 2 + 1.5,

          iconPath: hasIcon ? randomIconPath : undefined,

          pulse: Math.random() * Math.PI * 2,
        });
      }
    };

    const drawGlow = (x, y, radius, color) => {
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);

      glow.addColorStop(0, color);
      glow.addColorStop(1, "transparent");

      ctx.fillStyle = glow;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = createGradient();
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const isDark = document.documentElement.classList.contains("dark");

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        node.x += node.vx;
        node.y += node.vy;

        node.pulse += 0.02;

        if (node.x < 0 || node.x > canvas.width) node.vx *= -1;

        if (node.y < 0 || node.y > canvas.height) node.vy *= -1;

        const dxMouse = mouse.x - node.x;
        const dyMouse = mouse.y - node.y;

        const mouseDistance = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

        if (mouseDistance < mouse.radius) {
          const angle = Math.atan2(dyMouse, dxMouse);

          node.x -= Math.cos(angle) * 0.8;
          node.y -= Math.sin(angle) * 0.8;
        }

        const pulseSize = Math.sin(node.pulse) * 1.5;

        if (!node.iconPath) {
          drawGlow(
            node.x,
            node.y,
            18 + pulseSize,
            isDark ? "rgba(168, 85, 247, 0.15)" : "rgba(139, 92, 246, 0.12)",
          );

          ctx.beginPath();

          ctx.fillStyle = isDark
            ? "rgba(255,255,255,0.8)"
            : "rgba(99,102,241,0.7)";

          ctx.arc(
            node.x,
            node.y,
            node.radius + pulseSize * 0.2,
            0,
            Math.PI * 2,
          );

          ctx.fill();
        } else {
          drawGlow(
            node.x,
            node.y,
            35,
            isDark ? "rgba(59,130,246,0.10)" : "rgba(139,92,246,0.08)",
          );

          ctx.save();

          ctx.translate(node.x - 8, node.y - 8);

          const scale = 0.85 + Math.sin(node.pulse) * 0.03;

          ctx.scale(scale, scale);

          ctx.lineWidth = 1.6;

          ctx.strokeStyle = isDark
            ? "rgba(255,255,255,0.55)"
            : "rgba(79,70,229,0.5)";

          ctx.stroke(node.iconPath);

          ctx.restore();
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;

          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < connectionDistance) {
            const opacity = 1 - distance / connectionDistance;

            ctx.beginPath();

            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);

            ctx.lineWidth = 1;

            ctx.strokeStyle = isDark
              ? `rgba(255,255,255,${opacity * 0.12})`
              : `rgba(99,102,241,${opacity * 0.12})`;

            ctx.stroke();
          }
        }
      }

      drawGlow(
        mouse.x,
        mouse.y,
        120,
        isDark ? "rgba(139,92,246,0.06)" : "rgba(99,102,241,0.06)",
      );

      animationFrameId = requestAnimationFrame(animate);
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    window.addEventListener("resize", resizeCanvas);

    window.addEventListener("mousemove", handleMouseMove);

    resizeCanvas();
    initNodes();
    animate();

    return () => {
      window.removeEventListener("resize", resizeCanvas);

      window.removeEventListener("mousemove", handleMouseMove);

      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 -z-10 h-full w-full pointer-events-none"
    />
  );
}
