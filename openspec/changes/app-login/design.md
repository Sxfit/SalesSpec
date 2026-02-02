# App 登录接入 /api/v1/auth/login — 技术设计

## Context

- **现状**：App 使用旧版 Vulcan 登录（`/vulcan/login/validEmailAndPassword`、`/login/email`），与后端统一认证接口不一致；Web 已使用 `POST /api/v1/auth/login` + JWT。
- **约束**：后端接口与 Web 行为不变；App 需复用同一接口与 JWT 机制；`BASE_SERVER` 需指向带 `/api/v1` 的后端基址。
- **范围**：仅改 App 端认证与请求头，不改后端、不改 Web。

## Goals / Non-Goals

**Goals:**

- App 登录改为单次调用 `POST /api/v1/auth/login`（`username`、`password`），使用统一响应体（`token`、`userId`、`username`、`nickname`）。
- 登录成功后使用 `auth-token` 请求头携带 JWT，与后端 `JwtAuthenticationFilter` 一致。
- 仅持久化后端返回的 token 与用户信息（含展示用 `USER_NAME`），移除对旧版 employee/corporation 的依赖。
- 登录页 UI 保持，表单“账号”作为 `username` 传入（支持邮箱或用户名）。

**Non-Goals:**

- 不新增后端接口或修改现有 `/api/v1/auth/login` 行为。
- 不改造 Web 登录或后端 JWT 逻辑。
- 不在此变更内实现忘记密码、多因素认证等扩展能力。

## Decisions

1. **请求基址与路径**  
   - 决策：App 请求登录时使用 `BASE_SERVER` + `auth/login`（或完整路径 `/api/v1/auth/login`），确保与后端 Knife4j 文档一致。  
   - 理由：后端统一在 `/api/v1` 下，避免 App 单独维护一套路径。  
   - 备选：在 App 内写死 `/api/v1` 前缀 — 放弃，以便环境切换时只改 `BASE_SERVER`。

2. **Token 与用户信息存储**  
   - 决策：使用现有 MMKV 等存储，保存 `token`、`userId`、`username`、`nickname` 及展示用 `USER_NAME`；删除旧版 employee/corporation 等字段的读写。  
   - 理由：与 proposal 一致，最小化存储结构，仅保留后端返回与展示所需。  
   - 备选：保留旧字段兼容 — 放弃，明确废弃旧流程以降低维护成本。

3. **请求头命名**  
   - 决策：所有需认证的请求统一使用请求头 `auth-token: <JWT>`。  
   - 理由：与后端 `JwtAuthenticationFilter` 已支持的 `auth-token` 一致，无需改后端。  
   - 备选：使用 `Authorization: Bearer <JWT>` — 后端已支持，但为与现有约定统一，优先 `auth-token`。

4. **登录流程**  
   - 决策：去掉“验证邮箱/手机 + /login/email”两步流程，登录页提交后仅调用一次 `POST /api/v1/auth/login`，成功则写存储并进入主流程，失败则展示后端返回的 `message`。  
   - 理由：与 Web 一致、实现简单、减少往返。  
   - 备选：保留“先校验再登录” — 放弃，后端接口已包含校验逻辑。

## Risks / Trade-offs

- **[风险] 旧环境或代理未配置 `/api/v1`** → 在文档与配置说明中明确 `BASE_SERVER` 必须指向带 `/api/v1` 的后端基址；启动或登录失败时在错误信息中提示检查基址配置。
- **[风险] 存量用户本地仍缓存旧 token 或旧字段** → 登录成功后覆盖存储；可选在本次登录成功时做一次“只保留新字段”的存储迁移，避免旧字段被继续使用。
- **[取舍] 不兼容旧 Vulcan 登录** → 明确废弃旧接口调用，若有历史环境依赖需在部署说明中注明并安排下线旧端点。
