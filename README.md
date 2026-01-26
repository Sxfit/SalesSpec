# 云帆CRM (SalesSpec)

规范驱动开发的餐饮SaaS CRM系统

## 项目结构

本项目采用 Monorepo 结构,前后端代码分离:

```
SalesSpec/
├── backend/                 # 后端 Spring Boot 项目
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/       # Java 源码
│   │   │   └── resources/  # 配置文件
│   │   └── test/           # 测试代码
│   └── pom.xml             # Maven 依赖配置
├── frontend/               # 前端 React Native 项目
│   ├── src/
│   │   ├── components/     # 通用组件
│   │   ├── screens/        # 页面组件
│   │   ├── services/       # API 服务
│   │   ├── store/          # Jotai 状态管理
│   │   ├── types/          # TypeScript 类型定义
│   │   ├── utils/          # 工具函数
│   │   └── i18n/           # 国际化配置
│   └── package.json        # NPM 依赖配置
└── openspec/               # OpenSpec 规格文档
    ├── changes/            # 变更提案
    ├── specs/              # 能力规格
    └── project.md          # 项目约定

## 技术栈

### 后端
- **框架**: Spring Boot 3.2.0
- **JDK**: Java 17
- **ORM**: Spring Data JPA + MyBatis-Plus 3.5.5
- **数据库**: MySQL 8.0+
- **缓存**: Redis
- **安全**: Spring Security + JWT
- **API文档**: SpringDoc OpenAPI 3
- **数据库迁移**: Flyway
- **构建工具**: Maven

### 前端
- **框架**: React Native 0.73.0
- **语言**: TypeScript 5.3
- **UI库**: @ant-design/react-native, @rneui/themed
- **样式**: NativeWind (Tailwind CSS 3.4.17)
- **状态管理**: Jotai 2.6
- **表单**: Formik + Yup
- **导航**: React Navigation v7
- **国际化**: i18next
- **存储**: react-native-mmkv v4
- **列表**: @shopify/flash-list

## 快速开始

### 后端启动

```bash
cd backend

# 配置数据库
# 编辑 src/main/resources/application.yml

# 安装依赖
mvn clean install

# 启动应用
mvn spring-boot:run

# 访问 API 文档
# http://localhost:8080/api/swagger-ui.html
```

### 前端启动

```bash
cd frontend

# 安装依赖
npm install

# iOS
npm run ios

# Android
npm run android

# 类型检查
npm run typecheck
```

## 开发规范

### 后端约定
- 遵循 Spring Boot 标准目录布局
- RESTful API 设计
- 统一响应体 `ApiResponse<T>`
- 全局异常处理
- 使用 Google Java Format 格式化代码
- OWASP 依赖检查

详见 [backend.md](./openspec/backend.md)

### 前端约定
- 函数式组件 + TypeScript
- 使用 Prettier 格式化代码
- 避免 enum,使用对象映射
- 优先使用 context/reducer 而非 useState
- 组件命名导出
- 目录使用 kebab-case

详见 [fontend.md](./openspec/fontend.md)

### Git 工作流
- 功能分支: `feature/功能描述`
- 提交遵循 Conventional Commits
- Pull Request 代码审查

## 当前开发进度

### 已完成
- ✅ 项目基础架构搭建
  - 后端 Spring Boot 项目结构
  - 前端 React Native 项目结构
  - 通用响应体和异常处理
  - API 客户端封装

### 进行中
- 🚧 线索来源管理模块
  - 数据库表结构设计
  - 实体类和 Repository
  - CRUD API 实现

### 待开发
- ⏳ 公海池管理
- ⏳ 自动分配规则
- ⏳ 个人线索管理
- ⏳ 待办管理
- ⏳ 成为客户流程
- ⏳ 国际化支持
- ⏳ 数据合规与安全

## 规格文档

本项目采用 OpenSpec 规格驱动开发:

- 查看变更提案: `openspec list`
- 查看规格文档: `openspec list --specs`
- 验证变更: `openspec validate <change-id> --strict`

详见 [AGENTS.md](./AGENTS.md)

## 联系方式

项目地址: [GitHub Repository]
