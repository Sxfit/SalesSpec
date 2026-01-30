# App 登录接入 /api/v1/auth/login

## Why

移动端 App 当前使用旧版 Vulcan 登录流程（`/vulcan/login/validEmailAndPassword`、`/login/email`），与后端统一认证接口不一致，无法复用云帆 CRM 的 `/api/v1/auth/login` 与 JWT 认证。需要将 App 登录统一为与 Web 一致的接口，实现用户名+密码登录并接入现有后端。

## What Changes

- **登录接口**：App 登录改为调用后端 `POST /api/v1/auth/login`，请求体 `{ username, password }`，响应体为统一 `Result<LoginResponse>`（`token`、`userId`、`username`、`nickname`）。
- **登录流程**：去掉原有“验证邮箱/手机 + 再调 /login/email”的两步流程，改为单次调用 `/api/v1/auth/login` 完成登录。
- **认证头**：登录成功后使用后端约定的 `auth-token` 请求头携带 JWT，与后端 `JwtAuthenticationFilter`（支持 `auth-token` 与 `Authorization: Bearer`）一致。
- **用户信息**：仅保存后端返回的 `token`、`userId`、`username`、`nickname` 及必要的展示用存储（如 `USER_NAME`），不再依赖旧版的 employee/corporation 等字段。
- **登录页**：保持现有登录页 UI，表单“账号”作为 `username` 传入接口（支持邮箱或用户名），密码不变。

## Capabilities

### New Capabilities

- `app-login`: App 端使用 `/api/v1/auth/login` 完成登录、Token 与用户信息存储、以及后续请求携带 `auth-token` 的认证流程。

### Modified Capabilities

- 无（仅 App 端实现调整，后端与 Web 行为不变）。

## Impact

- **受影响代码**：`frontend/app` 的认证服务（`authService.ts`）、请求头与存储（`requestHeaders.ts`、`constants/config.ts`）、启动与登录页（`SplashScreen.tsx`、`Login.tsx`）。
- **API**：仅使用既有 `POST /api/v1/auth/login`，无新接口。
- **依赖**：无新增依赖；需保证 App 的 `BASE_SERVER` 指向带 `/api/v1` 前缀的后端基址（或请求路径包含 `api/v1/auth/login`）。
