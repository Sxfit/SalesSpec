package com.enterprise.backend.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.enterprise.backend.common.result.Result;
import com.enterprise.backend.entity.Todo;
import com.enterprise.backend.service.TodoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * 待办管理控制器
 *
 * @author Enterprise
 */
@Tag(name = "待办管理", description = "待办管理相关接口")
@RestController
@RequestMapping("/todo")
@Validated
public class TodoController {

    private final TodoService todoService;

    public TodoController(TodoService todoService) {
        this.todoService = todoService;
    }

    /**
     * 分页查询待办
     */
    @Operation(summary = "分页查询待办")
    @GetMapping("/page")
    public Result<Page<Todo>> page(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") @Min(1) Integer current,
            @Parameter(description = "每页数量(20/50/100/200/1000)") @RequestParam(defaultValue = "20") @Min(1) @Max(1000) Integer size,
            @Parameter(description = "品牌名称关键词") @RequestParam(required = false) String brandName,
            @Parameter(description = "品牌国家/地区") @RequestParam(required = false) String brandCountry,
            @Parameter(description = "待办状态(0=未完成, 1=已完成)") @RequestParam(required = false) Integer todoStatus,
            @Parameter(description = "拜访形式") @RequestParam(required = false) String visitMethod,
            @Parameter(description = "归属人员工ID") @RequestParam(required = false) Long belongEmployeeId,
            @Parameter(description = "参与人ID(查询参与人包含该ID的待办)") @RequestParam(required = false) Long participantId,
            @Parameter(description = "开始时间开始") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTimeStart,
            @Parameter(description = "开始时间结束") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTimeEnd,
            @Parameter(description = "创建时间开始") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createTimeStart,
            @Parameter(description = "创建时间结束") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createTimeEnd
    ) {
        Page<Todo> page = new Page<>(current, size);
        LambdaQueryWrapper<Todo> wrapper = new LambdaQueryWrapper<>();

        if (brandName != null && !brandName.isEmpty()) {
            wrapper.like(Todo::getBrandName, brandName);
        }
        if (brandCountry != null && !brandCountry.isEmpty()) {
            wrapper.eq(Todo::getBrandCountry, brandCountry);
        }
        if (todoStatus != null) {
            wrapper.eq(Todo::getTodoStatus, todoStatus);
        }
        if (visitMethod != null && !visitMethod.isEmpty()) {
            wrapper.eq(Todo::getVisitMethod, visitMethod);
        }
        if (belongEmployeeId != null) {
            wrapper.eq(Todo::getBelongEmployeeId, belongEmployeeId);
        }
        if (participantId != null) {
            wrapper.like(Todo::getParticipants, participantId.toString());
        }
        if (startTimeStart != null) {
            wrapper.ge(Todo::getStartTime, startTimeStart);
        }
        if (startTimeEnd != null) {
            wrapper.le(Todo::getStartTime, startTimeEnd);
        }
        if (createTimeStart != null) {
            wrapper.ge(Todo::getCreateTime, createTimeStart);
        }
        if (createTimeEnd != null) {
            wrapper.le(Todo::getCreateTime, createTimeEnd);
        }

        // 默认按开始时间升序排列
        wrapper.orderByAsc(Todo::getStartTime);

        Page<Todo> result = todoService.page(page, wrapper);
        return Result.success(result);
    }

    /**
     * 根据ID查询待办详情
     */
    @Operation(summary = "根据ID查询待办详情")
    @GetMapping("/{id}")
    public Result<Todo> getById(@Parameter(description = "待办ID") @PathVariable Long id) {
        return Result.success(todoService.getById(id));
    }

    /**
     * 新增待办
     */
    @Operation(summary = "新增待办")
    @PostMapping
    public Result<Void> create(@Valid @RequestBody Todo todo) {
        todoService.createTodo(todo);
        return Result.success();
    }

    /**
     * 更新待办
     */
    @Operation(summary = "更新待办")
    @PutMapping("/{id}")
    public Result<Void> update(
            @Parameter(description = "待办ID") @PathVariable Long id,
            @Valid @RequestBody Todo todo
    ) {
        todo.setId(id);
        todoService.updateTodo(todo);
        return Result.success();
    }

