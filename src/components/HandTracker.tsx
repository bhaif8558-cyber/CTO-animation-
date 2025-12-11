import { useEffect, useRef } from 'react';

interface HandTrackerProps {
  onTensionChange: (value: number) => void;
  onClap: () => void;
}

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const HandTracker = ({ onTensionChange, onClap }: HandTrackerProps) => {
  const lastTapRef = useRef(0);
  const lastTensionRef = useRef(0.5);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const x = event.clientX / window.innerWidth;
      const y = event.clientY / window.innerHeight;
      const radial = Math.sqrt((x - 0.5) ** 2 + (y - 0.5) ** 2);
      const tension = clamp(1 - radial * 1.6);
      lastTensionRef.current = tension;
      onTensionChange(tension);
    };

    const handlePointerDown = () => {
      const now = performance.now();
      if (now - lastTapRef.current < 320) {
        onClap();
        lastTapRef.current = 0;
      } else {
        lastTapRef.current = now;
      }
    };

    const handleResize = () => {
      onTensionChange(lastTensionRef.current);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [onTensionChange, onClap]);

  return null;
};

export default HandTracker;
