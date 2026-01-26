# 后端约定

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
- **API 文档**: 生产环境 API 必须使用 Spring Doc OpenAPI 3 生成交互式文档（访问路径为 `/v3/api-docs` 和 `/swagger-ui.html`）。
