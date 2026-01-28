# 移动端 App 开发约定

## 常用命令

### 开发环境

```bash
# 安装依赖
yarn

# 启动开发服务（清除缓存）
yarn start

# 允许局域网访问
yarn host

# iOS 模拟器运行（使用 .env.dev 配置）
yarn ios

# iOS 真机运行
yarn ios-device

# Android 运行（使用 .env.dev 配置）
yarn android

# 代码检查和自动修复
yarn lint

# TypeScript 类型检查
npx tsc --noEmit
```

### 构建

```bash
# Android Debug 构建
yarn build-debug

# Android Staging 构建
yarn build-staging

# Android 生产构建
yarn build-prod

# iOS Debug IPA 构建
yarn build-debug-ipa
```

### 依赖管理

```bash
# 更新 iOS Pod 依赖
yarn pod

# 清理项目构建缓存
yarn clean
```

### 测试

```bash
# 单元测试
yarn test

# iOS 端到端测试
yarn e2e-ios

# Android 端到端测试
yarn e2e-android
```

## 项目架构

这是一个纯 React Native (非 Expo) 企业级 CRM 销售系统应用。

### 技术栈

- **React Native**: 0.83.1（纯 React Native）
- **TypeScript**: 严格模式，路径别名 `@/*` 映射到 `src/*`
- **导航**: React Navigation v7 静态导航（createStaticNavigation）
- **状态管理**: Jotai（主要） + Zustand（备用）
- **UI 组件**: @ant-design/react-native + @rneui/themed
- **样式**: NativeWind (Tailwind CSS 3.4.17)
- **表单**: Formik + Yup/Zod
- **国际化**: i18next + react-i18next
- **存储**: react-native-mmkv v4
- **列表**: @shopify/flash-list
- **图片**: @d11/react-native-fast-image

### 目录结构

```
src/
├── api/              # API 层（按业务模块划分）
├── components/       # 通用组件
├── constants/        # 常量配置
├── hooks/           # 自定义 hooks
├── navigation/      # 导航配置
├── screens/         # 页面组件
│   ├── home/        # 主页标签页（工作台、CRM、我）
│   ├── crm/         # CRM 相关页面
│   │   ├── clue/    # 线索管理
│   │   ├── customer/# 客户管理
│   │   ├── brand/   # 品牌管理
│   │   └── ...
│   ├── user/        # 用户相关
│   ├── clue/        # 线索分析（渠道统计、漏斗分析）
│   └── common/      # 通用页面
├── services/        # 业务服务层
├── theme/           # 主题配置
├── types/           # TypeScript 类型定义
└── utils/           # 工具函数
```

### 导航架构

项目使用 React Navigation v7 的**静态导航**模式：

1. **类型安全**: 所有路由参数在 `RootStackParamList` 中定义，提供完整的 TypeScript 类型检查
2. **懒加载**: 非关键屏幕使用 `React.lazy()` 懒加载，关键屏幕立即加载
3. **Suspense**: 使用 `withSuspense()` HOC 包裹懒加载组件，提供统一的 Loading 状态
4. **导航辅助**: 导出类型安全的导航函数（`navigate`, `push`, `goBack` 等）

导航配置文件：`src/navigation/index.tsx`

### 状态管理模式

使用 **Jotai** 作为主要状态管理工具：

- **原子化状态**: 按功能模块拆分 atoms
- **派生状态**: 支持计算属性
- **状态重置**: 支持原子重置功能

状态文件位置：`src/screens/[模块]/atoms.ts`

### API 层设计

- **统一响应格式**: `ApiResponse<T>` 和 `PaginationResponse<T>`
- **按模块划分**: 每个业务模块有独立的 API 文件
- **拦截器**: 自动处理认证、错误和 Loading 状态
- **重试和缓存**: 支持请求重试和缓存策略

### 样式系统

