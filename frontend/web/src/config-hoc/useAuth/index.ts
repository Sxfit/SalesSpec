import { isLogin, toLogin } from '@/commons';
import type { Info } from '@/config-hoc/types';

export default function useAuth<P extends object>(info: Info<P>): Info<P> {
  const { options } = info;

  const { auth } = options || {};

  if (!auth) return info;

  if (!isLogin()) {
    toLogin();
    return info;
  }

  return info;
}
