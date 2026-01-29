# 测试修复说明

## 已修复的问题

### 1. 编译错误修复

#### Lead 实体缺少字段
- ✅ 添加了 `lastFollowTime`（最后跟进时间）字段
- ✅ 添加了 `convertTime`（转换时间）字段

#### LambdaQueryWrapper 类型推断问题
- ✅ **TodoController.statistics()**: 修复了 `new LambdaQueryWrapper<>(wrapper)` 的类型推断问题，改为重新构建 wrapper
- ✅ **PersonalLeadController.statistics()**: 同样修复了类型推断问题

#### 测试代码类型问题
- ✅ **TodoServiceImplTest**: 将 `thenReturn(true)` 改为 `thenReturn(1)`（MyBatis-Plus 返回 int）

### 2. 测试运行时错误修复

#### ServiceImpl 测试中的 NullPointerException
**问题**: `@InjectMocks` 创建的 ServiceImpl 实例中，`baseMapper` 为 null

**解决方案**: 在 `@BeforeEach` 方法中使用反射设置 `baseMapper`：

```java
@BeforeEach
void setUp() throws Exception {
    // 设置 baseMapper
    Field baseMapperField = ServiceImpl.class.getDeclaredField("baseMapper");
    baseMapperField.setAccessible(true);
    baseMapperField.set(todoService, todoMapper);
    // ...
}
```

**修复的文件**:
- `TodoServiceImplTest.java`
- `PersonalLeadServiceImplTest.java`

#### Controller 测试中的 401/403 错误
**问题**: Spring Security 拦截了测试请求

**解决方案**: 在 `@WebMvcTest` 中排除 Security 自动配置：

```java
@WebMvcTest(controllers = TodoController.class, excludeAutoConfiguration = {
    org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class
})
```

**修复的文件**:
- `TodoControllerTest.java`

#### Mock 方法缺失
**问题**: 某些测试中缺少必要的 mock（如 `selectCount` 用于唯一性校验）

**解决方案**: 在相关测试中添加 mock：

```java
when(todoMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(0L);
```

**修复的测试**:
- `testCreateTodo_Success`
- `testCreateTodo_WithLeadId_AutoFillBrandInfo`
- `testUpdateTodo_Success`
- `testUpdateTodo_CompletedTodo_OnlyAllowUpdateVisitDetails`
- `testCreatePersonalLead_MissingContactInfo_ThrowsException`
- `testCreatePersonalLead_MissingLeadSource_ThrowsException`

## 测试运行状态

### 编译状态
✅ **测试代码编译成功** (`mvn test-compile`)

### 运行测试
由于当前环境限制（Maven 无法写入本地仓库），测试需要在你的本机运行：

```bash
cd backend
mvn test
```

## 测试覆盖

### TodoServiceImplTest
- ✅ 创建待办（成功、时间校验、拜访形式校验、关联线索自动填充）
- ✅ 更新待办（成功、已完成待办限制）
- ✅ 完成待办（成功、状态不可逆流）
- ✅ 删除待办（成功、已完成待办限制）

### PersonalLeadServiceImplTest
- ✅ 创建个人线索（缺少联系方式、缺少线索来源）
- ✅ 权限检查（归属人匹配、非归属人、主管同部门、主管不同部门）
- ✅ 释放线索（空列表）

### TodoControllerTest
- ✅ 所有 REST API 端点测试
- ✅ 请求/响应格式验证

## 注意事项

1. **baseMapper 设置**: ServiceImpl 测试中必须通过反射设置 baseMapper，否则 `getById`、`save`、`updateById` 等方法会抛出 NullPointerException

2. **Security 配置**: Controller 测试中需要排除 Security 自动配置，否则会返回 401/403

3. **Mock 完整性**: 确保所有数据库操作都已 mock，特别是：
   - `selectById` - 用于查询
   - `insert` - 用于创建
   - `updateById` - 用于更新
   - `deleteById` - 用于删除
   - `selectCount` - 用于唯一性校验和统计

4. **返回值类型**: MyBatis-Plus 的 `updateById` 和 `deleteById` 返回 `int`（受影响行数），不是 `boolean`

## 下一步

1. 在本机运行 `mvn test` 验证所有测试通过
2. 启动服务并使用 `TESTING.md` 中的 API 测试指南进行手动测试
3. 继续实现其他模块（线索转客户流程等）
