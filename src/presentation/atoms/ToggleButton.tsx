import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'button'>, 'aria-pressed' | 'type'> & { pressed: boolean };

export function ToggleButton({ pressed, ...rest }: Props) {
  return <button type="button" aria-pressed={pressed} {...rest} />;
}
