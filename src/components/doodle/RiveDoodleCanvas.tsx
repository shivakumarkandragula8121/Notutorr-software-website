import React, { useEffect, useRef, useState } from 'react';

interface RiveDoodleCanvasProps {
  src: string;
  stateMachine?: string;
  paused?: boolean;
  triggerCount?: number;
  onErrorFallback?: () => void;
}

/**
 * Lazy-loaded Rive runtime renderer.
 * Dynamically imports `@rive-app/canvas` only when an active event uses a `.riv` asset,
 * adding zero bytes to the dashboard initial bundle when inactive.
 */
export const RiveDoodleCanvas: React.FC<RiveDoodleCanvasProps> = ({
  src,
  stateMachine = 'State Machine 1',
  paused = false,
  triggerCount = 0,
  onErrorFallback,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const riveInstanceRef = useRef<any>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);

    async function mountRive() {
      if (!canvasRef.current || !src) return;
      try {
        const { Rive, Layout, Fit, Alignment } = await import('@rive-app/canvas');
        if (!active || !canvasRef.current) return;

        const instance = new Rive({
          src,
          canvas: canvasRef.current,
          autoplay: !paused,
          stateMachines: stateMachine || undefined,
          layout: new Layout({ fit: Fit.Contain, alignment: Alignment.BottomCenter }),
          onLoad: () => {
            instance.resizeDrawingSurfaceToCanvas();
          },
          onLoadError: () => {
            if (active) {
              setFailed(true);
              onErrorFallback?.();
            }
          },
        });
        riveInstanceRef.current = instance;
      } catch {
        if (active) {
          setFailed(true);
          onErrorFallback?.();
        }
      }
    }

    mountRive();
    return () => {
      active = false;
      try {
        riveInstanceRef.current?.cleanup?.();
      } catch {}
      riveInstanceRef.current = null;
    };
  }, [src, stateMachine]);

  useEffect(() => {
    const inst = riveInstanceRef.current;
    if (!inst) return;
    try {
      if (paused) inst.pause?.();
      else inst.play?.();
    } catch {}
  }, [paused]);

  useEffect(() => {
    if (!triggerCount) return;
    const inst = riveInstanceRef.current;
    if (!inst || !stateMachine) return;
    try {
      const inputs = inst.stateMachineInputs?.(stateMachine) || [];
      const celebrateTrigger = inputs.find((inp: any) =>
        /celebrat|click|greet|cheer|jump/i.test(String(inp.name || ''))
      );
      celebrateTrigger?.fire?.();
    } catch {}
  }, [triggerCount, stateMachine]);

  if (failed) return null;

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full bg-transparent block"
      width={320}
      height={132}
    />
  );
};
