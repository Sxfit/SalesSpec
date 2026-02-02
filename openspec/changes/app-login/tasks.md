## 1. 认证服务与登录接口

- [x] 1.1 将 App 登录改为调用 `POST /api/v1/auth/login`（请求体 `{ username, password }`），移除对 `/vulcan/login/validEmailAndPassword`、`/login/email` 的调用；解析统一响应 `Result<LoginResponse>`（`token`、`userId`、`username`、`nickname`）
- [x] 1.2 登录成功后仅将 `token`、`userId`、`username`、`nickname` 及展示用 `USER_NAME` 写入本地存储（MMKV）；删除对旧版 employee、corporation 等字段的读写与依赖

## 2. 请求头与认证头

- [x] 2.1 在所有需认证的 API 请求中统一添加请求头 `auth-token: <JWT>`（从存储读取 token），与后端 `JwtAuthenticationFilter` 约定一致
- [x] 2.2 确保 `BASE_SERVER` 或请求路径能正确拼出 `/api/v1/auth/login`；无 token 时不携带 `auth-token`，401 时引导至登录页

## 3. 登录页与流程

- [x] 3.1 保持登录页现有 UI；将表单“账号”作为 `username`、密码作为 `password` 传入登录接口；去掉“先验证邮箱/手机再调 /login/email”的两步流程，改为单次提交即调用 `POST /api/v1/auth/login`
- [x] 3.2 登录失败时在登录页展示后端返回的 `message`；登录成功则写存储并进入主流程（如 SplashScreen 判断后跳转首页/主导航）

## 4. 启动与导航

- [x] 4.1 在 SplashScreen（或启动入口）中根据本地是否存有有效 token 决定跳转登录页或主流程；与上述存储字段（token、userId、username、nickname、USER_NAME）一致
- [x] 4.2 运行 lint/TypeScript 检查，确认涉及文件（如 authService、requestHeaders、config、SplashScreen、Login）无报错；可选补充登录流程的简单单测或手动验证