- **NativeWind**: 使用原子化 CSS 类名（如 `flex-1`, `bg-white`, `p-4`）
- **主题配置**: `src/theme/rneuiTheme.ts` 定义统一的主题变量
- **响应式**: 基于 `react-native-responsive-screen` 实现响应式尺寸
- **品牌色**: 使用纷享销客品牌色（橙色系）

## 开发约定

### 代码规范

遵循 `.cursor/rules/rn.mdc` 中定义的规范：

1. **TypeScript**: 使用函数式组件，优先使用接口而非类型，避免枚举
2. **命名**: 目录使用小写短横线（kebab-case），组件使用命名导出
3. **结构**: 文件结构按：导出组件 → 子组件 → 辅助函数 → 静态内容 → 类型
4. **样式**: 使用 NativeWind 原子化类名，避免内联样式
5. **安全区域**: 必须使用 `SafeAreaView` 和 `SafeAreaProvider`
6. **性能**: 优先使用 `ahooks`，减少 `useState`/`useEffect`，使用 `useMemo`/`useCallback` 优化

### 关键约定

1. **配置管理**: 优先使用 `react-native-config` 管理环境变量
2. **表单验证**: 使用 Formik 管理表单，Yup 校验数据
3. **列表渲染**: 使用 `@shopify/flash-list` 实现高性能列表
4. **存储**: 使用 `react-native-mmkv` v4 版本进行高性能数据存储
5. **图片优化**: 使用 `@d11/react-native-fast-image`，优先 WebP 格式
6. **条件渲染**: 使用 `Activity` 组件（React 内置）保持优雅的状态渲染
7. **类型检查**: 每次修改代码后运行 `npx tsc` 修复类型错误

### 环境配置

项目支持多环境配置：

- `.env.dev` - 开发环境
- `.env.staging` - 预发布环境
- `.env.prod` - 生产环境

通过 `react-native-config` 和 `ENVFILE` 环境变量切换。

### 路径别名

TypeScript 配置了路径别名：`@/*` → `src/*`

使用示例：

```typescript
import { Component } from '@/components/component';
import { useNavigation } from '@/navigation';
```

## 性能优化策略

1. **屏幕懒加载**: 使用 `React.lazy()` 按需加载屏幕
2. **列表虚拟化**: 使用 `FlashList` 替代 `FlatList`
3. **图片优化**: FastImage + WebP 格式 + 懒加载
4. **导航冻结**: 使用 `freezeOnBlur` 冻结非激活标签页
5. **代码拆分**: 使用 `Suspense` 和动态导入
6. **状态管理**: Jotai 原子化更新，避免不必要的重渲染

## 主要业务模块

- **线索管理** (`clue/`): 线索来源、线索公海、个人线索、渠道统计、销售漏斗分析
- **客户管理** (`customer/`): 客户列表、详情、表单、品牌关联
- **品牌管理** (`brand/`): 品牌列表、详情、表单
- **租户管理** (`tenant/`): 租户列表、详情、支付配置、门店管理
- **订单管理** (`order/`): 订单列表、详情、工单、授权、发票
- **产品管理** (`product/`): 产品分类、类型、实例
- **审批流程** (`approval/`): 审批工作台、审批详情
- **合同管理** (`user/contract/`): 合同列表、详情、签署
- **清算管理** (`share/`): 清算记录、清算规则、商户返利

## iOS 特定注意事项

- 自动配置签名：运行时会自动使用 `-allowProvisioningUpdates` 参数
- 修复签名脚本：`yarn fix-ios-provisioning` 和 `yarn fix-ios-device`
- Pod 需要设置 `RCT_NEW_ARCH_ENABLED=1` 启用新架构

### 代码风格和结构

- 编写简洁、技术性强的 TypeScript 代码，并提供准确的示例。
- 使用函数式和声明式编程模式；避免使用类。
- 优先使用迭代和模块化，避免代码重复。
- 使用带有辅助动词的描述性变量名（例如，isLoading、hasError）。
- 文件结构：导出组件、子组件、辅助函数、静态内容、类型。

### 命名约定

- 目录名称使用小写字母，并用短横线连接（例如，components/auth-wizard）。
- 组件尽量使用命名导出。

