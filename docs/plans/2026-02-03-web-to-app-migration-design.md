# Web 功能迁移到 App 设计方案

**创建日期：** 2026-02-03

## 1. 概述

### 1.1 目标
将云帆 CRM Web 端的所有功能迁移到 React Native App，实现代码复用、降低维护成本。

### 1.2 迁移范围
| 模块 | 页面数 |
|------|--------|
| 登录 | 1 |
| 首页 | 1 |
| 线索池 | 6 |
| 个人线索 | 4 |
| 线索来源 | 3 |
| 线索分配规则 | 3 |
| 转化客户 | 1 |
| 待办任务 | 4 |
| AI 爬虫来源 | 3 |
| 用户管理 | 3 |
| **合计** | **29** |

## 2. 整体架构

```
frontend/
├── shared/                       # 新建共享模块
│   ├── package.json
│   └── src/
│       ├── api/                  # API 层
│       │   ├── index.ts          # axios 实例 + 拦截器
│       │   ├── handle-error.ts   # 错误处理
│       │   ├── handle-success.ts # 成功处理
│       │   ├── assert-response.ts# 响应断言
│       │   └── types.d.ts        # API 类型
│       ├── hooks/                # 自定义 Hooks
│       ├── utils/                # 工具函数
│       ├── i18n/                 # 国际化语言包
│       ├── types/                # 通用类型
│       └── constants/            # 常量定义
│
├── web/                          # Web 端
│   └── src/
│       ├── pages/                # 页面组件
│       ├── config-hoc/           # 配置高阶组件
│       └── ...
│
├── app/                          # App 端
│   └── src/
│       ├── screens/              # 屏幕组件
│       ├── navigation/           # 导航配置
│       ├── components/           # App 专用组件
│       └── ...
```

## 3. 迁移顺序

| 阶段 | 模块 | 说明 |
|------|------|------|
| 1 | 共享基础层 | api/hooks/utils/i18n/types/constants |
| 2 | 登录 | 独立页面，迁移 UI |
| 3 | 首页 | 工作台入口，Tab 导航 |
| 4 | CRM 模块 | 线索池、个人线索、线索来源等 |
| 5 | 任务模块 | 待办任务 |
| 6 | AI 模块 | AI 爬虫来源 |
| 7 | 用户模块 | 用户管理 |

## 4. 技术方案

### 4.1 代码复用策略

- **API 层**：抽取到 shared/api，web 和 app 共用
- **Hooks 层**：抽取到 shared/hooks，共用业务逻辑
- **i18n**：迁移 web 的语言包到 shared/i18n
- **状态管理**：app 独立维护，使用 jotai/zustand

### 4.2 UI 组件映射

| Web (AntD) | App (@ant-design/react-native) |
|------------|--------------------------------|
| `Table` | `FlashList` + 自定义列表组件 |
| `Modal` | `Modal` |
| `Form` + `Form.Item` | `Formik` + Input/Select/Picker |
| `Select` | `Picker` |
| `DatePicker` | `@react-native-community/datetimepicker` |
| `Card` | `@rneui/themed/Card` |
| `Button` | `Button` |
| `Input` | `Input` |
| `Space` | `View` + gap styles |
| `Tag` | `Tag` / Badge |
| `message` | `Toast` / Toast.show |

### 4.3 路由差异处理

| Web | App |
|-----|-----|
| react-router-dom | react-navigation/native-stack |
| 配置化路由 | 声明式路由 |
| 页面组件 | 屏幕组件 |
| 路由参数 | navigation params |

### 4.4 样式差异处理

| Web | App |
|-----|-----|
| CSS Modules / Less | NativeWind (Tailwind CSS) |
| `.className` | `className=""` |
| 响应式断点 | useWindowDimensions/useResponsiveScreen |

### 4.5 共享模块 package.json

```json
{
  "name": "@sales-spec/shared",
  "version": "1.0.0",
  "main": "src/index.ts",
  "types": "src/index.ts",
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-native": ">=0.72.0"
  },
  "dependencies": {
    "axios": "^1.7.0",
    "dayjs": "^1.11.0",
    "i18next": "^25.0.0",
    "jotai": "^2.8.0",
    "zustand": "^5.0.0"
  }
}
```

## 5. 迁移步骤详解

### 5.1 第一阶段：共享基础层

1. 创建 `frontend/shared` 目录
2. 迁移 `frontend/web/src/api/*` 到 `shared/src/api/`
3. 迁移 `frontend/web/src/i18n/*` 到 `shared/src/i18n/`
4. 创建 `shared/src/index.ts` 导出所有公共模块
5. 配置 shared 模块的构建和发布

### 5.2 第二阶段：登录页面

1. 使用 `@ant-design/react-native` 重构 UI
2. 复用 shared 的 API
3. 适配 App 尺寸和交互
4. 测试登录流程

### 5.3 第三阶段及后续

按照迁移顺序依次迁移各模块，每个模块：
1. 创建 App 屏幕组件
2. 复用 shared 的 API 和 hooks
3. 使用 NativeWind 样式
4. 集成到 react-navigation
5. 测试功能完整性

## 6. 风险与应对

| 风险 | 应对措施 |
|------|----------|
| UI 组件差异大 | 创建 App 专用组件库封装差异 |
| 性能问题 | 使用 FlashList、lazy loading |
| 兼容性 | RN 0.83.1 稳定版，测试主流设备 |
| 样式不一致 | NativeWind 统一规范 |

## 7. 验收标准

1. 所有 web 功能在 app 上可用
2. API 调用通过 shared 共享
3. 单元测试覆盖率不低于 70%
4. i18n 语言包共享
5. 性能指标达标（列表滚动 60fps）
