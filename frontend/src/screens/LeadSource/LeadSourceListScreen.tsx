import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAtom, useSetAtom } from 'jotai';
import {
  leadSourceListAtom,
  loadingAtom,
  fetchLeadSourcesAtom,
  currentPageAtom,
  pageSizeAtom,
  totalAtom,
  queryParamsAtom,
} from '../../store/leadSource';
import { LeadSource } from '../../types';

/**
 * 线索来源列表页面
 */
function LeadSourceListScreen(): JSX.Element {
  const [leadSources, setLeadSources] = useAtom(leadSourceListAtom);
  const [loading, setLoading] = useAtom(loadingAtom);
  const [total, setTotal] = useAtom(totalAtom);
  const [currentPage, setCurrentPage] = useAtom(currentPageAtom);
  const [pageSize] = useAtom(pageSizeAtom);
  const [queryParams, setQueryParams] = useAtom(queryParamsAtom);
  const fetchLeadSources = useSetAtom(fetchLeadSourcesAtom);

  useEffect(() => {
    fetchLeadSources();
  }, [fetchLeadSources]);

  const handleToggleEnabled = async (id: number, enabled: boolean) => {
    try {
      // TODO: 调用API切换状态
      // await leadSourceService.toggleEnabled(id);
      // 重新加载列表
      fetchLeadSources();
    } catch (error) {
      console.error('切换状态失败:', error);
    }
  };

  const renderLeadSourceItem = (item: LeadSource) => (
    <View key={item.id} style={styles.itemContainer}>
      <View style={styles.itemHeader}>
        <Text style={styles.sourceName}>{item.sourceName}</Text>
        <TouchableOpacity
          style={[
            styles.statusBadge,
            item.enabled ? styles.statusEnabled : styles.statusDisabled,
          ]}
          onPress={() => handleToggleEnabled(item.id, item.enabled)}>
          <Text
            style={[
              styles.statusText,
              item.enabled ? styles.textEnabled : styles.textDisabled,
            ]}>
            {item.enabled ? '启用' : '停用'}
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.itemBody}>
        <View style={styles.row}>
          <Text style={styles.label}>业务线:</Text>
          <Text style={styles.value}>{item.businessLine}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>来源类型:</Text>
          <Text style={styles.value}>{item.sourceType}</Text>
        </View>
        {item.description ? (
          <View style={styles.row}>
            <Text style={styles.label}>描述:</Text>
            <Text style={styles.value}>{item.description}</Text>
          </View>
        ) : null}
        <View style={styles.row}>
          <Text style={styles.label}>创建时间:</Text>
          <Text style={styles.value}>
            {new Date(item.createdAt).toLocaleString('zh-CN')}
          </Text>
        </View>
      </View>
      <View style={styles.itemFooter}>
        <TouchableOpacity style={styles.editButton}>
          <Text style={styles.editButtonText}>编辑</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* 查询条件 */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchTitle}>查询条件</Text>
        {/* TODO: 添加查询表单 */}
        <View style={styles.searchButtons}>
          <TouchableOpacity style={styles.searchButton}>
            <Text style={styles.searchButtonText}>查询</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.resetButton}
            onPress={() => {
              setQueryParams({
                sourceName: '',
                businessLine: [],
                enabled: undefined,
                sortField: 'updated_at',
                sortOrder: 'desc',
              });
              setCurrentPage(1);
              fetchLeadSources();
            }}>
            <Text style={styles.resetButtonText}>重置</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 统计信息 */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          共 {total} 条线索来源
        </Text>
      </View>

      {/* 列表 */}
      <ScrollView style={styles.listContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1890ff" />
            <Text style={styles.loadingText}>加载中...</Text>
          </View>
        ) : leadSources.length > 0 ? (
          leadSources.map((item) => renderLeadSourceItem(item))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>暂无数据</Text>
          </View>
        )}
      </ScrollView>

      {/* 分页 */}
      <View style={styles.paginationContainer}>
        <TouchableOpacity
          style={[styles.pageButton, currentPage <= 1 && styles.pageButtonDisabled]}
          onPress={() => {
            if (currentPage > 1) {
              setCurrentPage(currentPage - 1);
              fetchLeadSources();
            }
          }}
          disabled={currentPage <= 1}>
          <Text style={styles.pageButtonText}>上一页</Text>
        </TouchableOpacity>
        <Text style={styles.pageInfo}>
          {currentPage} / {Math.ceil(total / pageSize)}
        </Text>
        <TouchableOpacity
          style={[
            styles.pageButton,
            currentPage >= Math.ceil(total / pageSize) &&
              styles.pageButtonDisabled,
          ]}
          onPress={() => {
            if (currentPage < Math.ceil(total / pageSize)) {
              setCurrentPage(currentPage + 1);
              fetchLeadSources();
            }
          }}
          disabled={currentPage >= Math.ceil(total / pageSize)}>
          <Text style={styles.pageButtonText}>下一页</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  searchTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  searchButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  searchButton: {
    flex: 1,
    backgroundColor: '#1890ff',
    paddingVertical: 10,
    borderRadius: 4,
    alignItems: 'center',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  resetButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d9d9d9',
    paddingVertical: 10,
    borderRadius: 4,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#666',
    fontSize: 14,
  },
  statsContainer: {
    backgroundColor: '#fff',
    padding: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  statsText: {
    fontSize: 14,
    color: '#666',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
  itemContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    padding: 16,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sourceName: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusEnabled: {
    backgroundColor: '#f0f9ff',
  },
  statusDisabled: {
    backgroundColor: '#f5f5f5',
  },
  statusText: {
    fontSize: 12,
  },
  textEnabled: {
    color: '#1890ff',
  },
  textDisabled: {
    color: '#999',
  },
  itemBody: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: '#666',
    width: 80,
  },
  value: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  itemFooter: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  editButton: {
    backgroundColor: '#1890ff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  editButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  pageButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#1890ff',
    borderRadius: 4,
  },
  pageButtonDisabled: {
    backgroundColor: '#d9d9d9',
  },
  pageButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  pageInfo: {
    fontSize: 14,
    color: '#666',
  },
});

export default LeadSourceListScreen;
