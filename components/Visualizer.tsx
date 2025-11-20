import React, { useEffect, useRef } from 'react';

interface VisualizerProps {
  isPlaying: boolean;
}

export const Visualizer: React.FC<VisualizerProps> = ({ isPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bars = 30;
    const barWidth = canvas.width / bars;
    
    const draw = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#818cf8'; // Indigo-400

      for (let i = 0; i < bars; i++) {
        // Simulate frequency data with sine waves
        const height = isPlaying 
            ? Math.abs(Math.sin(time * 0.005 + i * 0.2)) * canvas.height * 0.8 + 5 
            : 5;
        
        const x = i * barWidth;
        const y = (canvas.height - height) / 2;
        
        // Rounded bar
        ctx.beginPath();
        ctx.roundRect(x + 1, y, barWidth - 2, height, 4);
        ctx.fill();
      }
      
      animationRef.current = requestAnimationFrame(draw);
    };

    animationRef.current = requestAnimationFrame(draw);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying]);

  return (
    <canvas 
        ref={canvasRef} 
        width={300} 
        height={60} 
        className="w-full h-16 rounded-lg bg-slate-900/50"
    />
  );
};