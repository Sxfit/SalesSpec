package com.enterprise.backend.common.messaging;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory;
import org.springframework.amqp.rabbit.connection.CachingConnectionFactory;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitAdmin;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * RabbitMQ 消息队列配置
 *
 * 仅当 spring.rabbitmq.enabled=true 时加载。
 * 配置消息队列、交换器、绑定关系,
 * 支持延迟队列、死信队列、消息确认等高级特性
 *
 * @author Enterprise Team
 */
@Configuration
@ConditionalOnProperty(name = "spring.rabbitmq.enabled", havingValue = "true")
public class RabbitMQConfig {

    @Value("${spring.rabbitmq.host:localhost}")
    private String host;

    @Value("${spring.rabbitmq.port:5672}")
    private int port;

    @Value("${spring.rabbitmq.username:guest}")
    private String username;

    @Value("${spring.rabbitmq.password:guest}")
    private String password;

    @Value("${spring.rabbitmq.virtual-host:/}")
    private String virtualHost;

    // ==================== 队列定义 ====================

    /**
     * 通知队列
     */
    public static final String NOTIFICATION_QUEUE = "notification.queue";

    /**
     * AI任务队列
     */
    public static final String AI_TASK_QUEUE = "ai-task.queue";

    /**
     * 分配任务队列
     */
    public static final String ASSIGNMENT_QUEUE = "assignment.queue";

    /**
     * 导入导出队列
     */
    public static final String IMPORT_EXPORT_QUEUE = "import-export.queue";

    /**
     * 死信队列
     */
    public static final String DEAD_LETTER_QUEUE = "dead-letter.queue";

    /**
     * 延迟队列(用于延迟任务)
     */
    public static final String DELAYED_QUEUE = "delayed.queue";

    // ==================== 交换器定义 ====================

    /**
     * 通知交换器
     */
    public static final String NOTIFICATION_EXCHANGE = "notification.exchange";

    /**
     * AI任务交换器
     */
    public static final String AI_TASK_EXCHANGE = "ai-task.exchange";

    /**
     * 分配任务交换器
     */
    public static final String ASSIGNMENT_EXCHANGE = "assignment.exchange";

    /**
     * 导入导出交换器
     */
    public static final String IMPORT_EXPORT_EXCHANGE = "import-export.exchange";

    /**
     * 死信交换器
     */
    public static final String DEAD_LETTER_EXCHANGE = "dead-letter.exchange";

    /**
     * 延迟交换器
     */
    public static final String DELAYED_EXCHANGE = "delayed.exchange";

    // ==================== 路由键定义 ====================

    /**
     * 线索分配路由键
     */
    public static final String LEAD_ASSIGNED_ROUTING_KEY = "notification.lead.assigned";

    /**
     * 线索回收路由键
     */
    public static final String LEAD_RECYCLED_ROUTING_KEY = "notification.lead.recycled";

    /**
     * 待办提醒路由键
     */
    public static final String TODO_REMINDER_ROUTING_KEY = "notification.todo.reminder";

    /**
     * 邮件发送路由键
     */
    public static final String EMAIL_ROUTING_KEY = "notification.email";

    /**
     * 企微通知路由键
     */
    public static final String WORK_WECHAT_ROUTING_KEY = "notification.workwechat";

    /**
     * AI爬虫路由键
     */
    public static final String AI_CRAWLER_ROUTING_KEY = "ai-task.crawler";

    /**
     * 线索结构化路由键
     */
    public static final String LEAD_STRUCTURE_ROUTING_KEY = "ai-task.structure";

    /**
     * 自动分配路由键
     */
    public static final String AUTO_ASSIGN_ROUTING_KEY = "assignment.auto";

    /**
     * 回收任务路由键
     */
    public static final String RECYCLE_ROUTING_KEY = "assignment.recycle";

    // ==================== Bean 配置 ====================

    /**
     * RabbitMQ 连接工厂
     */
    @Bean
    public ConnectionFactory connectionFactory() {
        CachingConnectionFactory connectionFactory = new CachingConnectionFactory();
        connectionFactory.setHost(host);
        connectionFactory.setPort(port);
        connectionFactory.setUsername(username);
        connectionFactory.setPassword(password);
        connectionFactory.setVirtualHost(virtualHost);

        // 开启消息确认
        connectionFactory.setPublisherConfirmType(CachingConnectionFactory.ConfirmType.CORRELATED);
        connectionFactory.setPublisherReturns(true);

        return connectionFactory;
    }

    /**
     * RabbitAdmin 用于管理队列、交换器、绑定
     */
    @Bean
    public RabbitAdmin rabbitAdmin(ConnectionFactory connectionFactory) {
        RabbitAdmin admin = new RabbitAdmin(connectionFactory);
        admin.setAutoStartup(true);
        return admin;
    }

    /**
     * JSON 消息转换器
     */
    @Bean
    public MessageConverter jsonMessageConverter() {
        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        return new Jackson2JsonMessageConverter(objectMapper);
    }

