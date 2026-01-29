package com.enterprise.backend.common.util;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;
import java.util.Random;

/**
 * 自动分配算法工具类
 *
 * 说明：
 * - 当前实现聚焦任务 4.2~4.4 所需的三种基础算法：
 *   - 随机平均分配
 *   - 顺序平均分配
 *   - 自定义比例分配
 * - 该工具类不依赖数据库,仅根据传入的员工列表与线索数量返回分配结果,
 *   后续可在定时任务或业务服务中复用。
 */
public final class AssignmentAlgorithmUtils {

    private static final Random RANDOM = new SecureRandom();

    private AssignmentAlgorithmUtils() {
    }

    /**
     * 随机平均分配算法
     *
     * @param ownerIds  员工ID列表
     * @param leadCount 待分配线索数量
     * @return 与线索一一对应的员工ID列表
     */
    public static List<Long> randomAverage(List<Long> ownerIds, int leadCount) {
        if (leadCount <= 0 || ownerIds == null || ownerIds.isEmpty()) {
            return Collections.emptyList();
        }
        List<Long> result = new ArrayList<>(leadCount);
        int n = ownerIds.size();
        for (int i = 0; i < leadCount; i++) {
            int idx = RANDOM.nextInt(n);
            result.add(ownerIds.get(idx));
        }
        return result;
    }

    /**
     * 顺序平均分配算法(轮询分配)
     *
     * @param ownerIds   员工ID列表(按配置顺序)
     * @param leadCount  待分配线索数量
     * @param startIndex 起始下标(可用于记录上次分配位置,当前简化为0调用)
     * @return 与线索一一对应的员工ID列表
     */
    public static List<Long> sequenceRoundRobin(List<Long> ownerIds, int leadCount, int startIndex) {
        if (leadCount <= 0 || ownerIds == null || ownerIds.isEmpty()) {
            return Collections.emptyList();
        }
        List<Long> result = new ArrayList<>(leadCount);
        int n = ownerIds.size();
        int index = Math.max(0, startIndex) % n;
        for (int i = 0; i < leadCount; i++) {
            result.add(ownerIds.get(index));
            index = (index + 1) % n;
        }
        return result;
    }

    /**
     * 自定义比例分配算法(基于权重)
     *
     * 实现思路：
     * - 根据权重列表生成一个“分配序列”(如 A:1,B:2 → [A,B,B])
     * - 对于待分配的线索,依次从该序列中取用户,循环使用,从而在一个周期内接近配置比例。
     *
     * @param ownerIds  员工ID列表(与权重一一对应)
     * @param weights   权重列表(整数1-9999)
     * @param leadCount 待分配线索数量
     * @return 与线索一一对应的员工ID列表
     */
    public static List<Long> weightedRatio(List<Long> ownerIds, List<Integer> weights, int leadCount) {
        if (leadCount <= 0 || ownerIds == null || ownerIds.isEmpty()
                || weights == null || weights.size() != ownerIds.size()) {
            return Collections.emptyList();
        }

        List<Long> cleanedOwnerIds = new ArrayList<>();
        List<Integer> cleanedWeights = new ArrayList<>();

        for (int i = 0; i < ownerIds.size(); i++) {
            Long ownerId = ownerIds.get(i);
            Integer weight = weights.get(i);
            if (ownerId == null || weight == null || weight <= 0) {
                continue;
            }
            cleanedOwnerIds.add(ownerId);
            cleanedWeights.add(weight);
        }

        if (cleanedOwnerIds.isEmpty()) {
            return Collections.emptyList();
        }

        // 构建一个最小分配周期,长度不超过 100 个位置,避免权重过大导致序列过长
        List<Long> cycle = buildWeightedCycle(cleanedOwnerIds, cleanedWeights, 100);
        List<Long> result = new ArrayList<>(leadCount);

        int cycleSize = cycle.size();
        for (int i = 0; i < leadCount; i++) {
            result.add(cycle.get(i % cycleSize));
        }
        return result;
    }

    private static List<Long> buildWeightedCycle(List<Long> ownerIds, List<Integer> weights, int maxCycleSize) {
        int totalWeight = weights.stream().filter(Objects::nonNull).mapToInt(Integer::intValue).sum();
        if (totalWeight <= 0) {
            return new ArrayList<>(ownerIds);
        }

        // 归一化到不超过 maxCycleSize 的周期
        double scale = Math.min(1D, maxCycleSize / (double) totalWeight);
        List<Long> cycle = new ArrayList<>();

        for (int i = 0; i < ownerIds.size(); i++) {
            Long ownerId = ownerIds.get(i);
            int weight = weights.get(i);
            int slots = Math.max(1, (int) Math.round(weight * scale));
            for (int j = 0; j < slots; j++) {
                cycle.add(ownerId);
            }
        }

        if (cycle.isEmpty()) {
            cycle.addAll(ownerIds);
        }

        return cycle;
    }
}