### TypeScript 用法

- 所有代码都使用 TypeScript；优先使用接口而不是类型。
- 避免使用枚举；请使用映射。
- 将函数式组件与 TypeScript 接口结合使用。
- 使用 TypeScript 的严格模式以获得更好的类型安全。

### 语法和格式

- 使用 `function` 关键字定义纯函数。
- 避免在条件语句中使用不必要的花括号；对于简单的语句，请使用简洁的语法。
- 使用声明式 TSX。
- 使用 Prettier 保持代码格式一致。

### UI和样式

- 使用 @rneui/themed或者@rneui/base 的UI 组件库完成页面制作。
- 使用 nativewind 进行实用型样式设计，精简样式代码；
- 使用 ARIA 角色和原生辅助功能属性确保符合高可访问性 (a11y) 标准。
- 利用 react-native-reanimated 和 react-native-gesture-handler 实现高性能的动画和手势。
- 使用企业级的@ant-design/react-native 组件库。

### 安全区域管理

- 使用 react-native-safe-area-context 中的 `SafeAreaProvider` 在应用程序中全局管理安全区域。
- 使用 SafeAreaView 包裹顶层组件，以处理 iOS 和 Android 上的刘海、状态栏和其他屏幕内边距。
- 使用 SafeAreaScrollView 处理可滚动内容，确保其符合安全区域边界。
- 避免为安全区域硬编码内边距或外边距；依赖 SafeAreaView 和 context hooks。

### 性能优化

- 尽量减少 useState 和 useEffect 的使用；优先使用 context 和 reducer 进行状态管理。
- 优化图片：尽可能使用 WebP 格式，包含尺寸数据，并使用 @d11/react-native-fast-image 实现懒加载。
- 使用 React 的 Suspense 和动态导入为非关键组件实现代码拆分和懒加载。
- 通过缓存组件并合理使用 useMemo 和 useCallback hooks 来避免不必要的重新渲染。
- 使用高效的ahooks提升开发效率和代码质量。

### 存储

- 使用react-native-mmkv实现高性能读写数据；请注意用的是v4版本哦。

### 导航

- 使用 react-navigation v7 进行路由和导航；遵循其关于堆栈导航器、标签导航器和抽屉导航器的最佳实践。
- 利用深度链接和通用链接来提升用户参与度和导航流程。

### 状态管理

- 使用 Jotai 来管理全局或者局部状态。

### 错误处理和验证

- 使用 Zod 进行运行时验证和错误处理。
- 使用 Sentry 或类似的服务来实现适当的错误日志记录。
- 优先处理错误和边界情况：
- 在函数开头处理错误。
- 使用提前返回来处理错误情况，避免使用深度嵌套的 if 语句。
- 避免不必要的 else 语句；使用 if-return 模式代替。
- 实现全局错误边界，以便捕获和处理意外错误。

### 测试

- 使用 Jest 和 React Native Testing Library 编写单元测试。
- 使用 Detox 为关键用户流程实现集成测试。
- 考虑对组件进行快照测试，以确保 UI 的一致性。

### 安全

- 对用户输入进行清理，以防止 XSS 攻击。
- 使用 HTTPS 和适当的身份验证确保与 API 的安全通信。

### 国际化 (i18n)

- 使用 react-native-localize 或 react-i18next 进行国际化和本地化。
- 支持多种语言和 RTL 布局。
- 确保文本缩放和字体调整，以方便用户访问。

### 表单

- 使用 formik 管理表单
- Yup 校验数据

### 列表

- 使用 @shopify/flash-list 实现极高的滚动性能和极低的内存占用

### 关键约定

1. 优先考虑用react-native-config管理配置项；
2. 请注意tailwindcss是用3.4.17版本的；
3. 条件性地渲染组件时使用优雅的状态保持Activity 组件，是在 React 里的组件哦。
4. 请每次改完代码后运行npx tsc，修复 ts 的报错信息。
5. Android 资源使用阿里云镜像，比如 gradle 包；

