import { getLocales } from '@/i18n';
import { Provider as TsMaxProvider } from '@ts-max/antd';
import { ConfigProvider } from 'antd';
import { type ReactNode } from 'react';

const { antLocale, tsMaxLocale } = getLocales();

type LocaleProviderProps = {
  children: ReactNode;
};

export function LocaleProvider(props: LocaleProviderProps) {
  const { children } = props;

  return (
    <ConfigProvider locale={antLocale}>
      <TsMaxProvider locale={tsMaxLocale}>{children}</TsMaxProvider>
    </ConfigProvider>
  );
}
