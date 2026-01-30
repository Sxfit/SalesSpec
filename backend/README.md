# Java 企业级开发

**核心框架与版本**

- **JDK 版本**: JDK 17 或 21 (LTS 版本)，推荐使用 Amazon Corretto 或 Eclipse Temurin 发行版。
- **主框架**: Spring Boot 3.x 系列，启用默认的 Spring Security 和 Spring Data JPA 依赖。
- **构建工具**: Maven (版本 ≥ 3.8) 或 Gradle (版本 ≥ 8.0)，需在 `pom.xml` 或 `build.gradle` 中明确锁定核心依赖版本。
- **中国区优化**: Maven 镜像源设置为阿里云镜像源，如 `https://maven.aliyun.com/repository/central`。

**项目结构与包规范**

- **代码结构**: 严格遵循 Spring Boot 标准目录布局。

- **包命名**: 使用反转域名格式，全部小写，如 `com.yourcompany.module`。

**API 与数据规范**

- **API 风格**: RESTful API，遵循 HTTP 语义。
- **响应格式**: 统一使用封装响应体，格式为：

```json
{
    "code": 200,       // 业务状态码，与HTTP状态码解耦
    "data": {},        // 成功时返回的数据体
    "message": "ok"    // 提示信息
}
```

- **全局异常处理**: 必须使用 `@ControllerAdvice` 实现全局异常处理器，将各类异常转换为统一的响应格式。
- **数据验证**: 在 DTO 上使用 Jakarta Validation 注解（如 `@NotBlank`, `@Email`），并在 Controller 方法参数前添加 `@Valid` 注解。

**数据库与持久层**

- **ORM 框架**: Spring Data JPA 作为主要数据访问抽象。
- **连接池**: 使用 HikariCP。
- **数据库迁移**: 使用 Flyway 或 Liquibase 管理数据库版本变更。
- **查询规范**: 简单查询使用 JPA 方法命名约定，复杂查询使用 `@Query` 注解或 QueryDSL。

**安全与质量约束**

