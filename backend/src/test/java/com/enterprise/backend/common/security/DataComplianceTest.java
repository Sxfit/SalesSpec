package com.enterprise.backend.common.security;

import com.enterprise.backend.common.audit.AuditLog;
import com.enterprise.backend.common.audit.AuditLogService;
import com.enterprise.backend.common.audit.AuditLog.ActionType;
import com.enterprise.backend.common.gdpr.GdprService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * 数据合规与安全测试
 *
 * @author Enterprise Team
 */
@ExtendWith(MockitoExtension.class)
class DataComplianceTest {

    @Mock
    private UserContextHolder userContextHolder;

    @Mock
    private AuditLogService auditLogService;

    private DataIsolationService dataIsolationService;
    private GdprService gdprService;

    @BeforeEach
    void setUp() {
        dataIsolationService = new DataIsolationService(userContextHolder);
        gdprService = new GdprService(null, userContextHolder, null);
    }

    @Nested
    @DisplayName("数据隔离测试")
    class DataIsolationTest {

        @Test
        @DisplayName("测试管理员可访问所有国家数据")
        void testAdminCanAccessAllCountries() {
            when(userContextHolder.isAdmin()).thenReturn(true);

            assertTrue(dataIsolationService.canAccessCountry("CN"));
            assertTrue(dataIsolationService.canAccessCountry("US"));
            assertTrue(dataIsolationService.canAccessCountry("DE"));
        }

        @Test
        @DisplayName("测试普通用户只能访问本国数据")
        void testNormalUserCanOnlyAccessHomeCountry() {
            when(userContextHolder.isAdmin()).thenReturn(false);
            when(userContextHolder.getAllowedCountries()).thenReturn(null);
            when(userContextHolder.getCountryCode()).thenReturn("CN");

            assertTrue(dataIsolationService.canAccessCountry("CN"));
            assertFalse(dataIsolationService.canAccessCountry("US"));
            assertFalse(dataIsolationService.canAccessCountry("DE"));
        }

        @Test
        @DisplayName("测试配置权限后的多国访问")
        void testMultiCountryAccessWithPermission() {
            when(userContextHolder.isAdmin()).thenReturn(false);
            Set<String> allowedCountries = new HashSet<>();
            allowedCountries.add("CN");
            allowedCountries.add("SG");
            allowedCountries.add("JP");
            when(userContextHolder.getAllowedCountries()).thenReturn(allowedCountries);

            assertTrue(dataIsolationService.canAccessCountry("CN"));
            assertTrue(dataIsolationService.canAccessCountry("SG"));
            assertTrue(dataIsolationService.canAccessCountry("JP"));
            assertFalse(dataIsolationService.canAccessCountry("US"));
        }
    }

    @Nested
    @DisplayName("跨境传输测试")
    class CrossBorderTransferTest {

        @Test
        @DisplayName("测试同国家传输直接允许")
        void testSameCountryTransferAllowed() {
            DataIsolationService.CrossBorderResult result =
                    dataIsolationService.canTransferCrossBorder("CN", "CN",
                            DataIsolationService.DataClassification.INTERNAL);

            assertTrue(result.isAllowed());
            assertEquals("allow", result.getStatus());
        }

        @Test
        @DisplayName("测试跨境传输需要检查数据分类")
        void testCrossBorderTransferWithClassification() {
            when(userContextHolder.isAdmin()).thenReturn(true);

            // 低分类数据
            DataIsolationService.CrossBorderResult result1 =
                    dataIsolationService.canTransferCrossBorder("DE", "US",
                            DataIsolationService.DataClassification.PUBLIC);
            assertTrue(result1.isAllowed());

            // 高分类数据需要审批
            DataIsolationService.CrossBorderResult result2 =
                    dataIsolationService.canTransferCrossBorder("DE", "SG",
                            DataIsolationService.DataClassification.RESTRICTED);
            assertFalse(result2.isAllowed());
            assertEquals("approval_required", result2.getStatus());
        }
    }

    @Nested
    @DisplayName("GDPR合规测试")
    class GdprComplianceTest {

        @Test
        @DisplayName("测试欧盟国家识别")
        void testEuCountryIdentification() {
            assertTrue(gdprService.isEuCountry("DE"));
            assertTrue(gdprService.isEuCountry("FR"));
            assertTrue(gdprService.isEuCountry("GB"));
            assertFalse(gdprService.isEuCountry("CN"));
            assertFalse(gdprService.isEuCountry("US"));
            assertFalse(gdprService.isEuCountry("JP"));
        }

        @Test
        @DisplayName("测试 GDPR 合规要求判断")
        void testGdprComplianceRequirement() {
            assertTrue(gdprService.requiresGdprCompliance("DE"));
            assertTrue(gdprService.requiresGdprCompliance("FR"));
            assertFalse(gdprService.requiresGdprCompliance("CN"));
            assertFalse(gdprService.requiresGdprCompliance("US"));
        }
    }

    @Nested
    @DisplayName("数据脱敏测试")
    class DataMaskingTest {

        @Test
        @DisplayName("测试手机号脱敏")
        void testPhoneNumberMasking() {
            Map<String, Object> data = Map.of("phone", "13800138000");
            Map<String, Object> result = gdprService.anonymizeData(data);

            assertNotNull(result);
            assertEquals("138****8000", result.get("phone"));
        }

        @Test
        @DisplayName("测试邮箱脱敏")
        void testEmailMasking() {
            Map<String, Object> data = Map.of("email", "test@example.com");
            Map<String, Object> result = gdprService.anonymizeData(data);

            assertNotNull(result);
            assertTrue(result.get("email").toString().contains("***"));
        }

        @Test
        @DisplayName("测试检测个人数据")
        void testDetectPersonalData() {
            Map<String, Object> data = Map.of(
                    "brandName", "海底捞",
                    "contactPhone", "13800138000"
            );

            assertTrue(gdprService.containsPersonalData(data));
        }

        @Test
        @DisplayName("测试非个人数据")
        void testNonPersonalData() {
            Map<String, Object> data = Map.of(
                    "brandName", "海底捞",
                    "storeCount", 1000
            );

            assertFalse(gdprService.containsPersonalData(data));
        }
    }

    @Nested
    @DisplayName("审计日志测试")
    class AuditLogTest {

        @Test
        @DisplayName("测试审计日志创建")
        void testAuditLogCreation() {
            AuditLog auditLog = AuditLog.builder()
                    .actionType(ActionType.CREATE)
                    .entityType("Lead")
                    .entityId(1L)
                    .entityName("海底捞")
                    .userId(100L)
                    .userName("张三")
                    .build();

            assertEquals(ActionType.CREATE, auditLog.getActionType());
            assertEquals("Lead", auditLog.getEntityType());
            assertEquals(1L, auditLog.getEntityId());
            assertEquals("张三", auditLog.getUserName());
        }

        @Test
        @DisplayName("测试操作类型枚举")
        void testActionTypeEnum() {
            assertEquals("创建", ActionType.CREATE.getDescription());
            assertEquals("分配", ActionType.ASSIGN.getDescription());
            assertEquals("释放", ActionType.RELEASE.getDescription());
            assertEquals("转化", ActionType.CONVERT.getDescription());
        }
    }
}
