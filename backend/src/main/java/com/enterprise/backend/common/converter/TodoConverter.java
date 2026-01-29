package com.enterprise.backend.common.converter;

import com.enterprise.backend.common.i18n.TimezoneUtil;
import com.enterprise.backend.dto.TodoDTO;
import com.enterprise.backend.entity.Todo;
import com.enterprise.backend.common.security.UserContextHolder;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneId;

/**
 * 待办转换器
 *
 * 处理待办实体与 DTO 之间的转换,
 * 支持时区自动转换
 *
 * @author Enterprise Team
 */
@Component
@RequiredArgsConstructor
public class TodoConverter {

    private final TimezoneUtil timezoneUtil;
    private final UserContextHolder userContextHolder;

    /**
     * 将实体转换为 DTO (带时区转换)
     *
     * @param todo 实体
     * @return DTO
     */
    public TodoDTO toDTO(Todo todo) {
        if (todo == null) {
            return null;
        }

        TodoDTO dto = new TodoDTO();

        // 基本字段复制
        dto.setId(todo.getId());
        dto.setTodoNo(todo.getTodoNo());
        dto.setTodoContent(todo.getTodoContent());
        dto.setBrandName(todo.getBrandName());
        dto.setBrandCountry(todo.getBrandCountry());
        dto.setContactName(todo.getContactName());
        dto.setCompanyName(todo.getCompanyName());
        dto.setContactPhone(todo.getContactPhone());
        dto.setTodoStatus(todo.getTodoStatus());
        dto.setVisitMethod(todo.getVisitMethod());
        dto.setLeadId(todo.getLeadId());
        dto.setCustomerId(todo.getCustomerId());
        dto.setParticipants(todo.getParticipants());
        dto.setParticipantNames(todo.getParticipantNames());
        dto.setCooperationIntent(todo.getCooperationIntent());
        dto.setSalesStage(todo.getSalesStage());
        dto.setVisitDetails(todo.getVisitDetails());
        dto.setTodoFollowRecordId(todo.getTodoFollowRecordId());
        dto.setBelongEmployeeId(todo.getBelongEmployeeId());
        dto.setBelongEmployeeName(todo.getBelongEmployeeName());

        // UTC 时间字段
        dto.setUtcStartTime(todo.getStartTime());
        dto.setUtcEndTime(todo.getEndTime());
        dto.setUtcVisitTime(todo.getVisitTime());

        // 获取用户时区并转换
        ZoneId displayZone = getUserTimezone();
        dto.setTimezoneAndConvert(displayZone);

        // 计算进度状态
        dto.calculateProgressStatus();

        return dto;
    }

    /**
     * 将实体列表转换为 DTO 列表
     *
     * @param todos 实体列表
     * @return DTO 列表
     */
    public java.util.List<TodoDTO> toDTOList(java.util.List<Todo> todos) {
        if (todos == null) {
            return java.util.Collections.emptyList();
        }
        return todos.stream()
                .map(this::toDTO)
                .collect(java.util.stream.Collectors.toList());
    }

