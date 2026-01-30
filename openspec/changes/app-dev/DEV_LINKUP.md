# App DEV 环境联调说明

## 10.3 联调检查项

在 DEV 环境联调后端 API 时，建议确认以下项：

1. **Base URL**：`.env.dev` 中 `BASE_SERVER` 指向后端 DEV 地址（如 `https://api-dev.example.com` 或 `http://localhost:8080`）。
2. **认证**：登录接口 `/api/v1/auth/login` 返回 `code: '000'` 及 `data: { token, userId, username }`；未登录或 token 过期时接口返回 401，App 会跳转登录页。
3. **统一响应**：后端统一格式 `{ code, data, message }` 或 `{ code, data, msg }`；App 已兼容 `message` / `msg`。
4. **权限与错误码**：与 Web 端保持一致（如 401 未授权、403 无权限、业务 code 非 000 为业务错误）。
5. **各模块接口**：
   - 仪表盘：`/personal-leads/statistics`、待办数量（线索待办 listPage）
   - 线索：线索列表/详情/转化
   - 客户：客户列表/详情、转化接口
   - 机会：当前为占位，无后端时展示空态
   - 合同：合同列表/详情、状态筛选
   - 审批：审批列表/详情、同意/驳回
   - 待办/任务：待办 listPage、完成待办 `/todo/{id}/complete`
   - 通知：通知列表（若有）

联调完成后如有接口变更或错误码约定，可更新本文档或项目 README。
