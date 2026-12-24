'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';

/**
 * Renders a Mermaid diagram on the client.
 *
 * `remarkMdxMermaid` turns a ```mermaid code block into
 * `<Mermaid chart="..." />`, so this component is registered in `components/mdx.tsx`.
 * Light/dark theme changes re-render the SVG.
 */
export function Mermaid({ chart }: { chart: string }) {
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  const theme = useSyncExternalStore<'dark' | 'default'>(
    (onChange) => {
      const observer = new MutationObserver(onChange);
      observer.observe(document.documentElement, { attributeFilter: ['class'] });
      return () => observer.disconnect();
    },
    () => (document.documentElement.classList.contains('dark') ? 'dark' : 'default'),
    () => 'default',
  );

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

  return (
    <div className="mermaid-diagram">
      <div ref={containerRef} />
      {error && (
        <pre role="alert" className="text-sm text-fd-error">
          Mermaid 渲染失败：{error}
        </pre>
      )}
    </div>
  );
}

let renderCount = 0;
