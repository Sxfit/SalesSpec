# 使用多阶段构建

# 第一阶段：构建阶段
FROM maven:3.9-eclipse-temurin-17 AS builder

WORKDIR /app

# 复制 pom.xml 并下载依赖(利用 Docker 缓存)
# 网络偶发截断会导致 "Premature end of Content-Length"，重试可规避
COPY pom.xml .
RUN mvn dependency:go-offline || mvn dependency:go-offline || mvn dependency:go-offline

# 复制源代码并构建
COPY src ./src
RUN mvn clean package -DskipTests

# 第二阶段：运行阶段
# 说明: alpine 变体在部分平台(如 Apple Silicon)上不存在对应架构镜像,
# 容易出现 "no match for platform in manifest" 错误,改用多架构支持的基础镜像。
FROM eclipse-temurin:17-jre

WORKDIR /app

# 从构建阶段复制 jar 包
COPY --from=builder /app/target/*.jar app.jar

# 创建日志目录
RUN mkdir -p /app/logs

# 暴露端口
EXPOSE 8080

# 设置 JVM 参数
ENV JAVA_OPTS=""
ENV SPRING_PROFILES_ACTIVE="prod"

# 启动应用
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -Djava.security.egd=file:/dev/./urandom -Dspring.profiles.active=$SPRING_PROFILES_ACTIVE -jar /app/app.jar"]
