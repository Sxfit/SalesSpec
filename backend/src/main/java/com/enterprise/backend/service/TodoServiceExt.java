package com.enterprise.backend.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.enterprise.backend.common.i18n.TimezoneUtil;
import com.enterprise.backend.dto.TodoDTO;
import com.enterprise.backend.entity.Todo;
import com.enterprise.backend.common.converter.TodoConverter;
import com.enterprise.backend.common.security.UserContextHolder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 待办服务增强版
 *
 * 在原有 TodoService 基础上增加时区支持
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class TodoServiceExt {

    private final com.enterprise.backend.service.TodoService todoService;
    private final TodoConverter todoConverter;
    private final TimezoneUtil timezoneUtil;
    private final UserContextHolder userContextHolder;

    /**
     * 创建待办(自动处理时区)
     *
     * @param dto 待办DTO
     */
    public void createTodo(TodoDTO dto) {
        Todo entity = todoConverter.toEntity(dto);
        todoService.createTodo(entity);
        log.info("创建待办成功: id={}", entity.getId());
    }

    /**
     * 更新待办(自动处理时区)
     *
     * @param dto 待办DTO
     */
    public void updateTodo(TodoDTO dto) {
        Todo entity = todoConverter.toEntity(dto);
        todoService.updateTodo(entity);
        log.info("更新待办成功: id={}", entity.getId());
    }

    /**
     * 获取待办详情(自动转换时区)
     *
     * @param id 待办ID
     * @return 待办DTO
     */
    public TodoDTO getTodo(Long id) {
        Todo entity = todoService.getById(id);
        if (entity == null) {
            return null;
        }
        return todoConverter.toDTO(entity);
    }

    /**
     * 获取待办列表(自动转换时区)
     *
     * @return 待办DTO列表
     */
    public List<TodoDTO> listTodos() {
        List<Todo> entities = todoService.list();
        return todoConverter.toDTOList(entities);
    }

    /**
     * 获取待办列表(指定时区)
     *
     * @param timezoneId 时区ID
     * @return 待办DTO列表
     */
    public List<TodoDTO> listTodos(String timezoneId) {
        List<Todo> entities = todoService.list();
        if (timezoneId == null || timezoneId.isEmpty()) {
            return todoConverter.toDTOList(entities);
        }
        return todoConverter.toDTOListWithTimezone(entities, timezoneId);
    }

    /**
     * 获取某天的待办列表
     *
     * @param date       日期
     * @param timezoneId 时区ID
     * @return 待办DTO列表
     */
    public List<TodoDTO> getTodosByDate(LocalDateTime date, String timezoneId) {
        ZoneId zone = timezoneUtil.getZoneId(timezoneId);

        // 获取当天开始和结束时间
        LocalDateTime startOfDay = date.atZone(zone).toLocalDate().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);

        // 转换为 UTC
        LocalDateTime utcStart = timezoneUtil.toUtc(startOfDay, zone);
        LocalDateTime utcEnd = timezoneUtil.toUtc(endOfDay, zone);

        // 查询
        List<Todo> entities = todoService.list().stream()
                .filter(todo -> {
                    LocalDateTime startTime = todo.getStartTime();
                    return startTime != null && !startTime.isBefore(utcStart) && startTime.isBefore(utcEnd);
                })
                .collect(Collectors.toList());

        return todoConverter.toDTOListWithTimezone(entities, timezoneId);
    }

    /**
     * 获取即将到期的待办
     *
     * @param hours    小时内
     * @param timezoneId 时区ID
     * @return 待办DTO列表
     */
    public List<TodoDTO> getUpcomingTodos(int hours, String timezoneId) {
        ZoneId zone = timezoneUtil.getZoneId(timezoneId);
        LocalDateTime now = LocalDateTime.now(zone);
        LocalDateTime future = now.plusHours(hours);

        // 转换为 UTC
        LocalDateTime utcNow = timezoneUtil.toUtc(now, zone);
        LocalDateTime utcFuture = timezoneUtil.toUtc(future, zone);

        List<Todo> entities = todoService.list().stream()
                .filter(todo -> {
                    LocalDateTime startTime = todo.getStartTime();
                    return startTime != null
                            && todo.getTodoStatus() != 1
                            && !startTime.isBefore(utcNow)
                            && startTime.isBefore(utcFuture);
                })
                .collect(Collectors.toList());

        return todoConverter.toDTOListWithTimezone(entities, timezoneId);
    }

    /**
     * 获取过期的待办
     *
     * @param timezoneId 时区ID
     * @return 待办DTO列表
     */
    public List<TodoDTO> getExpiredTodos(String timezoneId) {
        ZoneId zone = timezoneUtil.getZoneId(timezoneId);
        LocalDateTime now = LocalDateTime.now(zone);
        LocalDateTime utcNow = timezoneUtil.toUtc(now, zone);

        List<Todo> entities = todoService.list().stream()
                .filter(todo -> {
                    LocalDateTime endTime = todo.getEndTime();
                    return endTime != null
                            && todo.getTodoStatus() != 1
                            && endTime.isBefore(utcNow);
                })
                .collect(Collectors.toList());

        return todoConverter.toDTOListWithTimezone(entities, timezoneId);
    }

    /**
     * 统计待办数量(按状态)
     *
     * @return 统计结果
     */
    public TodoStatistics getStatistics() {
        List<Todo> all = todoService.list();
        long total = all.size();
        long completed = all.stream().filter(t -> t.getTodoStatus() != null && t.getTodoStatus() == 1).count();
        long pending = total - completed;

        ZoneId zone = getUserTimezone();
        LocalDateTime now = LocalDateTime.now(zone);
        LocalDateTime todayStart = now.toLocalDate().atStartOfDay();
        LocalDateTime utcTodayStart = timezoneUtil.toUtc(todayStart, zone);

        long todayNew = all.stream()
                .filter(todo -> todo.getCreateTime() != null
                        && !todo.getCreateTime().isBefore(utcTodayStart))
                .count();

        long todayCompleted = all.stream()
                .filter(todo -> todo.getTodoStatus() != null && todo.getTodoStatus() == 1
                        && todo.getUpdateTime() != null
                        && !todo.getUpdateTime().isBefore(utcTodayStart))
                .count();

        return new TodoStatistics(total, completed, pending, todayNew, todayCompleted);
    }

    private ZoneId getUserTimezone() {
        String timezoneId = userContextHolder.getTimezone();
        return timezoneUtil.getZoneId(timezoneId);
    }

    /**
     * 待办统计
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class TodoStatistics {
        private long total;
        private long completed;
        private long pending;
        private long todayNew;
        private long todayCompleted;
    }
}
