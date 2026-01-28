# Web 端约定

## Project Overview

这是一个基于 React 19 + Vite 7 的企业级前端应用，名为 **agents**。项目采用了现代化的前端架构，包括配置化路由、权限控制、主题系统和国际化支持。

### 核心技术栈

- **React 19.2.0** + TypeScript 5.9.3
- **Vite 7.2.2** - 构建工具和开发服务器
- **Ant Design 6.1.2** - UI 组件库（带自定义主题）
- **React Router 7.11.0** - 路由管理
- **i18next** - 国际化方案
- **Less** + **PostCSS** - 样式预处理
- **@ts-max/* 系列包** - 企业级内部组件库和工具库

### 包管理器

- **pnpm 9.15.0** - 必须使用 pnpm，不支持 npm 或 yarn

## 常用命令

### 开发相关

```bash
# 安装依赖（必须使用 pnpm）
pnpm install

# 启动开发服务器（自动打开浏览器，支持 HMR）
pnpm start
# 或
pnpm dev

# 生产环境构建
pnpm build

# 其他环境构建
pnpm build:dev      # 开发环境构建
pnpm build:test     # 测试环境构建
pnpm build:preview  # 预览环境构建

# 预览构建产物
pnpm preview

# 代码检查和格式化
pnpm lint           # ESLint 检查
pnpm format         # Prettier 格式化
pnpm format:check   # 检查格式化（不修改文件）
```

### 部署相关

```bash
# 部署到 Rancher 测试环境
pnpm deploy:test

# 部署到 Rancher 开发环境
pnpm deploy:dev
```

## 核心架构

### 1. 应用启动流程

应用初始化分为两个阶段：

**第一阶段 - Loading 渲染**（`src/main.tsx:34-46`）：

- 先渲染品牌加载动画，优化用户体验

**第二阶段 - 完整应用渲染**（`src/main.tsx:63-103`）：

1. 调用 `initUser()` 恢复用户登录状态
2. 渲染完整的 Provider 嵌套结构：
   - `LocaleProvider` - 国际化
   - `HelmetProvider` - 页面头部管理
   - `BrowserRouter` - 路由
   - `StyleProvider` - 样式处理（CSS-in-JS）
   - `ConfigProvider` - Ant Design 主题配置
   - `TsMaxProvider` - 企业级组件库 Provider
   - `AntApp` - Ant Design App 实例
   - 函数式组件渲染器（`AppStaticProvider`, `DrawerFunctionRender`, `ModalFunctionRender`）
   - `App` - 应用根组件

### 2. 配置化路由系统

项目使用 `@ts-max/vite-plugin-pages-config` 插件实现配置化路由。

**路由自动生成**（`src/AppRouter.tsx`）：

```typescript
import { routes } from '~pages-config'; // 由插件自动生成
const _routes = [...routes, { path: '*', element: <Error404 /> }];
```

**页面配置模式**（参考 `src/pages/home/index.tsx`）：

```typescript
export default config({
  auth: true,      // 是否需要登录
  layout: true,    // 是否使用布局
  title: '页面标题',
  menu: true,      // 是否在菜单中显示
  order: 1000,     // 菜单排序
})(Component);
```

**重要**：组件必须单独定义，不能直接写在 `config()` 中，否则会影响 HMR（热模块替换）。

### 3. 多环境配置系统

**支持的环境**（`src/config/env-enum.ts`）：

- `DEVELOPMENT` - 开发环境
- `TEST` - 测试环境
- `PRODUCTION` - 生产环境
- `PREVIEW` - 预览环境
- `RC` - RC（Release Candidate）环境

**配置加载机制**（`src/config/index.ts`）：

1. 通过 `VITE_RUN_ENV` 环境变量指定环境
2. 使用 `lodash.merge` 合并默认配置和环境特定配置
3. 导出统一的 `CONFIG` 对象和环境判断变量（`IS_DEV`, `IS_TEST` 等）

**配置文件位置**：

- `src/config/config-default.ts` - 默认配置
- `src/config/config-development.ts` - 开发环境配置
- `src/config/config-test.ts` - 测试环境配置
- `src/config/config-production.ts` - 生产环境配置

### 4. 权限控制系统

**Babel 插件权限指令**（`vite.config.ts:14-36`）：

- `r-code="permission.code"` - 有权限时渲染，无权限时移除元素
- `d-code="permission.code"` - 无权限时禁用，有权限时正常

**权限检查函数**（`src/commons/index.ts:162-183`）：

```typescript
hasPermission(code: string | string[] | boolean): boolean
```

- 支持单个权限码（字符串）
- 支持 OR 逻辑（数组，任一匹配即通过）
- 权限列表存储在 `sessionStorage.permission`

**用户状态管理**（`src/commons/index.ts`）：

- `getLoginUser()` / `setLoginUser(user)` - 登录用户信息
- `getToken()` / `setToken(token)` - 访问令牌
- `getPermission()` / `setPermission(permissions)` - 权限列表
- 所有数据存储在 `sessionStorage`，刷新页面后需重新初始化

### 5. Config HOC 系统

**配置高阶组件**（`src/config-hoc/index.tsx`）采用插拔式中间件架构：

**组件型中间件**（按执行顺序）：

1. `useAuth` - 认证检查，未登录跳转到登录页
2. `useTitle` - 设置页面标题
3. `usePermission` - 权限控制
4. `useModal` - 弹窗状态管理
5. `useDrawer` - 抽屉状态管理

**函数型中间件**：

1. `useModalFunction` - 处理函数式 Modal 调用
2. `useDrawerFunction` - 处理函数式 Drawer 调用

**使用方式**：

```typescript
export default config(options)(Component);
```

### 6. 主题系统

**主题配置**（`src/theme.module.less`）：

- 定义全局主题令牌（颜色、间距、字体等）
- 定义组件级别的主题覆盖
- 通过 `@ts-max/vite-plugin-theme-token` 插件自动提取为 `~theme-token`

**主题应用**（`src/main.tsx:81-86`）：

```typescript
<ConfigProvider
  prefixCls={antPrefixCls}
  theme={{
    token: themeToken.global,
    components: themeToken.components,
  }}
>
```

**CSS-in-JS 处理**（`src/main.tsx:74-79`）：

- 使用 `@ant-design/cssinjs` 的 `StyleProvider`
- 配置转换器：`legacyLogicalPropertiesTransformer`, `autoPrefixTransformer`

### 7. API 层架构

**API 请求处理**（`src/api/`）：

- `index.ts` - API 实例和拦截器配置
- `handle-error.ts` - 错误处理
- `handle-success.ts` - 成功响应处理
- `assert-response.ts` - 响应断言
- `types.d.ts` - API 类型定义

**代理配置**（`setup-proxy.ts`）：

```typescript
'/api/': {
  target: 'http://localhost:30303',
  changeOrigin: true,
  rewrite: (path) => path.replace(/^\/api/, ''),
}
```

开发环境下 `/api/*` 请求会被代理到 `http://localhost:30303`。

### 8. 国际化系统

**i18n 配置**（`src/i18n/i18n.ts`）：

- 使用 `i18next` + `react-i18next`
- 支持语言：`zh-CN`（默认）, `en-US`
- 自定义语言检测器：localStorage > 浏览器语言
- 语言标准化：`en*` → `en-US`, `zh*` → `zh-CN`

**使用方式**：

```typescript
import { t, changeLanguage, getLanguage } from '@/i18n';

// 翻译
t('key')

// 切换语言
changeLanguage('en-US')
```

### 9. 样式方案

**样式技术栈**：

- **Less** - CSS 预处理器
- **CSS Modules** - 模块化样式（`.module.less`）
- **Tailwind CSS** - 工具类 CSS（通过 `@ts-max/vite-plugin-theme-token`）
- **PostCSS** - 后处理器

**样式组织**：

- 全局样式：`src/main.less`
- 主题变量：`src/theme.module.less`
- 组件样式：`*.module.less`（CSS Modules）

## 代码规范

### ESLint 配置（`eslint.config.js`）

**关键规则**：

- ✅ 启用 React Hooks 推荐规则（`exhaustive-deps` 检查依赖项完整性）
- ❌ 关闭 `@typescript-eslint/no-explicit-any`（允许使用 any）
- ⚠️ 允许 `@ts-expect-error`（需说明原因），禁止 `@ts-ignore`
- ❌ 关闭 `react-refresh/only-export-components`（允许导出非组件内容）
- ❌ 关闭 `react-hooks/static-components`（不强制使用 React.memo）
- ❌ 关闭 `react-hooks/set-state-in-effect`（允许在 useEffect 中调用 setState）

**Git Hooks**（`package.json`）：

- **pre-commit**: 自动运行 `lint-staged`
- **lint-staged**: 对暂存文件自动执行 Prettier 格式化和 ESLint 修复

### Prettier 配置（`.prettierrc`）

- 使用 `prettier-plugin-organize-imports` 自动组织导入语句
- 自动格式化文件：`src/**/*.{ts,tsx,js,jsx,json,css,less,scss,md}`

## 构建和部署

### 构建配置（`vite.config.ts`）

**输出目录**：`build/`（非默认的 `dist/`）
**静态资源目录**：`build/static/`

**代码分割策略**（`vite.config.ts:66-75`）：

```typescript
manualChunks: {
  'vendor-react': ['react', 'react-dom'],
  'vendor-router': ['react-router', 'react-router-dom'],
  'vendor-antd': ['antd'],
}
```

**Source Map**：

- 生产环境关闭
- 其他环境开启

### 部署流程

**部署到 Rancher**（以测试环境为例）：

```bash
pnpm deploy:test
```

实际执行：

1. 读取 `deploy/test/config.js` 配置
2. 构建镜像（使用 `deploy/test/Dockerfile`）
3. 部署到 Rancher（使用 `deploy/test/deployment.yaml`）
4. 配置 Nginx（使用 `deploy/test/nginx.conf`）
5. 执行命令脚本（`deploy/test/command.sh`）
6. 企业微信通知配置的用户

**部署配置文件**：

- `deploy/{env}/config.js` - 环境配置（Node 版本、通知人等）
- `deploy/{env}/Dockerfile` - Docker 镜像构建配置
- `deploy/{env}/deployment.yaml` - Kubernetes 部署清单
- `deploy/{env}/nginx.conf` - Nginx 配置
- `deploy/{env}/command.sh` - 部署后执行的命令

## 开发最佳实践

### 添加新页面

1. 在 `src/pages/` 下创建页面文件（推荐使用模板 `src/pages/a-page-template/`）
2. 使用 `config()` HOC 配置页面
3. 组件必须单独定义，不能内联
4. 使用 CSS Modules 管理样式（`index.module.less`）

示例：

```typescript
// src/pages/new-page/index.tsx
import { config } from '@/config-hoc';
import { PageContent } from '@ts-max/antd';
import s from './index.module.less';

