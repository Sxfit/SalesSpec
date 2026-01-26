# 线索来源管理模块 - 开发指南

## 已完成功能

### 后端 ✅
1. **数据库表结构**
   - 创建 `lead_source` 表
   - 包含所有必要字段和索引
   - 支持逻辑删除

2. **实体类和Repository**
   - `LeadSource` 实体类
   - `LeadSourceRepository` 接口
   - 支持JPA和MyBatis-Plus

3. **DTO类**
   - `LeadSourceCreateRequest` - 创建请求
   - `LeadSourceUpdateRequest` - 更新请求
   - `LeadSourceResponse` - 响应对象
   - `PageResponse<T>` - 分页响应

4. **Service层**
   - `LeadSourceService` 服务类
   - CRUD完整实现
   - 唯一性校验
   - 分页查询
   - 启用状态切换

5. **Controller层**
   - `LeadSourceController` REST API
   - OpenAPI文档注解
   - 统一响应格式

6. **单元测试**
   - `LeadSourceServiceTest` 测试类
   - 覆盖核心业务逻辑

### 前端 ✅
1. **类型定义**
   - `LeadSource` 接口
   - `LeadSourceQueryParams` 查询参数
   - `ApiResponse` 响应类型

2. **API服务**
   - `leadSourceService` API客户端
   - 完整的CRUD方法

3. **状态管理**
   - Jotai atoms定义
   - 列表数据、加载状态、分页信息

4. **页面组件**
   - `LeadSourceListScreen` - 列表页
   - `LeadSourceFormScreen` - 表单页(新增/编辑)

## API接口文档

### 基础路径
```
http://localhost:8080/api/v1/lead-sources
```

### 接口列表

#### 1. 创建线索来源
```http
POST /api/v1/lead-sources
Content-Type: application/json

{
  "sourceName": "官网",
  "businessLine": "渠道",
  "enabled": true,
  "externallyVisible": false,
  "description": "官方网站"
}
```

#### 2. 更新线索来源
```http
PUT /api/v1/lead-sources/{id}
Content-Type: application/json

{
  "sourceName": "新官网",
  "businessLine": "直营",
  "enabled": false,
  "externallyVisible": true,
  "description": "更新后的描述"
}
```

#### 3. 删除线索来源
```http
DELETE /api/v1/lead-sources/{id}
```

#### 4. 查询详情
```http
GET /api/v1/lead-sources/{id}
```

#### 5. 分页查询
```http
GET /api/v1/lead-sources?sourceName=官网&businessLine=渠道&enabled=true&page=1&pageSize=20&sortField=updated_at&sortOrder=desc
```

#### 6. 切换启用状态
```http
PATCH /api/v1/lead-sources/{id}/toggle-enabled
```

## 运行项目

### 后端启动
```bash
cd backend

# 确保MySQL已启动并创建数据库
mysql -u root -p
CREATE DATABASE crm_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 配置数据库连接
# 编辑 src/main/resources/application.yml

# 启动应用
mvn clean install
mvn spring-boot:run

# 访问API文档
open http://localhost:8080/api/swagger-ui.html
```

### 前端启动
```bash
cd frontend

# 安装依赖
npm install

# iOS
npm run ios

# Android
npm run android

# 类型检查
npm run typecheck
```

## 测试

### 后端测试
```bash
cd backend

# 运行所有测试
mvn test

# 运行特定测试类
mvn test -Dtest=LeadSourceServiceTest
```

### 前端测试
```bash
cd frontend

# 运行测试
npm test

# 测试覆盖率
npm test -- --coverage
```

## 下一步工作

1. **完善前端功能**
   - [ ] 实现查询表单组件
   - [ ] 添加新增/编辑按钮跳转
   - [ ] 实现删除确认对话框
   - [ ] 添加加载动画和错误处理

2. **国际化支持**
   - [ ] 创建中英文语言包
   - [ ] 实现语言切换功能
   - [ ] 替换硬编码文案

3. **性能优化**
   - [ ] 使用Flash List优化列表渲染
   - [ ] 添加虚拟滚动
   - [ ] 实现数据缓存

4. **用户体验优化**
   - [ ] 添加骨架屏
   - [ ] 优化表单验证提示
   - [ ] 添加操作反馈动画

5. **集成测试**
   - [ ] 前后端联调测试
   - [ ] 端到端测试
   - [ ] 性能测试

## 技术栈总结

### 后端
- Spring Boot 3.2.0
- Spring Data JPA
- MyBatis-Plus 3.5.5
- MySQL 8.0+
- Redis
- Flyway
- Maven

### 前端
- React Native 0.73.0
- TypeScript 5.3
- Jotai 2.6
- Formik
- Yup
- React Navigation v7

## 注意事项

1. **数据校验**
   - 后端使用 Jakarta Validation
   - 前端使用 Yup schema
   - 唯一性校验在后端实现

2. **错误处理**
   - 后端统一异常处理
   - 前端统一错误提示

3. **状态管理**
   - 使用 Jotai atoms
   - 避免过度使用 useState
   - 合理使用 useAtom 和 useSetAtom

4. **代码风格**
   - 后端使用 Google Java Format
   - 前端使用 Prettier
   - 提交前运行格式化工具

## 参考文档

- [OpenSpec规范](../openspec/AGENTS.md)
- [后端约定](../openspec/backend.md)
- [前端约定](../openspec/fontend.md)
- [项目README](../README.md)
