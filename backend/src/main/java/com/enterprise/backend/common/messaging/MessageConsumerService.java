package com.enterprise.backend.common.messaging;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.function.Consumer;

/**
 * 消息消费者服务
 *
 * 仅当 spring.rabbitmq.enabled=true 时加载。
 * 提供消息消费的通用处理逻辑,
 * 支持消息重试、失败处理、日志记录
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(name = "spring.rabbitmq.enabled", havingValue = "true")
public class MessageConsumerService {

    private final ObjectMapper objectMapper;

    /**
     * 处理通知队列消息
     */
    @RabbitListener(queues = RabbitMQConfig.NOTIFICATION_QUEUE)
    public void handleNotificationMessage(Map<String, Object> message) {
        processMessage(message, "通知", this::handleNotification);
    }

    /**
     * 处理AI任务队列消息
     */
    @RabbitListener(queues = RabbitMQConfig.AI_TASK_QUEUE)
    public void handleAITaskMessage(Map<String, Object> message) {
        processMessage(message, "AI任务", this::handleAITask);
    }

    /**
     * 处理分配任务队列消息
     */
    @RabbitListener(queues = RabbitMQConfig.ASSIGNMENT_QUEUE)
    public void handleAssignmentMessage(Map<String, Object> message) {
        processMessage(message, "分配任务", this::handleAssignment);
    }

    /**
     * 处理导入导出队列消息
     */
    @RabbitListener(queues = RabbitMQConfig.IMPORT_EXPORT_QUEUE)
    public void handleImportExportMessage(Map<String, Object> message) {
        processMessage(message, "导入导出", this::handleImportExport);
    }

    /**
     * 处理死信队列消息
     */
    @RabbitListener(queues = RabbitMQConfig.DEAD_LETTER_QUEUE)
    public void handleDeadLetterMessage(Map<String, Object> message) {
        log.error("收到死信消息: {}", message);
        // 死信消息需要人工处理或记录到数据库
        handleDeadLetter(message);
    }

    /**
     * 通用消息处理方法
     *
     * @param message     消息内容
     * @param messageType 消息类型描述
     * @param handler     消息处理器
     */
    private void processMessage(Map<String, Object> message, String messageType, Consumer<Map<String, Object>> handler) {
        String messageId = (String) message.get("messageId");
        log.info("收到{}消息: messageId={}", messageType, messageId);

        try {
            handler.accept(message);
            log.info("{}消息处理成功: messageId={}", messageType, messageId);
        } catch (Exception e) {
            log.error("{}消息处理失败: messageId={}", messageType, messageId, e);
            handleRetry(message, e);
        }
    }

    /**
     * 处理通知消息
     *
     * @param message 消息内容
     */
    protected void handleNotification(Map<String, Object> message) {
        String type = (String) message.get("type");
        log.info("处理通知消息: type={}", type);
        // TODO: 根据通知类型调用相应的通知服务
        // - 线索分配通知 -> 发送邮件/企微通知
        // - 线索回收通知 -> 发送邮件/企微通知
        // - 待办提醒通知 -> 发送邮件/企微通知
    }

    /**
     * 处理AI任务消息
     *
     * @param message 消息内容
     */
    protected void handleAITask(Map<String, Object> message) {
        String type = (String) message.get("type");
        log.info("处理AI任务消息: type={}", type);
        // TODO: 根据任务类型执行相应的AI任务
        // - AI爬虫任务 -> 调用爬虫服务抓取数据
        // - 线索结构化任务 -> 调用AI服务结构化数据
    }

    /**
     * 处理分配任务消息
     *
     * @param message 消息内容
     */
    protected void handleAssignment(Map<String, Object> message) {
        String type = (String) message.get("type");
        log.info("处理分配任务消息: type={}", type);
        // TODO: 根据任务类型执行相应的分配任务
        // - 自动分配任务 -> 按规则分配线索
        // - 回收任务 -> 扫描并回收超时线索
    }

    /**
     * 处理导入导出任务消息
     *
     * @param message 消息内容
     */
    protected void handleImportExport(Map<String, Object> message) {
        String type = (String) message.get("type");
        log.info("处理导入导出任务消息: type={}", type);
        // TODO: 根据任务类型执行相应的导入导出任务
        // - 导入任务 -> 解析Excel并导入数据
        // - 导出任务 -> 生成Excel并返回下载链接
    }

    /**
     * 处理死信消息
     *
     * @param message 死信消息内容
     */
    protected void handleDeadLetter(Map<String, Object> message) {
        // 记录到数据库或监控系统
        log.error("死信消息需要人工处理: {}", message);
        // TODO: 将死信消息保存到数据库,供管理员处理
    }

    /**
     * 处理消息重试
     *
     * @param message 消息内容
     * @param e       异常
     */
    private void handleRetry(Map<String, Object> message, Exception e) {
        String messageId = (String) message.get("messageId");
        Integer retryCount = (Integer) message.getOrDefault("retryCount", 0);
        Integer maxRetryCount = (Integer) message.getOrDefault("maxRetryCount", 3);

        if (retryCount < maxRetryCount) {
            // 增加重试次数并重新发送
            message.put("retryCount", retryCount + 1);
            log.info("消息重试: messageId={}, retryCount={}/{}", messageId, retryCount + 1, maxRetryCount);
            // TODO: 将消息重新发送到队列
        } else {
            // 超过最大重试次数,发送到死信队列
            log.error("消息重试次数超限,发送到死信队列: messageId={}", messageId);
            // TODO: 发送到死信队列
        }
    }

    /**
     * 注册消息处理器
     *
     * @param queue    队列名称
     * @param handler  消息处理器
     */
    public void registerHandler(String queue, Consumer<Map<String, Object>> handler) {
        // 动态注册消息处理器
        log.info("注册消息处理器: queue={}", queue);
        // TODO: 使用反射或动态代理实现
    }

    /**
     * 批量消费消息
     *
     * @param messages 消息列表
     * @param handler  消息处理器
     */
    public void batchProcess(java.util.List<Map<String, Object>> messages, Consumer<Map<String, Object>> handler) {
        log.info("批量处理消息: count={}", messages.size());
        for (Map<String, Object> message : messages) {
            try {
                handler.accept(message);
            } catch (Exception e) {
                log.error("批量处理消息失败: messageId={}", message.get("messageId"), e);
            }
        }
    }
}
