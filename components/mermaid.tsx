'use client';

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from 'react';

type Transform = { scale: number; x: number; y: number };

const MIN_SCALE = 0.5;
const MAX_SCALE = 8;
const ZOOM_STEP = 1.25;
const IDENTITY: Transform = { scale: 1, x: 0, y: 0 };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Keep the diagram covering the viewport, or centered when it is smaller. */
function clampOffset(value: number, viewport: number, content: number) {
  if (content <= viewport) return (viewport - content) / 2;
  return clamp(value, viewport - content, 0);
}

/**
 * Renders a Mermaid diagram on the client.
 *
 * `remarkMdxMermaid` turns a ```mermaid code block into
 * `<Mermaid chart="..." />`, so this component is registered in `components/mdx.tsx`.
 * The diagram supports zooming (toolbar or Ctrl/⌘ + wheel) and dragging to pan.
 */
export function Mermaid({ chart }: { chart: string }) {
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    scale: number;
  } | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [transform, setTransform] = useState<Transform>(IDENTITY);
  const [dragging, setDragging] = useState(false);

  const theme = useSyncExternalStore<'dark' | 'default'>(
    (onChange) => {
      const observer = new MutationObserver(onChange);
      observer.observe(document.documentElement, { attributeFilter: ['class'] });
      return () => observer.disconnect();
    },
    () => (document.documentElement.classList.contains('dark') ? 'dark' : 'default'),
    () => 'default',
  );

  const constrain = useCallback((next: Transform): Transform => {
    const viewport = viewportRef.current;
    const stage = stageRef.current;
    if (!viewport || !stage) return next;

    return {
      scale: next.scale,
      x: clampOffset(next.x, viewport.clientWidth, stage.offsetWidth * next.scale),
      y: clampOffset(next.y, viewport.clientHeight, stage.offsetHeight * next.scale),
    };
  }, []);

  /** Zoom by `factor`, keeping the point under (clientX, clientY) fixed. */
  const zoomAt = useCallback(
    (factor: number, clientX?: number, clientY?: number) => {
      const viewport = viewportRef.current;
      if (!viewport) return;

      const rect = viewport.getBoundingClientRect();
      const pointX = clientX === undefined ? rect.width / 2 : clientX - rect.left;
      const pointY = clientY === undefined ? rect.height / 2 : clientY - rect.top;

      setTransform((prev) => {
        const scale = clamp(prev.scale * factor, MIN_SCALE, MAX_SCALE);
        const ratio = scale / prev.scale;
        return constrain({
          scale,
          x: pointX - (pointX - prev.x) * ratio,
          y: pointY - (pointY - prev.y) * ratio,
        });
      });
    },
    [constrain],
  );

  const resetView = useCallback(() => {
    dragRef.current = null;
    setDragging(false);
    setTransform(constrain(IDENTITY));
  }, [constrain]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    // React's delegated wheel listeners are passive, so register this one
    // directly to be able to prevent the browser's own Ctrl + wheel zoom.
    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      zoomAt(Math.exp(-event.deltaY * 0.002), event.clientX, event.clientY);
    };

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', handleWheel);
  }, [zoomAt]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const observer = new ResizeObserver(() => {
      setTransform((prev) => constrain(prev));
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [constrain]);

  useEffect(() => {
    let cancelled = false;

    async function render() {
      try {
        // Workaround for mermaid-js/mermaid#8845: when bundled by webpack,
        // d3's entry module can be tree-shaken so `d3-transition` never
        // registers `selection.transition()`. Mermaid's tooltip handlers then
        // throw "tooltipElem.transition is not a function" on hover.
        await import('d3-transition');
        const { default: mermaid } = await import('mermaid');
        if (cancelled) return;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          fontFamily: 'inherit',
          themeCSS: 'margin: 1.5rem auto 0;',
          theme,
        });

        // `id` only names Mermaid's temporary render node. Make it unique per
        // run so concurrent renders (theme switch, Strict Mode) cannot collide.
        const renderId = `mermaid-${id}-${theme}-${++renderCount}`.replace(/[^a-zA-Z0-9_-]/g, '');
        const { svg, bindFunctions } = await mermaid.render(renderId, chart.replaceAll('\\n', '\n'));
        if (cancelled || !containerRef.current) return;

        // The SVG is sized to the viewport; the stage transforms it for zoom/pan.
        containerRef.current.innerHTML = svg;
        bindFunctions?.(containerRef.current);
        setError(null);
      } catch (cause) {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : String(cause));
      }
    }

    render();
    return () => {
      cancelled = true;
    };
  }, [chart, id, theme]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (transform.scale <= 1) return;
    if ((event.target as Element).closest('a, button')) return;

    const viewport = viewportRef.current;
    if (!viewport) return;

    viewport.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: transform.x,
      originY: transform.y,
      scale: transform.scale,
    };
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    setTransform(
      constrain({
        scale: drag.scale,
        x: drag.originX + event.clientX - drag.startX,
        y: drag.originY + event.clientY - drag.startY,
      }),
    );
  };

  const stopDragging = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
  };

  const zoomed = transform.scale > 1;
  const cursor = zoomed ? (dragging ? 'grabbing' : 'grab') : 'default';

  return (
    <div className="mermaid-diagram group relative my-6">
      <div
        ref={viewportRef}
        className="relative overflow-hidden rounded-lg border border-fd-border bg-fd-card/30 select-none [&_svg]:block"
        style={{ touchAction: zoomed ? 'none' : 'pan-y', cursor }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        onLostPointerCapture={stopDragging}
      >
        {/* Plain 2D transform only: `will-change` / `translate3d` promote the
            SVG to a rasterized layer, which makes zoomed diagrams look blurry. */}
        <div
          ref={stageRef}
          className="origin-top-left"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          }}
        >
          <div ref={containerRef} />
        </div>

        <div className="pointer-events-none absolute bottom-2 left-2 hidden rounded bg-fd-background/85 px-2 py-1 text-[11px] leading-none text-fd-muted-foreground opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 sm:block">
          Ctrl/⌘ + 滚轮缩放 · 放大后可拖动
        </div>
      </div>

      <div className="absolute right-2 top-2 z-10 flex items-center gap-0.5 rounded-md border border-fd-border bg-fd-background/90 p-1 text-xs shadow-sm backdrop-blur">
        <button
          type="button"
          aria-label="缩小图表"
          title="缩小"
          disabled={transform.scale <= MIN_SCALE}
          onClick={() => zoomAt(1 / ZOOM_STEP)}
          className="inline-flex h-7 w-7 items-center justify-center rounded text-fd-muted-foreground transition-colors hover:bg-fd-muted hover:text-fd-foreground disabled:pointer-events-none disabled:opacity-40"
        >
          −
        </button>
        <span className="min-w-11 text-center tabular-nums text-fd-muted-foreground">
          {Math.round(transform.scale * 100)}%
        </span>
        <button
          type="button"
          aria-label="放大图表"
          title="放大"
          disabled={transform.scale >= MAX_SCALE}
          onClick={() => zoomAt(ZOOM_STEP)}
          className="inline-flex h-7 w-7 items-center justify-center rounded text-fd-muted-foreground transition-colors hover:bg-fd-muted hover:text-fd-foreground disabled:pointer-events-none disabled:opacity-40"
        >
          +
        </button>
        <button
          type="button"
          aria-label="重置视图"
          title="重置视图"
          onClick={resetView}
          className="inline-flex h-7 items-center justify-center rounded px-2 text-fd-muted-foreground transition-colors hover:bg-fd-muted hover:text-fd-foreground"
        >
          重置
        </button>
      </div>

      {error && (
        <pre role="alert" className="mt-2 text-sm text-fd-error">
          Mermaid 渲染失败：{error}
        </pre>
      )}
    </div>
  );
}

let renderCount = 0;
