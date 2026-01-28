# 云帆

## 项目概述

**项目名称**：云帆 CRM 系统  
**项目类型**：餐饮 SaaS 的 CRM 系统  
**主要功能**：销售线索管理、客户管理、销售流程管理等

### 核心价值

- 支持全球化业务（多语言、多时区、多国家）
- AI 智能线索获取与分配
- 自动化销售流程管理

## OpenSpec 工作流集成

本项目使用 OpenSpec 进行规范驱动的开发。在开始任何新功能开发前：

1. **检查是否需要创建变更提案**：
   - 新功能 → 需要创建 proposal
   - Bug 修复 → 直接修复
   - 重构 → 需要创建 proposal

2. **创建变更提案流程**：
   - 运行 `openspec list` 查看现有变更
   - 创建 `changes/[change-id]/` 目录
   - 编写 `proposal.md`、`tasks.md` 和 spec deltas
   - 运行 `openspec validate [change-id] --strict --no-interactive` 验证

3. **实施变更**：
   - 按照 `tasks.md` 逐项完成
   - 遵循 TDD 原则，先写测试再实现
   - 完成后更新任务状态

详细规范请参考 [OpenSpec 规范文档](./AGENTS.md)。

## 技术栈

- **前端**：
  - **移动端 App**:React Native 0.83.1 + TypeScript + NativeWind (Tailwind CSS)
  - **Web端**: Ant Design
- **后端**：Spring Boot+ Java + MyBatis-Plus + MySQL + Redis
- **认证**：JWT + Spring Security
- **API文档**：Knife4j

## Architecture Patterns

- 采用组件化设计
- 前后端分离
- RESTful API 设计
- 响应式设计原则

## 约定与规范

### 前端约定与规范

分别开发移动端和 web端，两端都要开发一样的功能.
移动端请查看./app.md
web端请查看./web.md。

### 后端约定与规范

请查看./backend.md。

### Git 工作流规范

本项目采用 **功能分支工作流** 并结合 **Pull Request** 进行代码审查，确保主分支代码质量。

#### 分支策略

- **`main` 分支**：受保护分支，仅代表已发布的稳定版本。所有直接推送被禁止。
- **`develop` 分支**：集成测试分支，功能开发的集成分支。
- **功能分支**：基于 `develop` 创建，命名格式为 `feature/简短功能描述`，例如 `feature/user-authentication`。
- **修复分支**：用于紧急线上问题修复，基于 `main` 创建，命名格式为 `hotfix/问题描述`。

#### 提交信息规范

所有提交信息必须遵循 **Conventional Commits** 规范，格式为：`<类型>[可选 范围]: <描述>`。

**常用类型说明**：

- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式调整（不影响逻辑）
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具变动


## 外部依赖

### 需求文档

- 需求文档：[https://my.feishu.cn/docx/Rxp2d9rpzobUK2xtpjocYwlcnvd?from=from_copylink]

## AI 辅助开发指引

### 优先技能

在代码开发时，可优先考虑使用与以下相关的 Skills：

- **代码生成**：快速生成符合项目规范的代码
- **代码重构**：保持代码质量和一致性
- **安全审查**：识别潜在安全问题

### 交互原则

1. **代码质量**：所有生成的代码必须首先通过项目的 ESLint 和 TypeScript 编译检查
2. **规范遵循**：生成的代码必须符合本项目的前后端约定
3. **测试优先**：遵循 TDD 原则，先写测试用例，再实现功能

### 上下文引用

在开始复杂任务前，请确认已读取：

- 本项目规范（`openspec/project.md`）
- OpenSpec 规范（`openspec/AGENTS.md`）
- 相关的前后端约定文档
- 相关的 spec 文档（`openspec/specs/`）