    /**
     * 完成待办
     */
    @Operation(summary = "完成待办")
    @PostMapping("/{id}/complete")
    public Result<Void> complete(
            @Parameter(description = "待办ID") @PathVariable @NotNull Long id,
            @Parameter(description = "合作意向(1=有意向, 0=无意向)") @RequestParam(required = false) String cooperationIntent,
            @Parameter(description = "销售阶段(1=初步接触, 2=确定合作, 3=客户流失, 4=已注册)") @RequestParam(required = false) String salesStage,
            @Parameter(description = "访问详情") @RequestParam(required = false) String visitDetails
    ) {
        todoService.completeTodo(id, cooperationIntent, salesStage, visitDetails);
        return Result.success();
    }

    /**
     * 删除待办
     */
    @Operation(summary = "删除待办")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@Parameter(description = "待办ID") @PathVariable Long id) {
        todoService.deleteTodo(id);
        return Result.success();
    }

    /**
     * 查询待办统计
     */
    @Operation(summary = "查询待办统计")
    @GetMapping("/statistics")
    public Result<Map<String, Long>> statistics(
            @Parameter(description = "归属人员工ID") @RequestParam(required = false) Long belongEmployeeId,
            @Parameter(description = "参与人ID") @RequestParam(required = false) Long participantId
    ) {
        LambdaQueryWrapper<Todo> wrapper = new LambdaQueryWrapper<>();
        if (belongEmployeeId != null) {
            wrapper.eq(Todo::getBelongEmployeeId, belongEmployeeId);
        }
        if (participantId != null) {
            wrapper.like(Todo::getParticipants, participantId.toString());
        }

        LocalDateTime now = LocalDateTime.now();
        long total = todoService.count(wrapper);

        // 即将开始(未完成+未到开始时间)
        LambdaQueryWrapper<Todo> upcomingWrapper = new LambdaQueryWrapper<>();
        upcomingWrapper.eq(Todo::getBelongEmployeeId, belongEmployeeId)
                .like(participantId != null, Todo::getParticipants, participantId != null ? participantId.toString() : null)
                .eq(Todo::getTodoStatus, 0)
                .gt(Todo::getStartTime, now);
        long upcoming = todoService.count(upcomingWrapper);

        // 进行中(未完成+在时间范围内)
        LambdaQueryWrapper<Todo> inProgressWrapper = new LambdaQueryWrapper<>();
        inProgressWrapper.eq(belongEmployeeId != null, Todo::getBelongEmployeeId, belongEmployeeId)
                .like(participantId != null, Todo::getParticipants, participantId != null ? participantId.toString() : null)
                .eq(Todo::getTodoStatus, 0)
                .le(Todo::getStartTime, now)
                .ge(Todo::getEndTime, now);
        long inProgress = todoService.count(inProgressWrapper);

        // 已过期(未完成+超过结束时间)
        LambdaQueryWrapper<Todo> expiredWrapper = new LambdaQueryWrapper<>();
        expiredWrapper.eq(belongEmployeeId != null, Todo::getBelongEmployeeId, belongEmployeeId)
                .like(participantId != null, Todo::getParticipants, participantId != null ? participantId.toString() : null)
                .eq(Todo::getTodoStatus, 0)
                .lt(Todo::getEndTime, now);
        long expired = todoService.count(expiredWrapper);

        // 已结束(已完成)
        LambdaQueryWrapper<Todo> completedWrapper = new LambdaQueryWrapper<>();
        completedWrapper.eq(belongEmployeeId != null, Todo::getBelongEmployeeId, belongEmployeeId)
                .like(participantId != null, Todo::getParticipants, participantId != null ? participantId.toString() : null)
                .eq(Todo::getTodoStatus, 1);
        long completed = todoService.count(completedWrapper);

        return Result.success(Map.of(
                "total", total,
                "upcoming", upcoming,
                "inProgress", inProgress,
                "expired", expired,
                "completed", completed
        ));
    }
}
