# 云帆

## 目标

餐饮 Sass 的 CRM 系统

## 技术栈

- **前端**： React Native 0.83.1 + TypeScript + NativeWind (Tailwind CSS)
- **后端**：Spring Boot+ Java + MyBatis-Plus + MySQL + Redis
- **认证**：JWT + Spring Security
- **API文档**：Knife4j

## 约定与规范

### 前端约定与规范

请查看[前端约定](./fontend.md)。

### 后端约定与规范

请查看[前端约定](./backend.md)。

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

## 重要限制

- 遵循 TDD 开发模式，先写测试用列，再开发，完成测试方可下一步，提升可靠性；

## 外部依赖

- 需求文档：[参考文献]

## AI 辅助开发指引

- **优先技能**：在代码开发时，可优先考虑使用与 **代码生成**、**代码重构** 和 **安全审查** 相关的 Skills。
- **交互原则**：所有生成的代码必须首先通过项目的 ESLint 和 TypeScript 编译检查。
- **上下文引用**：在开始复杂任务前，请确认已读取本项目规范。
