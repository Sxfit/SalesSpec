## SalesSpec 项目规则（精简版）

**目标：** 帮助 Cursor/Claude 在尽量少的上下文下，正确理解技术栈、目录结构和 OpenSpec 工作流。详细说明请查看仓库中的 `CLAUDE.md` 与 `docs/plans/*`。

---

## 1. 技术栈概览（只保留关键信息）

- **后端：** Java 17，Spring Boot 3，MyBatis-Plus，MySQL，Redis，JWT + Spring Security。
- **Web 前端：** React + TypeScript，Vite，Ant Design，React Router，i18next。
- **App：** React Native 0.83 + TypeScript，React Navigation v7（静态导航）、Jotai/Zustand 状态管理，@ant-design/react-native + @rneui/themed，NativeWind 样式。

如需更详细的技术说明，请阅读根目录的 `CLAUDE.md`。

---

## 2. 目录与模块（面向 AI 的最小必要信息）

- `backend/`：Spring Boot 后端，标准分层结构（controller/service/mapper/entity/...）。
- `frontend/web/`：Web 前端应用。
- `frontend/app/`：React Native App，核心路径：
  - `src/screens/`：各业务屏幕组件。
  - `src/navigation/`：导航配置。
  - `src/services/` / `src/hooks/`：业务逻辑与数据访问。
- `frontend/shared/`：Web 与 App 共享模块（API、i18n、utils、types、constants 等）。
- `openspec/`：
  - `specs/`：**业务真源 Spec**（如 lead-pool、customer-conversion 等）。
  - `changes/`：按 change-id 管理的变更（包含 proposal/design/tasks/specs）。
- `docs/plans/`：高层设计与实施计划（例如 Web → App 迁移、OpenSpec 流程）。

---

## 3. OpenSpec 工作流（AI 需要牢记的要点）

1. **业务真源在 `openspec/specs/*`：**
   - 任何业务规则变更（字段、状态流转、权限规则等）应优先更新这里。
2. **变更通过 `openspec/changes/*` 管理：**
   - `proposal.md`：说明背景、目标、范围。
   - `design.md`：设计（对 App 而言，包含信息架构/用户流程/布局等）。
   - `tasks.md`：实施任务与测试任务。
3. **App 特别约定：**
   - App 相关变更通常以 `app-*` 命名（例如 `app-login`、`app-dev` 等）。
   - App 的 UX/导航设计应记录在对应 change 的 `design.md` 中，而不是散落在对话里。
4. **OpenSpec 命令（仅提示，不必每次展开）：**
   - `openspec list/new/validate/apply/verify/archive`，具体说明见 `CLAUDE.md`。

---

## 4. 与 AI 交互时的约定（减少 token 消耗）

当使用 Cursor/Claude 处理本仓库任务时，请优先遵守：

1. **精确引用文件而不是粘贴长内容：**
   - 例如：“看下 `frontend/app/src/navigation/index.tsx` 的路由结构”，由 AI 自行读取文件。
2. **按模块分步提问：**
   - 避免“一次性 review 整个模块”，而是按导航、列表、详情等子问题拆开。
3. **先读 Spec 再看实现：**
   - 涉及业务规则/流程的问题，先参考 `openspec/specs/*` 与相关 `openspec/changes/*/design.md`。
4. **大文档只在需要时引用：**
   - 例如 Web → App 迁移或 OpenSpec 流程问题，才提示 AI 阅读 `docs/plans/*`。

---

## 5. 风格与代码规范（简要版）

- **后端：**
  - 典型 Spring Boot 分层；DTO 与 Entity 分离。
  - 统一响应结构 `{ code, data, message }`。
- **前端 / App：**
  - 一律使用函数式组件 + Hooks，不新增 class 组件。
  - 状态管理与接口调用封装在 hooks/service 层。
  - TypeScript 严格模式，代码需通过 ESLint + Prettier。

详细规范与命令请参考根目录的 `CLAUDE.md`。

