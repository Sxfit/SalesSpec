# 前端约定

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