    /**
     * RabbitTemplate 用于发送消息
     */
    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory, MessageConverter messageConverter) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(messageConverter);

        // 开启消息确认回调
        template.setConfirmCallback((correlationData, ack, cause) -> {
            if (!ack) {
                // 消息发送失败
                System.err.println("消息发送失败: " + cause);
            }
        });

        // 开启消息返回回调
        template.setReturnsCallback(returned -> {
            System.err.println("消息被退回: " + returned.getMessage() + ", 路由键: " + returned.getRoutingKey());
        });

        return template;
    }

    /**
     * 消息监听容器工厂
     */
    @Bean
    public SimpleRabbitListenerContainerFactory rabbitListenerContainerFactory(
            ConnectionFactory connectionFactory,
            MessageConverter messageConverter) {
        SimpleRabbitListenerContainerFactory factory = new SimpleRabbitListenerContainerFactory();
        factory.setConnectionFactory(connectionFactory);
        factory.setMessageConverter(messageConverter);
        factory.setConcurrentConsumers(1);
        factory.setMaxConcurrentConsumers(5);
        factory.setPrefetchCount(10);
        factory.setDefaultRequeueRejected(false);
        factory.setAcknowledgeMode(AcknowledgeMode.AUTO);
        return factory;
    }

    // ==================== 队列 Bean ====================

    /**
     * 通知队列
     */
    @Bean
    public Queue notificationQueue() {
        return QueueBuilder.durable(NOTIFICATION_QUEUE)
                .withArgument("x-dead-letter-exchange", DEAD_LETTER_EXCHANGE)
                .withArgument("x-dead-letter-routing-key", "dead-letter")
                .build();
    }

    /**
     * AI任务队列
     */
    @Bean
    public Queue aiTaskQueue() {
        return QueueBuilder.durable(AI_TASK_QUEUE)
                .withArgument("x-dead-letter-exchange", DEAD_LETTER_EXCHANGE)
                .withArgument("x-dead-letter-routing-key", "dead-letter")
                .build();
    }

    /**
     * 分配任务队列
     */
    @Bean
    public Queue assignmentQueue() {
        return QueueBuilder.durable(ASSIGNMENT_QUEUE)
                .withArgument("x-dead-letter-exchange", DEAD_LETTER_EXCHANGE)
                .withArgument("x-dead-letter-routing-key", "dead-letter")
                .build();
    }

    /**
     * 导入导出队列
     */
    @Bean
    public Queue importExportQueue() {
        return QueueBuilder.durable(IMPORT_EXPORT_QUEUE)
                .withArgument("x-dead-letter-exchange", DEAD_LETTER_EXCHANGE)
                .withArgument("x-dead-letter-routing-key", "dead-letter")
                .build();
    }

    /**
     * 死信队列
     */
    @Bean
    public Queue deadLetterQueue() {
        return QueueBuilder.durable(DEAD_LETTER_QUEUE).build();
    }

    // ==================== 交换器 Bean ====================

    /**
     * 通知交换器
     */
    @Bean
    public TopicExchange notificationExchange() {
        return new TopicExchange(NOTIFICATION_EXCHANGE, true, false);
    }

    /**
     * AI任务交换器
     */
    @Bean
    public TopicExchange aiTaskExchange() {
        return new TopicExchange(AI_TASK_EXCHANGE, true, false);
    }

    /**
     * 分配任务交换器
     */
    @Bean
    public TopicExchange assignmentExchange() {
        return new TopicExchange(ASSIGNMENT_EXCHANGE, true, false);
    }

    /**
     * 导入导出交换器
     */
    @Bean
    public TopicExchange importExportExchange() {
        return new TopicExchange(IMPORT_EXPORT_EXCHANGE, true, false);
    }

    /**
     * 死信交换器
     */
    @Bean
    public DirectExchange deadLetterExchange() {
        return new DirectExchange(DEAD_LETTER_EXCHANGE, true, false);
    }

    // ==================== 绑定关系 Bean ====================

    /**
     * 通知队列绑定
     */
    @Bean
    public Binding notificationBinding(Queue notificationQueue, TopicExchange notificationExchange) {
        return BindingBuilder.bind(notificationQueue)
                .to(notificationExchange)
                .with("notification.#");
    }

    /**
     * AI任务队列绑定
     */
    @Bean
    public Binding aiTaskBinding(Queue aiTaskQueue, TopicExchange aiTaskExchange) {
        return BindingBuilder.bind(aiTaskQueue)
                .to(aiTaskExchange)
                .with("ai-task.#");
    }

    /**
     * 分配任务队列绑定
     */
    @Bean
    public Binding assignmentBinding(Queue assignmentQueue, TopicExchange assignmentExchange) {
        return BindingBuilder.bind(assignmentQueue)
                .to(assignmentExchange)
                .with("assignment.#");
    }

    /**
     * 导入导出队列绑定
     */
    @Bean
    public Binding importExportBinding(Queue importExportQueue, TopicExchange importExportExchange) {
        return BindingBuilder.bind(importExportQueue)
                .to(importExportExchange)
                .with("import-export.#");
    }

    /**
     * 死信队列绑定
     */
    @Bean
    public Binding deadLetterBinding(Queue deadLetterQueue, DirectExchange deadLetterExchange) {
        return BindingBuilder.bind(deadLetterQueue)
                .to(deadLetterExchange)
                .with("dead-letter");
    }
}
