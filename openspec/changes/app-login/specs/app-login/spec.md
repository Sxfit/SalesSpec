# app-login 规格说明

## ADDED Requirements

### Requirement: App 使用统一登录接口完成认证

App 端登录 SHALL 调用后端 `POST /api/v1/auth/login`，请求体为 `{ username, password }`，响应体为统一 `Result<LoginResponse>`，包含 `token`、`userId`、`username`、`nickname`。SHALL 不再调用旧版 Vulcan 接口（`/vulcan/login/validEmailAndPassword`、`/login/email`）。

#### Scenario: 登录请求与路径正确

- **WHEN** 用户在登录页提交账号与密码
- **THEN** App 向 `BASE_SERVER` 下 `auth/login`（或完整路径 `/api/v1/auth/login`）发起 POST 请求，请求体包含 `username`（表单“账号”，支持邮箱或用户名）与 `password`

#### Scenario: 登录成功后的存储与导航

- **WHEN** 后端返回 `code === 200` 且 `data` 包含 `token`、`userId`、`username`、`nickname`
- **THEN** App 将 `token`、`userId`、`username`、`nickname` 及展示用 `USER_NAME` 写入本地存储（如 MMKV），并进入主流程（如首页/主导航）

#### Scenario: 登录失败时的展示

- **WHEN** 后端返回非 200 或业务错误
- **THEN** App 在登录页展示后端返回的 `message`，不写入 token，不进入主流程

### Requirement: 已认证请求携带 JWT

登录成功后，所有需认证的 API 请求 SHALL 在请求头中携带 `auth-token: <JWT>`，与后端 `JwtAuthenticationFilter` 约定一致。

#### Scenario: 请求头包含 auth-token

- **WHEN** App 发起任意需认证的接口请求且本地已存在有效 token
- **THEN** 请求头 MUST 包含 `auth-token`，值为当前存储的 JWT

#### Scenario: 无 token 时不携带 auth-token

- **WHEN** 本地无 token 或用户未登录
- **THEN** 请求不携带 `auth-token` 头；若接口要求认证，后端返回 401，App 应引导至登录页

### Requirement: 登录页与表单行为

登录页 SHALL 保持现有 UI；表单“账号”字段作为 `username` 传入登录接口，密码字段作为 `password` 传入。不保留“先验证邮箱/手机再调 /login/email”的两步流程。

#### Scenario: 单次提交即完成登录

- **WHEN** 用户填写账号与密码并点击登录
- **THEN** App 仅调用一次 `POST /api/v1/auth/login`，不先调用其他验证接口

#### Scenario: 仅使用后端返回的用户信息

- **WHEN** 登录成功并写入存储
- **THEN** App 仅保存后端返回的 `token`、`userId`、`username`、`nickname` 及展示用字段，MUST NOT 依赖或持久化旧版 employee、corporation 等字段
