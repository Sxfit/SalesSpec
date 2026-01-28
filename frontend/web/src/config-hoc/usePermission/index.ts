import { hasPermission } from '@/commons';
import { Error403 } from '@/components';
import type { Info } from '@/config-hoc/types';

export default function usePermission<P extends object>(
  info: Info<P>,
): Info<P> {
  const { props, options } = info;
  const permission = options?.permission;

  if (permission === undefined) return info;

  if (hasPermission(permission)) return info;

  return { Component: Error403, props, options };
}
