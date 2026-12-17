import { useEffect, useState } from 'react';

const TOKENS = {
  low: '--solid-low',
  high: '--solid-high',
  edge: '--edge',
  hidden: '--edge-hidden',
  shade: '--shade',
  cut: '--cut',
} as const;

export type SceneColors = Record<keyof typeof TOKENS, string>;

/** WebGL cannot read CSS variables, so the browser resolves them through a real element. */
function resolve(): SceneColors {
  const probe = document.createElement('span');
  document.body.append(probe);
  const read = (token: string) => {
    probe.style.color = `var(${token})`;
    return getComputedStyle(probe).color;
  };
  const colors: SceneColors = {
    low: read(TOKENS.low),
    high: read(TOKENS.high),
    edge: read(TOKENS.edge),
    hidden: read(TOKENS.hidden),
    shade: read(TOKENS.shade),
    cut: read(TOKENS.cut),
  };
  probe.remove();
  return colors;
}

export function useTokenColors(): SceneColors {
  const [colors, setColors] = useState(resolve);
  useEffect(() => {
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setColors(resolve());
    dark.addEventListener('change', update);
    return () => dark.removeEventListener('change', update);
  }, []);
  return colors;
}
