#!/bin/bash
# 清理旧容器的脚本

echo "正在停止并删除旧容器..."

# 停止容器（忽略不存在的错误）
docker stop enterprise-mysql enterprise-redis enterprise-backend 2>/dev/null || true

# 删除容器（忽略不存在的错误）
docker rm enterprise-mysql enterprise-redis enterprise-backend 2>/dev/null || true

echo "清理完成！现在可以运行 'docker-compose up -d' 启动服务。"
