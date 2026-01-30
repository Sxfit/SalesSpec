package com.enterprise.backend.service;

import com.enterprise.backend.common.i18n.I18nMessageService;
import com.enterprise.backend.common.notification.NotificationService;
import com.enterprise.backend.common.notification.NotificationTemplateService;
import com.enterprise.backend.common.notification.NotificationType;
import com.enterprise.backend.common.notification.dto.NotificationContext;
import com.enterprise.backend.common.notification.dto.NotificationResult;
import com.enterprise.backend.common.notification.service.EmailService;
import com.enterprise.backend.common.notification.service.WorkWechatService;
import com.enterprise.backend.common.security.UserContextHolder;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * 通知服务测试
 *
 * @author Enterprise Team
 */
@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private NotificationTemplateService templateService;

    @Mock
    private EmailService emailService;

    @Mock
    private WorkWechatService workWechatService;

    @Mock
    private I18nMessageService messageService;

    @Mock
    private UserContextHolder userContextHolder;

    private NotificationService notificationService;

    @BeforeEach
    void setUp() {
        notificationService = new NotificationService(
                templateService,
                Optional.of(emailService),
                workWechatService,
                messageService,
                userContextHolder
        );
    }

    @Nested
    @DisplayName("线索分配通知测试")
    class LeadAssignedNotificationTest {

        @Test
        @DisplayName("测试发送线索分配通知 - 成功案例")
        void testSendLeadAssignedNotification_Success() {
            // Given
            NotificationContext context = NotificationContext.builder()
                    .brandName("海底捞")
                    .country("中国")
                    .assigneeId(100L)
                    .assigneeName("张三")
                    .leadId(1L)
                    .recipientId(100L)
                    .recipientEmail("zhangsan@example.com")
                    .workWechatUserId("zhangsan001")
                    .detailUrl("https://crm.example.com/lead/1")
                    .build();

            when(templateService.renderTitle(eq(NotificationType.LEAD_ASSIGNED), any(Locale.class)))
                    .thenReturn("线索分配通知");
            when(templateService.render(eq(NotificationType.LEAD_ASSIGNED), any(), any(Locale.class)))
                    .thenReturn("您有一条新的线索待跟进: 海底捞 (中国)");
            when(emailService.isValidEmail(anyString())).thenReturn(true);

            // When
            NotificationResult result = notificationService.sendLeadAssignedNotification(context, Locale.CHINA);

            // Then
            assertTrue(result.isSuccess());
            assertNotNull(result.getNotificationId());
            assertEquals(NotificationType.LEAD_ASSIGNED, result.getType());
            verify(emailService).sendHtmlEmail(
                    eq("zhangsan@example.com"),
                    eq("线索分配通知"),
                    anyString(),
                    any(Locale.class)
            );
            verify(workWechatService).sendTextCardMessage(
                    eq(Collections.singletonList("zhangsan001")),
                    eq("线索分配通知"),
                    anyString(),
                    eq("https://crm.example.com/lead/1"),
                    any(Locale.class)
            );
        }

        @Test
        @DisplayName("测试发送线索分配通知 - 邮箱无效时仅发送企微")
        void testSendLeadAssignedNotification_InvalidEmail() {
            // Given
            NotificationContext context = NotificationContext.builder()
                    .brandName("海底捞")
                    .country("中国")
                    .assigneeId(100L)
                    .assigneeName("张三")
                    .leadId(1L)
                    .recipientId(100L)
                    .recipientEmail("invalid-email")
                    .workWechatUserId("zhangsan001")
                    .detailUrl("https://crm.example.com/lead/1")
                    .build();

            when(templateService.renderTitle(eq(NotificationType.LEAD_ASSIGNED), any(Locale.class)))
                    .thenReturn("线索分配通知");
            when(templateService.render(eq(NotificationType.LEAD_ASSIGNED), any(), any(Locale.class)))
                    .thenReturn("您有一条新的线索待跟进: 海底捞 (中国)");
            when(emailService.isValidEmail("invalid-email")).thenReturn(false);

            // When
            NotificationResult result = notificationService.sendLeadAssignedNotification(context, Locale.CHINA);

            // Then
            assertTrue(result.isSuccess());
            assertFalse(result.getChannels().contains("email"));
            assertTrue(result.getChannels().contains("workwechat"));
            verify(emailService, never()).sendHtmlEmail(anyString(), anyString(), anyString(), any());
        }
    }

    @Nested
    @DisplayName("线索回收通知测试")
    class LeadRecycledNotificationTest {

        @Test
        @DisplayName("测试发送线索回收通知")
        void testSendLeadRecycledNotification() {
            // Given
            NotificationContext context = NotificationContext.builder()
                    .brandName("海底捞")
                    .country("新加坡")
                    .ownerId(100L)
                    .ownerName("李四")
                    .leadId(1L)
                    .recipientId(100L)
                    .recipientEmail("lisi@example.com")
                    .workWechatUserId("lisi001")
                    .detailUrl("https://crm.example.com/lead/1")
                    .build();

            when(templateService.renderTitle(eq(NotificationType.LEAD_RECYCLED), any(Locale.class)))
                    .thenReturn("线索回收通知");
            when(templateService.render(eq(NotificationType.LEAD_RECYCLED), any(), any(Locale.class)))
                    .thenReturn("您的线索 海底捞 已被回收至公海池");
            when(emailService.isValidEmail(anyString())).thenReturn(true);

            // When
            NotificationResult result = notificationService.sendLeadRecycledNotification(context, Locale.CHINA);

            // Then
            assertTrue(result.isSuccess());
            assertEquals(NotificationType.LEAD_RECYCLED, result.getType());
            verify(emailService).sendHtmlEmail(
                    eq("lisi@example.com"),
                    eq("线索回收通知"),
                    anyString(),
                    any(Locale.class)
            );
        }
    }

    @Nested
    @DisplayName("待办提醒通知测试")
    class TodoReminderNotificationTest {

        @Test
        @DisplayName("测试发送待办提醒通知")
        void testSendTodoReminderNotification() {
            // Given
            NotificationContext context = NotificationContext.builder()
                    .todoContent("跟进海底捞客户")
                    .todoTime(LocalDateTime.now().plusDays(1))
                    .assigneeId(100L)
                    .assigneeName("王五")
                    .todoId(1L)
                    .recipientId(100L)
                    .recipientEmail("wangwu@example.com")
                    .workWechatUserId("wangwu001")
                    .detailUrl("https://crm.example.com/todo/1")
                    .build();

            when(templateService.renderTitle(eq(NotificationType.TODO_REMINDER), any(Locale.class)))
                    .thenReturn("待办提醒");
            when(templateService.render(eq(NotificationType.TODO_REMINDER), any(), any(Locale.class)))
                    .thenReturn("您有一条待办事项即将到期: 跟进海底捞客户");
            when(emailService.isValidEmail(anyString())).thenReturn(true);

            // When
            NotificationResult result = notificationService.sendTodoReminderNotification(context, Locale.CHINA);

            // Then
            assertTrue(result.isSuccess());
            assertEquals(NotificationType.TODO_REMINDER, result.getType());
            verify(emailService).sendHtmlEmail(
                    eq("wangwu@example.com"),
                    eq("待办提醒"),
                    anyString(),
                    any(Locale.class)
            );
        }

        @Test
        @DisplayName("测试发送待办到期通知")
        void testSendTodoExpiredNotification() {
            // Given
            NotificationContext context = NotificationContext.builder()
                    .todoContent("提交项目报告")
                    .assigneeId(100L)
                    .assigneeName("赵六")
                    .todoId(2L)
                    .recipientId(100L)
                    .recipientEmail("zhaoliu@example.com")
                    .workWechatUserId("zhaoliu001")
                    .build();

            when(templateService.renderTitle(eq(NotificationType.TODO_EXPIRED), any(Locale.class)))
                    .thenReturn("待办到期提醒");
            when(templateService.render(eq(NotificationType.TODO_EXPIRED), any(), any(Locale.class)))
                    .thenReturn("您的待办事项已过期: 提交项目报告");
            when(emailService.isValidEmail(anyString())).thenReturn(true);

            // When
            NotificationResult result = notificationService.sendTodoExpiredNotification(context, Locale.CHINA);

            // Then
            assertTrue(result.isSuccess());
            assertEquals(NotificationType.TODO_EXPIRED, result.getType());
        }
    }

    @Nested
    @DisplayName("批量发送通知测试")
    class BatchNotificationTest {

        @Test
        @DisplayName("测试批量发送线索分配通知")
        void testSendBatchLeadAssignedNotification() {
            // Given
            List<NotificationContext> contexts = Arrays.asList(
                    NotificationContext.builder()
                            .brandName("海底捞")
                            .country("中国")
                            .assigneeId(100L)
                            .assigneeName("张三")
                            .leadId(1L)
                            .recipientId(100L)
                            .recipientEmail("zhangsan@example.com")
                            .build(),
                    NotificationContext.builder()
                            .brandName("肯德基")
                            .country("美国")
                            .assigneeId(101L)
                            .assigneeName("李四")
                            .leadId(2L)
                            .recipientId(101L)
                            .recipientEmail("lisi@example.com")
                            .build()
            );

            when(templateService.renderTitle(eq(NotificationType.LEAD_ASSIGNED), any(Locale.class)))
                    .thenReturn("线索分配通知");
            when(templateService.render(eq(NotificationType.LEAD_ASSIGNED), any(), any(Locale.class)))
                    .thenReturn("您有一条新的线索待跟进");
            when(emailService.isValidEmail(anyString())).thenReturn(true);

            // When
            List<NotificationResult> results = notificationService.sendBatchLeadAssignedNotification(contexts, Locale.CHINA);

            // Then
            assertEquals(2, results.size());
            assertTrue(results.get(0).isSuccess());
            assertTrue(results.get(1).isSuccess());
            verify(emailService, times(2)).sendHtmlEmail(anyString(), anyString(), anyString(), any());
        }
    }

    @Nested
    @DisplayName("邮箱验证测试")
    class EmailValidationTest {

        @Test
        @DisplayName("测试有效邮箱验证")
        void testValidEmail() {
            when(emailService.isValidEmail(anyString())).thenAnswer(inv -> {
                String email = inv.getArgument(0);
                return email != null && !email.isEmpty() && email.contains("@");
            });
            assertTrue(notificationService.isValidEmail("test@example.com"));
            assertTrue(notificationService.isValidEmail("user.name@domain.co.uk"));
            assertTrue(notificationService.isValidEmail("user+tag@example.org"));
        }

        @Test
        @DisplayName("测试无效邮箱验证")
        void testInvalidEmail() {
            assertFalse(notificationService.isValidEmail(""));
            assertFalse(notificationService.isValidEmail(null));
            assertFalse(notificationService.isValidEmail("invalid-email"));
            assertFalse(notificationService.isValidEmail("@example.com"));
            assertFalse(notificationService.isValidEmail("test@"));
        }
    }

    @Nested
    @DisplayName("用户语言环境测试")
    class UserLocaleTest {

        @Test
        @DisplayName("测试获取用户语言环境 - 中文")
        void testGetUserLocale_Chinese() {
            when(userContextHolder.getLanguage()).thenReturn("zh_CN");

            Locale locale = notificationService.getUserLocale();

            assertEquals(Locale.CHINA, locale);
        }

        @Test
        @DisplayName("测试获取用户语言环境 - 英文")
        void testGetUserLocale_English() {
            when(userContextHolder.getLanguage()).thenReturn("en_US");

            Locale locale = notificationService.getUserLocale();

            assertEquals(Locale.US, locale);
        }

        @Test
        @DisplayName("测试获取用户语言环境 - 默认值")
        void testGetUserLocale_Default() {
            when(userContextHolder.getLanguage()).thenReturn(null);

            Locale locale = notificationService.getUserLocale();

            assertNotNull(locale);
        }
    }

    @Nested
    @DisplayName("工厂方法测试")
    class FactoryMethodTest {

        @Test
        @DisplayName("测试创建线索分配通知上下文")
        void testForLeadAssigned() {
            NotificationContext context = NotificationContext.forLeadAssigned(
                    "海底捞",
                    "中国",
                    100L,
                    "张三",
                    1L
            );

            assertEquals("海底捞", context.getBrandName());
            assertEquals("中国", context.getCountry());
            assertEquals(100L, context.getAssigneeId());
            assertEquals("张三", context.getAssigneeName());
            assertEquals(1L, context.getLeadId());
            assertNotNull(context.getActionTime());
        }

        @Test
        @DisplayName("测试创建待办提醒通知上下文")
        void testForTodoReminder() {
            LocalDateTime todoTime = LocalDateTime.now().plusDays(1);
            NotificationContext context = NotificationContext.forTodoReminder(
                    "跟进客户",
                    todoTime,
                    100L,
                    "张三",
                    1L
            );

            assertEquals("跟进客户", context.getTodoContent());
            assertEquals(todoTime, context.getTodoTime());
            assertEquals(100L, context.getAssigneeId());
            assertEquals(1L, context.getTodoId());
        }

        @Test
        @DisplayName("测试创建线索转化通知上下文")
        void testForLeadConverted() {
            NotificationContext context = NotificationContext.forLeadConverted(
                    "海底捞",
                    "中国",
                    100L,
                    "张三",
                    1L,
                    10L
            );

            assertEquals("海底捞", context.getBrandName());
            assertEquals(100L, context.getOwnerId());
            assertEquals(1L, context.getLeadId());
            assertEquals(10L, context.getCustomerId());
        }
    }
}
