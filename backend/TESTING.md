# 已完成模块测试指南

后端 API 统一前缀：`/api/v1`，即完整基址为 `http://localhost:8080/api/v1`。

---

## 一、运行单元测试

在项目根目录 `backend/` 下执行：

```bash
# 运行所有测试
mvn test

# 仅运行待办模块测试
mvn test -Dtest=TodoServiceImplTest,TodoControllerTest

# 仅运行待办服务层测试
mvn test -Dtest=TodoServiceImplTest

# 仅运行待办控制器测试
mvn test -Dtest=TodoControllerTest
```

若遇 Maven 本地仓库权限问题，可设置 `MAVEN_OPTS` 或使用有写权限的 `.m2` 目录。

---

## 二、启动服务后手动测试 API

### 1. 启动后端

```bash
cd backend

# 需先启动 MySQL、Redis（如使用 docker-compose）
docker-compose up -d mysql redis

# 启动应用（使用 dev 配置）
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

服务启动后，API 文档：http://localhost:8080/api/v1/doc.html

---

### 2. 待办模块 `/api/v1/todo`

| 操作       | 方法 | URL                    | 说明 |
|------------|------|------------------------|------|
| 分页查询   | GET  | /api/v1/todo/page         | 参数: current, size, brandName, todoStatus, visitMethod 等 |
| 详情       | GET  | /api/v1/todo/{id}         | 路径参数: id |
| 新增       | POST | /api/v1/todo              | Body: JSON 见下 |
| 更新       | PUT  | /api/v1/todo/{id}         | Body: 同新增字段 |
| 完成待办   | POST | /api/v1/todo/{id}/complete | 参数: cooperationIntent, salesStage, visitDetails |
| 删除       | DELETE | /api/v1/todo/{id}       | 仅未完成可删 |
| 统计       | GET  | /api/v1/todo/statistics   | 可选: belongEmployeeId, participantId |

**新增待办示例 Body（JSON）：**

```json
{
  "todoContent": "明天10:00电话回访测试客户",
  "brandName": "测试品牌",
  "brandCountry": "CN",
  "contactName": "张三",
  "contactPhone": "13800138000",
  "startTime": "2026-01-30T10:00:00",
  "endTime": "2026-01-30T11:00:00",
  "visitMethod": "1",
  "belongEmployeeId": 1,
  "belongEmployeeName": "测试用户"
}
```

**curl 示例：**

```bash
# 新增待办
curl -X POST "http://localhost:8080/api/v1/todo" \
  -H "Content-Type: application/json" \
  -d '{"todoContent":"测试待办","brandName":"品牌A","brandCountry":"CN","contactName":"李四","contactPhone":"13900000000","startTime":"2026-01-30T10:00:00","endTime":"2026-01-30T11:00:00","visitMethod":"1","belongEmployeeId":1,"belongEmployeeName":"测试用户"}'

# 分页查询
curl "http://localhost:8080/api/v1/todo/page?current=1&size=20"

