# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

**云帆CRM (SalesSpec)** - 餐饮SaaS CRM系统，支持全球化业务（多语言、多时区、多国家）、AI智能线索获取与分配、自动化销售流程管理。

## 技术栈

### 后端

- **Java 17** + **Spring Boot 3.1.5**
- **MyBatis-Plus 3.5.6** + **Druid** 连接池
- **MySQL 8.0** + **Redis 7**
- **JWT** + **Spring Security** 认证
- **Knife4j** API文档
- **Maven** 构建

### 前端 (Web)

- **React 19.2** + **TypeScript 5.9**
- **Vite 7** + **Ant Design 6**
- **React Router 7**（配置化路由）
- **i18next** 国际化
- **pnpm** 包管理

### App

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

## 常用命令

### 后端 (Java)

```bash
# 启动基础设施（MySQL + Redis + 应用）
cd backend && docker-compose up -d

# 打包
mvn clean package -DskipTests

# 运行测试
mvn test

# 访问 API 文档
# http://localhost:8080/api/doc.html
```

### 前端 (Web) 运行

```bash
cd frontend/web

# 安装依赖
pnpm install

# 开发模式
pnpm dev

# 构建生产版本
pnpm build

# 代码检查
pnpm lint

# 代码格式化
pnpm format
```

### App 构建运行

```bash
cd frontend/app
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

# Android Debug 构建
yarn build-debug

# Android Staging 构建
yarn build-staging

# Android 生产构建
yarn build-prod

# iOS Debug IPA 构建
yarn build-debug-ipa

# 单元测试
yarn test

# iOS 端到端测试
yarn e2e-ios

# Android 端到端测试
yarn e2e-android
```

## 架构约定

### 后端分层架构

```
com.enterprise.backend/
├── controller/     # 控制器层
├── service/        # 业务逻辑层
│   └── impl/       # 服务实现
├── mapper/         # 数据访问层
├── entity/         # 实体类
├── dto/            # 数据传输对象
├── common/         # 公共模块
│   ├── result/     # 统一响应封装
│   ├── exception/  # 异常处理
│   ├── security/   # 权限控制
│   ├── scheduler/  # 定时任务
│   └── i18n/       # 国际化
├── config/         # 配置类
└── generator/      # 代码生成器
```

### 统一响应格式

```json
{
    "code": 200,
    "data": {},
    "message": "ok"
}
```

### 前端目录结构

```
src/
├── api/           # API 调用
├── pages/         # 页面组件
├── components/    # 通用组件
├── hooks/         # 自定义 Hooks
├── config-hoc/    # 高阶配置组件
├── i18n/          # 国际化
├── menus/         # 菜单配置
├── enums/         # 枚举类型
└── validate-rules/# 校验规则
```

## OpenSpec 工作流

本项目使用 OpenSpec 进行规范驱动开发。创建变更时：

1. **新功能/重构**：需要创建 proposal
2. **Bug 修复**：直接修复

### 变更流程

```bash
# 查看现有变更
openspec list

# 创建变更
openspec new

# 验证变更
openspec validate [change-id] --strict --no-interactive

# 实施变更
openspec apply [change-id]

# 完成变更
openspec verify [change-id]
openspec archive [change-id]
```

变更存放在 `openspec/changes/[change-id]/`，包含：

- `proposal.md` - 变更提案
- `tasks.md` - 实施任务清单
- `specs/` - 规格说明

## Git 工作流

- **main**: 受保护的稳定分支
- **develop**: 集成测试分支
- **feature/xxx**: 功能分支
- **hotfix/xxx**: 紧急修复分支

提交信息遵循 **Conventional Commits** 规范：

- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建或工具变动

## 代码规范

### 后端规范

- 使用 **Google Java Format** 格式化代码
- DTO 与 Entity 分离，禁止直接对外暴露 Entity
- 使用 `@ControllerAdvice` 实现全局异常处理
- 在 DTO 上使用 Jakarta Validation 注解
- 为了安全起见，接口设计都用 post

### 前端

- **函数式组件 + Hooks**，禁止新增 class 组件
- 页面通过配置化路由声明权限、布局、菜单
- 状态管理、接口调用封装在 hooks/service 层
- 必须通过 ESLint + Prettier 检查，TypeScript 开启严格模式
