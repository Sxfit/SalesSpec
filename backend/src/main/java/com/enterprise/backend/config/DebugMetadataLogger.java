package com.enterprise.backend.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.Ordered;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.HashMap;
import java.util.Map;

/**
 * Debug instrumentation: logs outcome of AuditLog index columnList to
 * .cursor/debug.log (NDJSON). Remove after root cause is fixed and verified.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class DebugMetadataLogger implements ApplicationRunner {

    private static final Path DEBUG_LOG =
            Path.of("/Volumes/Samsung/temp/SalesSpec/.cursor/debug.log");

    @Override
    public void run(ApplicationArguments args) {
        // #region agent log
        long ts = System.currentTimeMillis();
        String sessionId = "debug-session";
        Map<String, Object> data = new HashMap<>();
        data.put("indexColumnUsed", "userId");
        data.put("outcome", "startup_ok");
        data.put("hypothesisId", "H1,H2,H4");
        String line =
                "{\"timestamp\":"
                        + ts
                        + ",\"sessionId\":\""
                        + sessionId
                        + "\",\"message\":\"AuditLog index columnList runtime\",\"data\":"
                        + jsonEscape(data)
                        + "}\n";
        try {
            Files.write(
                    DEBUG_LOG,
                    line.getBytes(StandardCharsets.UTF_8),
                    StandardOpenOption.CREATE,
                    StandardOpenOption.APPEND);
        } catch (IOException ignored) {
        }
        // #endregion
    }

    private static String jsonEscape(Map<String, Object> data) {
        StringBuilder sb = new StringBuilder("{");
        data.forEach(
                (k, v) -> {
                    if (sb.length() > 1) sb.append(",");
                    sb.append("\"").append(k.replace("\"", "\\\"")).append("\":");
                    if (v == null) sb.append("null");
                    else if (v instanceof String) sb.append("\"").append(((String) v).replace("\\", "\\\\").replace("\"", "\\\"")).append("\"");
                    else if (v instanceof Map) sb.append(jsonEscape((Map<String, Object>) v));
                    else sb.append("\"").append(v).append("\"");
                });
        sb.append("}");
        return sb.toString();
    }
}
