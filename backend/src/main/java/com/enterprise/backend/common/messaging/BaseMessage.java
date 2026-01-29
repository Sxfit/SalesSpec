package com.enterprise.backend.common.messaging;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

/**
 * 消息基类
 *
 * 所有消息继承此类,
 * 包含消息ID、创建时间、重试次数等信息
 *
 * @author Enterprise Team
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public abstract class BaseMessage implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 消息唯一ID
     */
    private String messageId;

    /**
     * 消息类型
     */
    private String messageType;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 重试次数
     */
    private int retryCount;

    /**
     * 最大重试次数
     */
    private int maxRetryCount;

    /**
     * 扩展属性
     */
    private Map<String, Object> attributes;

    /**
     * 消息描述
     */
    private String description;

    /**
     * 初始化消息
     */
    protected void init(String messageType) {
        this.messageId = UUID.randomUUID().toString();
        this.messageType = messageType;
        this.createdAt = LocalDateTime.now();
        this.retryCount = 0;
        this.maxRetryCount = 3;
    }

    /**
     * 增加重试次数
     *
     * @return 是否还可以重试
     */
    public boolean incrementRetry() {
        this.retryCount++;
        return this.retryCount < this.maxRetryCount;
    }

    /**
     * 是否可以重试
     *
     * @return 是否可以重试
     */
    public boolean canRetry() {
        return this.retryCount < this.maxRetryCount;
    }

    /**
     * 创建消息构建器
     *
     * @param <T>  消息类型
     * @param type 消息类型
     * @return 消息构建器
     */
    public static <T extends BaseMessage> MessageBuilder<T> builder(T message, String type) {
        return new MessageBuilder<>(message, type);
    }

    /**
     * 消息构建器
     */
    public static class MessageBuilder<T extends BaseMessage> {
        private final T message;
        private final String type;

        public MessageBuilder(T message, String type) {
            message.init(type);
            this.message = message;
            this.type = type;
        }

        public MessageBuilder<T> description(String description) {
            message.setDescription(description);
            return this;
        }

        public MessageBuilder<T> maxRetry(int maxRetry) {
            message.setMaxRetryCount(maxRetry);
            return this;
        }

        public MessageBuilder<T> attribute(String key, Object value) {
            if (message.getAttributes() == null) {
                message.setAttributes(new java.util.HashMap<>());
            }
            message.getAttributes().put(key, value);
            return this;
        }

        public T build() {
            return message;
        }
    }
}
