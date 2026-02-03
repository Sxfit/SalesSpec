import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useSharedApi } from '@sales-spec/shared/api';
import { Lead } from '@sales-spec/shared/types';
import { t } from '@sales-spec/shared/i18n';
import { PAGE_SIZE } from '@sales-spec/shared/constants';
import { styles } from './styles';

interface LeadItemProps {
  lead: Lead;
  onPress: (lead: Lead) => void;
}

function LeadCard({ lead, onPress }: LeadItemProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(lead)}>
      <View style={styles.cardHeader}>
        <Text style={styles.name}>{lead.name}</Text>
        <Text style={styles.status}>{lead.status}</Text>
      </View>
      {lead.phone && <Text style={styles.phone}>{lead.phone}</Text>}
      {lead.company && <Text style={styles.company}>{lead.company}</Text>}
    </TouchableOpacity>
  );
}

function EmptyState() {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>{t('common.noData')}</Text>
    </View>
  );
}

export default function LeadPoolScreen() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const api = useSharedApi();

  const fetchLeads = useCallback(async (pageNum: number = 1) => {
    if (pageNum === 1) {
      setLoading(true);
    }
    try {
      const response = await api.get<{ records: Lead[]; total: number }>(
        '/api/v1/leads/pool',
        { params: { page: pageNum, size: PAGE_SIZE } }
      );
      const records = response.records || [];
      setHasMore(records.length === PAGE_SIZE);
      if (pageNum === 1) {
        setLeads(records);
      } else {
        setLeads(prev => [...prev, ...records]);
      }
    } catch (error) {
      console.error('获取线索列表失败:', error);
    } finally {
      setLoading(false);
    }
  }, [api]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    await fetchLeads(1);
    setRefreshing(false);
  }, [fetchLeads]);

  const onEndReached = useCallback(async () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      await fetchLeads(nextPage);
    }
  }, [loading, hasMore, page, fetchLeads]);

  const handleLeadPress = useCallback((lead: Lead) => {
    // TODO: 跳转到线索详情
    console.log('点击线索:', lead.id);
  }, []);

  const renderItem = ({ item }: { item: Lead }) => (
    <LeadCard lead={item} onPress={handleLeadPress} />
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={leads}
        renderItem={renderItem}
        keyExtractor={(item) => String(item.id)}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.1}
        ListEmptyComponent={!loading ? <EmptyState /> : null}
        ListFooterComponent={
          loading && hasMore ? <ActivityIndicator style={styles.loading} /> : null
        }
      />
    </View>
  );
}