export default config({
  title: '新页面',
  auth: true,
  layout: true,
})(NewPage);

function NewPage() {
  return (
    <PageContent className={s.root}>
      {/* 页面内容 */}
    </PageContent>
  );
}
```

### 添加 API 接口

1. 在 `src/api/` 目录下定义接口函数
2. 使用 `@ts-max/axios` 提供的工具函数
3. 正确处理错误和加载状态

### 使用权限控制

**方式一：JSX 属性**（推荐）

```tsx
{/* 有权限时渲染 */}
<Button r-code="user.create">创建用户</Button>

{/* 无权限时禁用 */}
<Button d-code="user.delete">删除用户</Button>
```

**方式二：函数调用**

```tsx
import { hasPermission } from '@/commons';

{hasPermission('user.edit') && <Button>编辑</Button>}
```

### 使用公共组件

项目提供了多个公共组件（`src/components/`）：

- 按钮：`AddButton`, `DeleteButton`, `SearchButton`, `ResetButton`
- 表单：`FormItem`（支持多种类型）
- 表格：`Table`（带自适应高度、序号等）
- 弹窗：`Modal`, `Drawer`
- 其他：`Operator`（操作菜单）、`AutoGrid`（自适应网格）等

### 使用公共 Hooks

`src/hooks/` 目录下的自定义 Hooks：

- `useFunction` - 缓存函数引用
- `useQueryState` - URL 查询参数状态管理
- 其他业务相关 Hooks

### 样式开发

1. **CSS Modules**：组件样式使用 `*.module.less`
2. **主题变量**：在 `src/theme.module.less` 中定义
3. **Tailwind**：可以使用 Tailwind 工具类（已在项目中配置）
4. **Less 变量**：可以在 `.less` 文件中使用 Less 变量

### 状态管理

项目没有使用 Redux/Zustand 等全局状态管理库，推荐使用：

- **React useState/useReducer** - 组件内部状态
- **sessionStorage/localStorage** - 持久化状态（通过 `src/commons` 中的 `storage` 工具）
- **URL 参数** - 可共享的状态（通过 `useQueryState` Hook）
- **Context API** - 跨组件层级的状态共享

## 重要提示

### 包管理器

⚠️ **必须使用 pnpm**，项目配置了 pnpm 9.15.0。使用 npm 或 yarn 会导致问题。

### Node 版本

- 推荐使用 Node.js 22.17.1+（与部署环境一致）
- 部署环境使用 Node 22（`deploy/test/config.js`）

### 热更新（HMR）

- 组件必须单独定义，不能内联在 `config()` 中
- 否则会导致热更新失效

### 权限码

- 权限码由后端定义，前端在需要权限控制的地方使用
- 权限列表存储在 `sessionStorage.permission`

### 类型安全

- 项目使用 TypeScript strict 模式
- 允许使用 `any` 类型（ESLint 规则关闭）
- 使用 `@ts-expect-error` 时必须添加说明注释

### API 代理

- 开发环境：`/api/*` → `http://localhost:30303`
- 生产环境：根据 Nginx 配置转发

### 国际化

- 默认语言：`zh-CN`
- 支持语言：`zh-CN`, `en-US`
- 语言存储在 `localStorage.i18nextLng`

### Git 提交

- Pre-commit hook 会自动运行 Prettier 和 ESLint
- 确保代码符合格式规范后再提交

## 故障排查

### 样式不生效

- 检查是否正确导入 CSS Modules
- 确认 `vite.config.ts` 中的主题插件配置正确
- 清除 Vite 缓存：删除 `node_modules/.vite`

### 路由不匹配

- 检查页面组件是否使用 `config()` HOC
- 查看控制台是否有路由相关错误
- 确认 `~pages-config` 是否正确生成

### 权限控制不工作

- 检查 `sessionStorage.permission` 是否有权限列表
- 确认 Babel 插件配置正确（`vite.config.ts`）
- 查看编译后的代码中是否有权限检查逻辑

### 构建失败

- 检查 Node 版本是否符合要求
- 清除依赖重新安装：`rm -rf node_modules && pnpm install`
- 检查 TypeScript 类型错误：`pnpm exec tsc -b`

### 部署失败

- 检查 Rancher 配置文件（`deploy/{env}/deployment.yaml`）
- 查看部署日志中的错误信息
- 确认 Docker 镜像构建是否成功
