package com.enterprise.backend.common.messaging;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.core.MessageDeliveryMode;
import org.springframework.amqp.core.MessageProperties;
import org.springframework.amqp.rabbit.connection.CorrelationData;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

/**
 * 消息生产者服务
 *
 * 仅当 spring.rabbitmq.enabled=true 时加载。
 * 提供发送消息的通用方法,
 * 支持同步/异步发送、消息确认、消息返回
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(name = "spring.rabbitmq.enabled", havingValue = "true")
public class MessageProducerService {

    private final RabbitTemplate rabbitTemplate;

    /**
     * 发送消息到指定队列
     *
     * @param exchange   交换器
     * @param routingKey 路由键
     * @param message    消息对象
     */
    public void send(String exchange, String routingKey, Object message) {
        try {
            rabbitTemplate.convertAndSend(exchange, routingKey, message);
            log.info("消息发送成功: exchange={}, routingKey={}, messageType={}",
                    exchange, routingKey, message.getClass().getSimpleName());
        } catch (AmqpException e) {
            log.error("消息发送失败: exchange={}, routingKey={}", exchange, routingKey, e);
            throw e;
        }
    }

    /**
     * 发送消息(带消息ID)
     *
     * @param exchange   交换器
     * @param routingKey 路由键
     * @param message    消息对象
     * @param messageId  消息ID
     */
    public void send(String exchange, String routingKey, Object message, String messageId) {
        try {
            CorrelationData correlationData = new CorrelationData(messageId);
            rabbitTemplate.convertAndSend(exchange, routingKey, message, correlationData);
            log.info("消息发送成功: exchange={}, routingKey={}, messageId={}",
                    exchange, routingKey, messageId);
        } catch (AmqpException e) {
            log.error("消息发送失败: exchange={}, routingKey={}, messageId={}",
                    exchange, routingKey, messageId, e);
            throw e;
        }
    }

    /**
     * 发送延迟消息
     *
     * @param exchange   交换器
     * @param routingKey 路由键
     * @param message    消息对象
     * @param delay      延迟时间(毫秒)
     */
    public void sendDelayed(String exchange, String routingKey, Object message, long delay) {
        try {
            rabbitTemplate.convertAndSend(exchange, routingKey, message, msg -> {
                // 设置延迟时间
                msg.getMessageProperties().setDelay((int) delay);
                // 设置持久化
                msg.getMessageProperties().setDeliveryMode(MessageDeliveryMode.PERSISTENT);
                return msg;
            });
            log.info("延迟消息发送成功: exchange={}, routingKey={}, delay={}ms",
                    exchange, routingKey, delay);
        } catch (AmqpException e) {
            log.error("延迟消息发送失败: exchange={}, routingKey={}", exchange, routingKey, e);
            throw e;
        }
    }

    /**
     * 发送通知消息
     *
     * @param routingKey 路由键
     * @param message    消息对象
     */
    public void sendNotification(String routingKey, Object message) {
        send(RabbitMQConfig.NOTIFICATION_EXCHANGE, routingKey, message);
    }

    /**
     * 发送AI任务消息
     *
     * @param routingKey 路由键
     * @param message    消息对象
     */
    public void sendAITask(String routingKey, Object message) {
        send(RabbitMQConfig.AI_TASK_EXCHANGE, routingKey, message);
    }

    /**
     * 发送分配任务消息
     *
     * @param routingKey 路由键
     * @param message    消息对象
     */
    public void sendAssignmentTask(String routingKey, Object message) {
        send(RabbitMQConfig.ASSIGNMENT_EXCHANGE, routingKey, message);
    }

    /**
     * 发送导入导出任务消息
     *
     * @param routingKey 路由键
     * @param message    消息对象
     */
    public void sendImportExportTask(String routingKey, Object message) {
        send(RabbitMQConfig.IMPORT_EXPORT_EXCHANGE, routingKey, message);
    }

    /**
     * 异步发送消息
     *
     * @param exchange   交换器
     * @param routingKey 路由键
     * @param message    消息对象
     * @return CompletableFuture
     */
    public CompletableFuture<Void> sendAsync(String exchange, String routingKey, Object message) {
        return CompletableFuture.runAsync(() -> send(exchange, routingKey, message));
    }

    /**
     * 发送消息并等待确认
     *
     * @param exchange   交换器
     * @param routingKey 路由键
     * @param message    消息对象
     * @param timeout    超时时间(毫秒)
     * @return 是否发送成功
     */
    public boolean sendWithConfirm(String exchange, String routingKey, Object message, long timeout) {
        String messageId = UUID.randomUUID().toString();
        CorrelationData correlationData = new CorrelationData(messageId);

        try {
            rabbitTemplate.convertAndSend(exchange, routingKey, message, correlationData);

            // 等待确认
            CorrelationData.Confirm confirm = correlationData.getFuture().get(timeout, java.util.concurrent.TimeUnit.MILLISECONDS);
            return confirm != null && confirm.isAck();
        } catch (Exception e) {
            log.error("消息确认失败: exchange={}, routingKey={}", exchange, routingKey, e);
            return false;
        }
    }

    /**
     * 发送线索分配通知
     *
     * @param leadId   线索ID
     * @param assigneeId 归属人ID
     */
    public void sendLeadAssignedNotification(Long leadId, Long assigneeId) {
        var notification = new java.util.HashMap<String, Object>();
        notification.put("leadId", leadId);
        notification.put("assigneeId", assigneeId);
        notification.put("timestamp", LocalDateTime.now().toString());
        sendNotification(RabbitMQConfig.LEAD_ASSIGNED_ROUTING_KEY, notification);
    }

    /**
     * 发送线索回收通知
     *
     * @param leadId       线索ID
     * @param previousOwnerId 原归属人ID
     */
    public void sendLeadRecycledNotification(Long leadId, Long previousOwnerId) {
        var notification = new java.util.HashMap<String, Object>();
        notification.put("leadId", leadId);
        notification.put("previousOwnerId", previousOwnerId);
        notification.put("timestamp", LocalDateTime.now().toString());
        sendNotification(RabbitMQConfig.LEAD_RECYCLED_ROUTING_KEY, notification);
    }

    /**
     * 发送待办提醒通知
     *
     * @param todoId    待办ID
     * @param assigneeId 归属人ID
     * @param dueTime   到期时间
     */
    public void sendTodoReminderNotification(Long todoId, Long assigneeId, LocalDateTime dueTime) {
        var notification = new java.util.HashMap<String, Object>();
        notification.put("todoId", todoId);
        notification.put("assigneeId", assigneeId);
        notification.put("dueTime", dueTime.toString());
        notification.put("timestamp", LocalDateTime.now().toString());
        sendNotification(RabbitMQConfig.TODO_REMINDER_ROUTING_KEY, notification);
    }

    /**
     * 发送AI爬虫任务
     *
     * @param sourceId    线索来源ID
     * @param sourceType  来源类型
     */
    public void sendAITask(Long sourceId, String sourceType) {
        var task = new java.util.HashMap<String, Object>();
        task.put("sourceId", sourceId);
        task.put("sourceType", sourceType);
        task.put("timestamp", LocalDateTime.now().toString());
        sendAITask(RabbitMQConfig.AI_CRAWLER_ROUTING_KEY, task);
    }

    /**
     * 发送自动分配任务
     *
     * @param leadId 线索ID
     */
    public void sendAutoAssignTask(Long leadId) {
        var task = new java.util.HashMap<String, Object>();
        task.put("leadId", leadId);
        task.put("timestamp", LocalDateTime.now().toString());
        sendAssignmentTask(RabbitMQConfig.AUTO_ASSIGN_ROUTING_KEY, task);
    }

    /**
     * 发送回收任务
     *
     * @param hours 超时时间(小时)
     */
    public void sendRecycleTask(int hours) {
        var task = new java.util.HashMap<String, Object>();
        task.put("hours", hours);
        task.put("timestamp", LocalDateTime.now().toString());
        sendAssignmentTask(RabbitMQConfig.RECYCLE_ROUTING_KEY, task);
    }
}