    /**
     * 将 DTO 转换为实体 (带时区转换)
     *
     * @param dto DTO
     * @return 实体
     */
    public Todo toEntity(TodoDTO dto) {
        if (dto == null) {
            return null;
        }

        Todo todo = new Todo();

        // 基本字段复制
        todo.setId(dto.getId());
        todo.setTodoNo(dto.getTodoNo());
        todo.setTodoContent(dto.getTodoContent());
        todo.setBrandName(dto.getBrandName());
        todo.setBrandCountry(dto.getBrandCountry());
        todo.setContactName(dto.getContactName());
        todo.setCompanyName(dto.getCompanyName());
        todo.setContactPhone(dto.getContactPhone());
        todo.setTodoStatus(dto.getTodoStatus());
        todo.setVisitMethod(dto.getVisitMethod());
        todo.setLeadId(dto.getLeadId());
        todo.setCustomerId(dto.getCustomerId());
        todo.setParticipants(dto.getParticipants());
        todo.setParticipantNames(dto.getParticipantNames());
        todo.setCooperationIntent(dto.getCooperationIntent());
        todo.setSalesStage(dto.getSalesStage());
        todo.setVisitDetails(dto.getVisitDetails());
        todo.setTodoFollowRecordId(dto.getTodoFollowRecordId());
        todo.setBelongEmployeeId(dto.getBelongEmployeeId());
        todo.setBelongEmployeeName(dto.getBelongEmployeeName());

        // 时间字段转换: 本地时区 -> UTC
        if (dto.getStartTime() != null) {
            todo.setStartTime(convertToUtc(dto.getStartTime()));
        }
        if (dto.getEndTime() != null) {
            todo.setEndTime(convertToUtc(dto.getEndTime()));
        }
        if (dto.getVisitTime() != null) {
            todo.setVisitTime(convertToUtc(dto.getVisitTime()));
        }

        return todo;
    }

    /**
     * 获取用户时区
     */
    private ZoneId getUserTimezone() {
        String timezoneId = userContextHolder.getTimezone();
        if (timezoneId == null || timezoneId.isEmpty()) {
            return timezoneUtil.getSystemDefaultZone();
        }
        return timezoneUtil.getZoneId(timezoneId);
    }

    /**
     * 将本地时间转换为 UTC 时间
     *
     * @param localDateTime 本地时间
     * @return UTC 时间
     */
    private LocalDateTime convertToUtc(LocalDateTime localDateTime) {
        if (localDateTime == null) {
            return null;
        }
        ZoneId displayZone = getUserTimezone();
        return timezoneUtil.toUtc(localDateTime, displayZone);
    }

    /**
     * 批量转换实体为 DTO (使用指定时区)
     *
     * @param todos      实体列表
     * @param timezoneId 时区ID
     * @return DTO 列表
     */
    public java.util.List<TodoDTO> toDTOListWithTimezone(java.util.List<Todo> todos, String timezoneId) {
        if (todos == null) {
            return java.util.Collections.emptyList();
        }

        ZoneId displayZone = timezoneUtil.getZoneId(timezoneId);

        return todos.stream()
                .map(todo -> {
                    TodoDTO dto = new TodoDTO();
                    copyBasicFields(todo, dto);
                    dto.setUtcStartTime(todo.getStartTime());
                    dto.setUtcEndTime(todo.getEndTime());
                    dto.setUtcVisitTime(todo.getVisitTime());
                    dto.setTimezoneAndConvert(displayZone);
                    dto.calculateProgressStatus();
                    return dto;
                })
                .collect(java.util.stream.Collectors.toList());
    }

    /**
     * 复制基本字段
     */
    private void copyBasicFields(Todo source, TodoDTO target) {
        target.setId(source.getId());
        target.setTodoNo(source.getTodoNo());
        target.setTodoContent(source.getTodoContent());
        target.setBrandName(source.getBrandName());
        target.setBrandCountry(source.getBrandCountry());
        target.setContactName(source.getContactName());
        target.setCompanyName(source.getCompanyName());
        target.setContactPhone(source.getContactPhone());
        target.setTodoStatus(source.getTodoStatus());
        target.setVisitMethod(source.getVisitMethod());
        target.setLeadId(source.getLeadId());
        target.setCustomerId(source.getCustomerId());
        target.setParticipants(source.getParticipants());
        target.setParticipantNames(source.getParticipantNames());
        target.setCooperationIntent(source.getCooperationIntent());
        target.setSalesStage(source.getSalesStage());
        target.setVisitDetails(source.getVisitDetails());
        target.setTodoFollowRecordId(source.getTodoFollowRecordId());
        target.setBelongEmployeeId(source.getBelongEmployeeId());
        target.setBelongEmployeeName(source.getBelongEmployeeName());
    }
}