# 统计
curl "http://localhost:8080/api/v1/todo/statistics"
```

---

### 3. 个人线索模块 `/api/v1/personal-leads`

| 操作         | 方法 | URL                           | 说明 |
|--------------|------|-------------------------------|------|
| 分页查询     | GET  | /api/v1/personal-leads/page     | 必传: userId；可选: deptId, isManager, leadStatus, customerName 等 |
| 详情         | GET  | /api/v1/personal-leads/{id}     | 必传: userId；可选: deptId, isManager（权限校验） |
| 新增         | POST | /api/v1/personal-leads          | 必传: userId, userName；可选: deptId |
| 更新         | PUT  | /api/v1/personal-leads/{id}     | 必传: userId；可选: deptId, isManager |
| 更新状态     | PUT  | /api/v1/personal-leads/{id}/status | 参数: newStatus(PENDING/FOLLOWING/CONVERTED), userId, deptId, isManager |
| 释放回公海池 | POST | /api/v1/personal-leads/release  | Body: leadIds 数组；参数: userId, deptId, isManager |
| 状态历史     | GET  | /api/v1/personal-leads/{id}/status-history | 参数: userId, deptId, isManager |
| 统计         | GET  | /api/v1/personal-leads/statistics | 参数: userId, deptId, isManager |

**新增个人线索示例 Body：**

```json
{
  "customerName": "品牌B",
  "brandCountry": "CN",
  "contactName": "王五",
  "contactPhone": "13700000000",
  "contactEmail": "wang@example.com",
  "leadSource": "ONLINE_AD"
}
```

**curl 示例：**

```bash
# 新增个人线索（需带 userId, userName）
curl -X POST "http://localhost:8080/api/v1/personal-leads?userId=1&userName=admin" \
  -H "Content-Type: application/json" \
  -d '{"customerName":"品牌B","brandCountry":"CN","contactName":"王五","contactPhone":"13700000000","leadSource":"ONLINE_AD"}'

# 分页查询（当前用户 1，非主管）
curl "http://localhost:8080/api/v1/personal-leads/page?current=1&size=20&userId=1"

# 统计
curl "http://localhost:8080/api/v1/personal-leads/statistics?userId=1"
```

---

### 4. 公海池模块 `/api/v1/lead-pool`

与现有实现一致，用于：创建线索、分配线索、导入导出等。分配后线索会进入个人线索（ownerId 不为空，状态 FOLLOWING）。

---

### 5. 自动分配规则模块 `/api/v1/assignment-rules`

| 操作   | 方法   | URL                              |
|--------|--------|----------------------------------|
| 分页   | GET    | /api/v1/assignment-rules/page     |
| 详情   | GET    | /api/v1/assignment-rules/{id}     |
| 新增   | POST   | /api/v1/assignment-rules          |
| 更新   | PUT    | /api/v1/assignment-rules/{id}     |
| 删除   | DELETE | /api/v1/assignment-rules/{id}      |

定时任务（无需调 API）：

- **自动分配**：每 5 分钟执行，将公海池中未分配且匹配规则来源的线索按规则分配。
- **回收**：每小时执行，将启用“单次回收”且超时未跟进的线索回收至公海池。

---

## 三、各模块测试要点

### 待办模块

- 创建：结束时间必须晚于开始时间；拜访形式必填；关联线索时可自动带出品牌/联系人。
- 完成：可填合作意向、销售阶段、访问详情；若关联线索会生成跟进记录并更新线索状态为跟进中。
- 删除：仅未完成可删除；已完成仅可改访问详情。

### 个人线索模块

- 权限：普通用户仅能看归属人=自己的线索；主管（isManager=true）可看归属人=自己或部门=自己部门的线索。
- 状态：仅允许 待处理(PENDING) → 跟进中(FOLLOWING) → 已转化(CONVERTED)，不可逆。
- 已转化：不可再改品牌名称、品牌国家；可改联系人、电话、备注等。
- 释放：归属人或主管可释放，线索回到公海池（ownerId/departmentId 清空，状态 NEW）。

### 自动分配规则

- 分配策略：RANDOM / SEQUENCE / WEIGHTED（权重 1–9999）。
- 回收：recycleMode=SINGLE、recycleEnabled=1、recycleTimeoutHours 有效时，定时任务会按超时时间回收。

---

## 四、测试检查清单

- [ ] 待办：创建、分页、详情、完成、删除、统计
- [ ] 个人线索：创建、分页（含 userId/deptId/isManager）、更新、状态流转、释放、统计
- [ ] 公海池：创建线索、分配线索（与个人线索联动）
- [ ] 自动分配规则：CRUD；观察定时任务或造数后等待 5 分钟/1 小时验证分配与回收

完成上述请求与清单即可覆盖当前已实现模块的主要功能。