- **代码风格**: 必须使用 [Google Java Format](https://github.com/google/google-java-format) 插件进行代码格式化。
- **依赖检查**: 使用 OWASP Dependency-Check 插件定期扫描第三方依赖漏洞。

## ✨ 特性

- **企业级架构**: 基于 Spring Boot 3.2 + Java 17，采用现代化技术栈
- **快速开发**: 内置代码生成器，一键生成 Entity、Mapper、Service、Controller
- **统一规范**: 统一的响应格式、异常处理、日志记录
- **多环境配置**: 开发、测试、生产环境隔离配置
- **安全认证**: 集成 Spring Security + JWT
- **持久层**: MyBatis-Plus + Druid 数据源
- **缓存**: Redis 集成
- **API 文档**: Knife4j (Swagger 3.0) 增强
- **容器化**: Docker + Docker Compose 一键部署

## 📦 技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| Spring Boot | 3.2.0 | 基础框架 |
| Java | 17 | 编程语言 |
| MyBatis-Plus | 3.5.5 | ORM 框架 |
| Druid | 1.2.20 | 数据库连接池 |
| Redis | - | 缓存中间件 |
| Knife4j | 4.4.0 | API 文档 |
| JWT | 0.12.3 | 安全认证 |
| Hutool | 5.8.24 | 工具类库 |

## 🚀 快速开始

### 环境要求

- JDK 17+
- Maven 3.8+
- MySQL 8.0+
- Redis 7.0+

### 1. 克隆项目

```bash
git clone <repository-url>
cd backend-framework
```

### 2. 创建数据库

**方式一:使用 Docker Compose (推荐)**

```bash
# 启动 MySQL 和 Redis
docker-compose up -d mysql redis

# 初始化数据库(自动执行 docker/mysql/init/init.sql)
```

**方式二:手动创建**

```sql
CREATE DATABASE enterprise_dev CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. 修改配置

编辑 `src/main/resources/application-dev.yml`，修改数据库和 Redis 连接信息：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/enterprise_dev?...
    username: your_username
    password: your_password
  data:
    redis:
      host: localhost
      port: 6379
```

### 4. 启动项目

**方式一：Docker Compose 一键启动（推荐）**

```bash
# 仅启动/创建容器，使用已有镜像，不会重新编译
docker-compose up -d

# 修改代码后需要重新构建镜像时使用
docker-compose up -d --build
```

**方式二：本地用 Maven 运行（需已启动 MySQL、Redis）**

```bash
# 使用默认配置
mvn spring-boot:run

# 使用 dev 配置
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

**方式三：Maven 运行 + 改完即编译（配合 DevTools 自动重启）**

终端 1 启动应用，终端 2 运行监听脚本，改完代码保存后会自动执行 `mvn compile`，DevTools 检测到 classpath 变化后自动重启：

```bash
# 终端 1
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# 终端 2：监听 src 变更并编译（二选一）
./watch-compile.sh   # 依赖 fswatch，macOS: brew install fswatch
python watch-compile.py   # 依赖 Python + watchdog，pip install watchdog
```

### 5. 访问 API 文档与 API 版本

- **API 基址（版本前缀）**：所有接口统一使用 `context-path: /api/v1`（见 `application.yml`），即基址为 `http://localhost:8080/api/v1`。调用接口时必须带此前缀，例如 `http://localhost:8080/api/v1/todo/page`，不能使用 `http://localhost:8080/todo/page`。
- **文档地址**：启动成功后访问 [http://localhost:8080/api/v1/doc.html](http://localhost:8080/api/v1/doc.html)。

## 🎯 快速开发指南

### 使用代码生成器

代码生成器可以快速生成 Entity、Mapper、Service、Controller，极大提高开发效率。

1. **修改数据库连接**

编辑 `src/main/java/com/enterprise/backend/generator/CodeGenerator.java`:

```java
String url = "jdbc:mysql://localhost:3306/your_database?...";
String username = "root";
String password = "your_password";
```

1. **配置要生成的表**

```java
.builder.addInclude("table1", "table2", "table3") // 添加表名
```

1. **运行生成器**

运行 `CodeGenerator.main()` 方法，即可生成代码。

### 创建新模块

以创建一个 `Product` 产品模块为例：

1. 创建数据库表：

```sql
CREATE TABLE `product` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '产品名称',
  `price` decimal(10,2) NOT NULL COMMENT '价格',
  `stock` int NOT NULL DEFAULT '0' COMMENT '库存',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='产品表';
```

1. **使用代码生成器**生成基础代码

2. 根据业务需求扩展 Service 和 Controller

### 项目结构

```
src/main/java/com/enterprise/backend/
├── common/              # 公共模块
│   ├── entity/         # 基础实体
│   ├── exception/      # 异常定义
│   ├── result/         # 响应封装
│   └── util/           # 工具类
├── config/             # 配置类
├── controller/         # 控制器
├── entity/             # 实体类
├── mapper/             # 数据访问层
├── service/            # 业务逻辑层
├── generator/          # 代码生成器
└── BackendApplication.java  # 启动类
```

## 🐳 Docker 部署

### 使用 Docker Compose 一键启动

```bash
docker-compose up -d
```

这将启动：

- MySQL 8.0 (端口 3306)
- Redis 7 (端口 6379)
- 应用服务 (端口 8080)

### 单独构建应用镜像

```bash
docker build -t enterprise-backend:1.0.0 .
docker run -p 8080:8080 enterprise-backend:1.0.0
```

## 📋 核心功能

### 1. 统一响应格式

所有接口统一返回 `Result<T>` 格式：

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {...},
  "timestamp": 1234567890
}
```

### 2. 全局异常处理

自动捕获并处理各类异常：

- `BusinessException`: 业务异常
- `MethodArgumentNotValidException`: 参数校验异常
- `RuntimeException`: 运行时异常

### 3. 参数校验

使用 `@Validated` 和 Jakarta Validation 注解：

```java
@PostMapping
public Result<Void> save(@Validated @RequestBody User user) {
    // ...
}
```

### 4. 分页查询

```java
@GetMapping("/page")
public Result<Page<User>> page(
    @RequestParam(defaultValue = "1") Integer current,
    @RequestParam(defaultValue = "10") Integer size
) {
    Page<User> page = new Page<>(current, size);
    return Result.success(userService.page(page));
}
```

### 5. 逻辑删除

所有实体继承 `BaseEntity`，自动支持逻辑删除：

```java
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_user")
public class User extends BaseEntity {
    // 字段定义
}
```

## 🔧 配置说明

### 多环境配置

- `application.yml`: 主配置文件
- `application-dev.yml`: 开发环境
- `application-test.yml`: 测试环境
- `application-prod.yml`: 生产环境

切换环境：

```bash
java -jar app.jar --spring.profiles.active=prod
```

### JWT 配置

在 `application.yml` 中配置：

```yaml
jwt:
  secret: your-secret-key-at-least-256-bits
  expiration: 86400000  # 24小时(毫秒)
```

## 📝 API 文档

项目集成 Knife4j，启动后访问：<http://localhost:8080/api/v1/doc.html>

提供以下功能：

- 在线调试 API
- 查看接口文档
- 导出接口文档
- Mock 数据

## 🔐 安全建议

1. **生产环境**：
   - 修改 JWT secret 为复杂密钥
   - 修改数据库密码
   - 设置 Redis 密码
   - 关闭 Knife4j 文档
   - 启用 HTTPS

2. **配置外化**：
   - 使用环境变量配置敏感信息
   - 不要将密码提交到版本控制
