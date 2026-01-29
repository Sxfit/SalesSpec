## Why

目前系统已完成 Web 管理后台和后端服务，但移动端业务场景（外勤销售、即时审批、线索跟进）缺乏支持。销售团队在外无法及时查看客户信息、跟进线索、处理审批，影响业务效率和客户体验。急需开发 App 端以覆盖移动办公场景。

## What Changes

- 新增 React Native App 端（iOS/Android），覆盖 CRM 核心业务场景
- 实现仪表盘、线索管理、客户管理、机会管理、合同管理、审批流、任务日程、消息通知等模块
- 与现有后端 API 对接，共享业务逻辑和数据
- 支持离线缓存、弱网适配、本地数据持久化

## Capabilities

### New Capabilities
- `app-dashboard`: App 端首页仪表盘，展示业绩数据、待办事项、快捷入口
- `app-lead`: 线索管理，线索列表、详情、跟进记录、状态流转、线索转化
- `app-customer`: 客户管理，客户列表、详情、联系人、跟进历史、地图定位
- `app-opportunity`: 机会管理，销售漏斗、机会看板、阶段推进、赢单/输单
- `app-contract`: 合同管理，合同列表、详情、状态追踪、签署流程
- `app-approval`: 审批流，审批列表、处理审批、审批历史
- `app-task`: 任务与日程，我的任务、日程安排、任务提醒
- `app-notification`: 消息通知，系统通知、业务提醒、即时消息

### Modified Capabilities
- 无（App 端为全新能力，不涉及现有能力变更）

## Impact

- **新增**: `frontend/app/` 目录，React Native 项目代码
- **新增**: App 端 API 调用层（复用后端接口）
- **新增**: App 端状态管理、缓存、本地存储
- **影响**: 后端无需变更（App 复用现有 API）
