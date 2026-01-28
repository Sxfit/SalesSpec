import type { Info } from '@/config-hoc/types';
import { titleHoc } from '@/config-hoc/useTitle/title.hoc.tsx';

export default function useTitle<P extends object>(info: Info<P>): Info<P> {
  const { options, Component } = info;

  return {
    ...info,
    Component: titleHoc<P>(options?.title)(Component),
  };
}
