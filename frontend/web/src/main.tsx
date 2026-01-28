import { getPageConfig } from '@/commons';
import { BrandLoader } from '@/components';
import { LocaleProvider } from '@/i18n';
import {
  autoPrefixTransformer,
  legacyLogicalPropertiesTransformer,
  StyleProvider,
} from '@ant-design/cssinjs';
import {
  AppStaticProvider,
  DrawerFunctionRender,
  ModalFunctionRender as TsMaxModalFunctionRender,
  Provider as TsMaxProvider,
} from '@ts-max/antd';
import { App as AntApp, ConfigProvider } from 'antd';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import themeToken from '~theme-token';
import App from './App';
import './main.less';

const antPrefixCls = themeToken.global.antPrefixCls;

ConfigProvider.config({
  iconPrefixCls: antPrefixCls + 'icon',
});

// 创建根节点
const root = createRoot(document.getElementById('root')!);

// 先渲染 Loading
root.render(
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
  </div>,
);

/**
 * 初始化用户
 */
async function initUser() {
  const pageConfig = getPageConfig();
  if (pageConfig.auth === false) return;

  try {
    // TODO 获取登录用户
    // setLoginUser(res.data);
  } catch {
    // token 无效或未登录，忽略错误，由路由守卫处理
  }
}

async function bootstrap() {
  // 获取用户信息（刷新页面时恢复用户状态）
  await initUser();

  // 渲染应用
  root.render(
    /* 在 React 18 中，开发模式 + 严格模式下，React 会故意调用两次组件的挂载和卸载，以检查副作用是否安全 */
    <StrictMode>
      <LocaleProvider>
        <HelmetProvider>
          <BrowserRouter>
            <StyleProvider
              hashPriority="high"
              transformers={[
                legacyLogicalPropertiesTransformer,
                autoPrefixTransformer,
              ]}
            >
              <ConfigProvider
                prefixCls={antPrefixCls}
                theme={{
                  token: themeToken.global,
                  components: themeToken.components,
                }}
              >
                <TsMaxProvider>
                  <AntApp>
                    <AppStaticProvider />
                    <DrawerFunctionRender />
                    <TsMaxModalFunctionRender />
                    <App />
                  </AntApp>
                </TsMaxProvider>
              </ConfigProvider>
            </StyleProvider>
          </BrowserRouter>
        </HelmetProvider>
      </LocaleProvider>
    </StrictMode>,
  );
}

void bootstrap();
