import type { ComponentType } from 'react';
import { Helmet } from 'react-helmet-async';

export function titleHoc<P extends object>(
  title?: string | ((props: P) => string),
) {
  return function (Component: ComponentType<any>) {
    if (!title) return Component;

    return function withTitle(props: P) {
      const _title = typeof title === 'function' ? title(props) : title;

      if (!_title) return <Component {...props} />;

      return (
        <>
          <Helmet>
            <title>{_title}</title>
          </Helmet>
          <Component {...props} />
        </>
      );
    };
  };
}
