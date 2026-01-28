import { BrandLoader } from '@/components/brand-loader';
import { ProgressLoading } from '@ts-max/antd';
import themeToken from '~theme-token';

export function SuspenseFallback() {
  return (
    <>
      <ProgressLoading loading color={themeToken.global.colorPrimary} />
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          background: '#f8f9fa',
        }}
      >
        <BrandLoader />
      </div>
    </>
  );
}
