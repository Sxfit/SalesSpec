/**
 * ComponentDemo - 组件库展示页面
 * 展示所有 UI 组件的使用示例
 */

import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useMount } from 'ahooks';
import React, { useState } from 'react';
import {
  ScrollView,
  Text,
  View,
} from 'react-native';
import GradientScreenContainer from '../../components/GradientScreenContainer';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  Divider,
  GlassCard,
  GradientButton,
  Image,
  Input,
  LinearProgress,
  List,
  ListItem,
  MetricCard,
  RadioGroup,
  SearchBar,
  Skeleton,
  Slider,
  StatCard,
  Tabs,
  Tooltip,
} from '../../components/ui';
import { colors, spacing } from '../../theme';

type RootStackParamList = {
  ComponentDemo: undefined;
};

export default function ComponentDemo() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  
  // 状态管理
  const [inputValue, setInputValue] = useState('');
  const [checkboxChecked, setCheckboxChecked] = useState(false);
  const [radioValue, setRadioValue] = useState('option1');
  const [sliderValue, setSliderValue] = useState(50);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('tab1');
  const [searchValue, setSearchValue] = useState('');

  // 设置导航栏标题
  useMount(() => {
    navigation.setOptions({
      title: '组件库演示',
      headerBackButtonDisplayMode: 'minimal',
    });
  });

  return (
    <GradientScreenContainer>
        <ScrollView className="flex-1" contentContainerStyle={{ padding: spacing.md }}>
          {/* 现代科技感组件 */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-text mb-2">✨ 现代科技感组件</Text>
            <Text className="text-sm text-textSecondary mb-4">Glassmorphism + 渐变 + 动画效果</Text>

            {/* 渐变按钮 */}
            <GlassCard
              title="GradientButton 渐变按钮"
              subtitle="现代科技感的渐变按钮，支持动画效果"
              containerStyle={{ marginBottom: spacing.md }}
              modernShadow
            >
              <View className="gap-3">
                <View className="flex-row gap-2 flex-wrap">
                  <GradientButton title="Primary" color="primary" size="small" />
                  <GradientButton title="Success" color="success" size="medium" />
                  <GradientButton title="Warning" color="warning" size="large" />
                </View>
                <GradientButton
                  title="带图标渐变"
                  color="primary"
                  leftIcon={{ name: 'rocket-launch', type: 'material-community' }}
                  rightIcon={{ name: 'arrow-right', type: 'material-community' }}
                />
                <GradientButton title="全宽渐变" color="primary" fullWidth />
              </View>
            </GlassCard>

            {/* Glassmorphism 卡片 */}
            <View className="mb-4">
              <Text className="text-lg font-semibold text-text mb-3">GlassCard 玻璃态卡片</Text>
              <GlassCard
                title="玻璃态效果"
                subtitle="现代科技感的半透明玻璃效果"
                modernShadow
                containerStyle={{ marginBottom: spacing.sm }}
              >
                <Text className="text-textSecondary">
                  这是一个使用 Glassmorphism 效果的卡片，具有半透明背景和现代阴影效果。
                </Text>
              </GlassCard>
              <GlassCard
                title="可交互玻璃卡片"
                subtitle="点击查看动画效果"
                onPress={() => {}}
                hoverable
                modernShadow
              >
                <Text className="text-textSecondary">
                  这个卡片支持点击和悬停效果，具有流畅的动画反馈。
                </Text>
              </GlassCard>
            </View>

            {/* 现代按钮组 */}
            <Card
              title="Modern Button 现代按钮"
              subtitle="带阴影和动画的现代按钮"
              modernShadow
              containerStyle={{ marginBottom: spacing.md }}
            >
              <View className="gap-3">
                <View className="flex-row gap-2 flex-wrap">
                  <Button title="现代 Primary" variant="solid" color="primary" modernShadow />
                  <Button title="现代 Success" variant="solid" color="success" modernShadow />
                  <Button title="现代 Warning" variant="solid" color="warning" modernShadow />
                </View>
                <Button
                  title="现代按钮 + 图标"
                  variant="solid"
                  color="primary"
                  modernShadow
                  leftIcon={{ name: 'sparkles', type: 'material-community' }}
                />
                <Button
                  title="全宽现代按钮"
                  variant="solid"
                  color="primary"
                  fullWidth
                  modernShadow
                />
              </View>
            </Card>
          </View>

          {/* 基础组件 */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-text mb-2">📦 基础组件</Text>
            <Text className="text-sm text-textSecondary mb-4">核心 UI 组件库</Text>

            {/* Button */}
            <Card
              title="Button 按钮"
              subtitle="多种变体和尺寸"
              modernShadow
              containerStyle={{ marginBottom: spacing.md }}
            >
              <View className="gap-2">
                <View className="flex-row gap-2 flex-wrap">
                  <Button title="Primary" variant="solid" color="primary" size="small" />
                  <Button title="Success" variant="solid" color="success" size="medium" />
                  <Button title="Warning" variant="solid" color="warning" size="large" />
                </View>
                <View className="flex-row gap-2 flex-wrap">
                  <Button title="Outlined" variant="outlined" color="primary" />
                  <Button title="Text" variant="text" color="primary" />
                  <Button title="Ghost" variant="ghost" color="primary" />
                </View>
                <Button
                  title="带图标"
                  variant="solid"
                  leftIcon={{ name: 'heart', type: 'material-community' }}
                  rightIcon={{ name: 'arrow-right', type: 'material-community' }}
                />
                <Button title="加载中" variant="solid" loading />
                <Button title="禁用" variant="solid" disabled />
              </View>
            </Card>

            {/* Input */}
            <Card
              title="Input 输入框"
              subtitle="多种变体和状态"
              modernShadow
              containerStyle={{ marginBottom: spacing.md }}
            >
              <View className="gap-4">
                <Input
                  label="基础输入框"
                  placeholder="请输入内容"
                  value={inputValue}
                  onChangeText={setInputValue}
                  showClearButton
                />
                <Input
                  label="现代样式输入框"
                  placeholder="聚焦查看动画效果"
                  modernStyle
                  value={inputValue}
                  onChangeText={setInputValue}
                />
                <Input
                  label="带图标"
                  placeholder="搜索"
                  leftIcon={{ name: 'magnify', type: 'material-community' }}
                  rightIcon={{ name: 'eye', type: 'material-community' }}
                />
                <Input
                  label="错误状态"
                  placeholder="请输入"
                  error="这是错误提示"
                />
                <Input
                  label="禁用状态"
                  placeholder="禁用输入"
                  disabled
                />
              </View>
            </Card>

            {/* Card */}
            <Card
              title="Card 卡片"
              subtitle="标准卡片组件，支持多种配置"
              containerStyle={{ marginBottom: spacing.md }}
              rightAction={<Badge value="New" color="primary" />}
              modernShadow
            >
              <Text className="text-textSecondary">
                这是卡片的内容区域，可以放置任何内容。支持标题、副标题、操作按钮和底部区域。
              </Text>
            </Card>
            <Card
              title="可点击卡片"
              subtitle="点击查看交互效果"
              onPress={() => {}}
              hoverable
              modernShadow
              containerStyle={{ marginBottom: spacing.md }}
            >
              <Text className="text-textSecondary">
                这个卡片支持点击和悬停效果，具有流畅的动画反馈。
              </Text>
            </Card>

            {/* Badge */}
            <Card
              title="Badge 徽章"
              subtitle="状态标识和数字显示"
              modernShadow
              containerStyle={{ marginBottom: spacing.md }}
            >
              <View className="gap-3">
                <View className="flex-row gap-2 items-center flex-wrap">
                  <Badge value="99+" color="primary" />
                  <Badge value="New" color="success" />
                  <Badge value="Hot" color="warning" />
                  <Badge value="Error" color="error" />
                  <Badge dot color="primary" />
                  <Badge value={5} size="small" />
                  <Badge value={100} max={99} />
                </View>
                <View>
                  <Text className="text-sm text-textSecondary mb-2">现代样式徽章</Text>
                  <View className="flex-row gap-2 items-center flex-wrap">
                    <Badge value="New" color="primary" modernStyle />
                    <Badge value="Hot" color="warning" modernStyle />
                    <Badge value="99+" color="error" modernStyle pulse />
                  </View>
                </View>
              </View>
            </Card>

            {/* Avatar */}
            <Card
              title="Avatar 头像"
              subtitle="多种尺寸和样式"
              modernShadow
              containerStyle={{ marginBottom: spacing.md }}
            >
              <View className="flex-row gap-4 items-center">
                <Avatar size="small" title="张三" />
                <Avatar size="medium" title="李四" />
                <Avatar size="large" title="王五" />
                <Avatar size="xlarge" title="赵六" />
                <Avatar
                  size="medium"
                  icon={{ name: 'user', type: 'material-community' }}
                />
                <Avatar
                  size="medium"
                  source={{ uri: 'https://i.pravatar.cc/150?img=1' }}
                />
              </View>
            </Card>

            {/* Divider */}
            <Card
              title="Divider 分割线"
              subtitle="水平和垂直方向"
              modernShadow
              containerStyle={{ marginBottom: spacing.md }}
            >
              <Text className="text-textSecondary mb-2">上部分内容</Text>
              <Divider />
              <Text className="text-textSecondary mt-2">下部分内容</Text>
              <Divider text="或" textPosition="center" />
              <View className="flex-row items-center mt-2">
                <Text className="text-textSecondary">左侧</Text>
                <Divider orientation="vertical" width={20} />
                <Text className="text-textSecondary">右侧</Text>
              </View>
            </Card>
          </View>

          {/* 布局组件 */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-text mb-2">📐 布局组件</Text>
            <Text className="text-sm text-textSecondary mb-4">列表、骨架屏等布局组件</Text>

            {/* List */}
            <Card title="List 列表" containerStyle={{ marginBottom: spacing.md }}>
              <List card>
                <ListItem
                  title="列表项 1"
                  subtitle="这是副标题"
                  leftIcon={{ name: 'home', type: 'material-community' }}
                  rightIcon={{ name: 'chevron-right', type: 'material-community' }}
                  onPress={() => {}}
                />
                <ListItem
                  title="列表项 2"
                  description="这是描述文本"
                  bottomDivider
                />
                <ListItem
                  title="列表项 3"
                  rightContent={<Badge value="New" />}
                />
              </List>
            </Card>

            {/* Skeleton */}
            <Card title="Skeleton 骨架屏" containerStyle={{ marginBottom: spacing.md }}>
              <View className="gap-2">
                <Skeleton type="text" width="100%" height={16} />
                <Skeleton type="text" width="80%" height={16} />
                <Skeleton type="rectangular" width="100%" height={100} />
                <View className="flex-row gap-2">
                  <Skeleton type="circular" width={40} height={40} />
                  <View className="flex-1 gap-2">
                    <Skeleton type="text" width="100%" height={16} />
                    <Skeleton type="text" width="60%" height={16} />
                  </View>
                </View>
              </View>
            </Card>
          </View>

          {/* 反馈组件 */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-text mb-2">💬 反馈组件</Text>
            <Text className="text-sm text-textSecondary mb-4">进度、对话框等反馈组件</Text>

            {/* Progress */}
            <Card title="Progress 进度条" containerStyle={{ marginBottom: spacing.md }}>
              <View className="gap-4">
                <View>
                  <Text className="text-sm text-textSecondary mb-2">线性进度条</Text>
                  <LinearProgress value={30} />
                  <LinearProgress value={60} color={colors.success} />
                  <LinearProgress value={90} showText />
                </View>
                <View className="flex-row gap-4">
                  <CircularProgress value={25} size={60} />
                  <CircularProgress value={50} size={60} />
                  <CircularProgress value={75} size={60} />
                  <CircularProgress value={100} size={60} />
                </View>
              </View>
            </Card>

            {/* Dialog */}
            <Card title="Dialog 对话框" containerStyle={{ marginBottom: spacing.md }}>
              <Button
                title="打开对话框"
                variant="solid"
                onPress={() => setDialogVisible(true)}
              />
              <Dialog
                visible={dialogVisible}
                title="确认操作"
                message="确定要执行此操作吗？"
                buttons={[
                  {
                    text: '取消',
                    style: 'default',
                    onPress: () => setDialogVisible(false),
                  },
                  {
                    text: '确定',
                    style: 'primary',
                    onPress: () => setDialogVisible(false),
                  },
                ]}
                onClose={() => setDialogVisible(false)}
              />
            </Card>
          </View>

          {/* 导航组件 */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-text mb-2">🧭 导航组件</Text>
            <Text className="text-sm text-textSecondary mb-4">标签页、搜索栏等导航组件</Text>

            {/* Tabs */}
            <Card title="Tabs 标签页" containerStyle={{ marginBottom: spacing.md }}>
              <Tabs
                items={[
                  { key: 'tab1', label: '标签1' },
                  { key: 'tab2', label: '标签2' },
                  { key: 'tab3', label: '标签3' },
                ]}
                value={activeTab}
                onChange={setActiveTab}
              />
              <View className="mt-4 p-4 bg-backgroundLight rounded-lg">
                <Text className="text-text">
                  当前选中: {activeTab}
                </Text>
              </View>
            </Card>

            {/* SearchBar */}
            <Card title="SearchBar 搜索栏" containerStyle={{ marginBottom: spacing.md }}>
              <SearchBar
                value={searchValue}
                onChangeText={setSearchValue}
                placeholder="搜索..."
                onSearch={(text) => console.log('搜索:', text)}
              />
            </Card>
          </View>

          {/* 表单组件 */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-text mb-2">📝 表单组件</Text>
            <Text className="text-sm text-textSecondary mb-4">复选框、单选框、滑块等表单组件</Text>

            {/* Checkbox */}
            <Card title="Checkbox 复选框" containerStyle={{ marginBottom: spacing.md }}>
              <View className="gap-3">
                <Checkbox
                  label="选项 1"
                  checked={checkboxChecked}
                  onPress={setCheckboxChecked}
                />
                <Checkbox label="选项 2" defaultChecked />
                <Checkbox label="禁用选项" disabled />
              </View>
            </Card>

            {/* Radio */}
            <Card title="Radio 单选框" containerStyle={{ marginBottom: spacing.md }}>
              <RadioGroup
                options={[
                  { value: 'option1', label: '选项 1' },
                  { value: 'option2', label: '选项 2' },
                  { value: 'option3', label: '选项 3' },
                ]}
                value={radioValue}
                onChange={setRadioValue}
              />
            </Card>

            {/* Slider */}
            <Card title="Slider 滑块" containerStyle={{ marginBottom: spacing.md }}>
              <Slider
                value={sliderValue}
                onValueChange={setSliderValue}
                minimumValue={0}
                maximumValue={100}
                showValue
              />
            </Card>
          </View>

          {/* 其他组件 */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-text mb-2">🎨 其他组件</Text>
            <Text className="text-sm text-textSecondary mb-4">标签、提示、图片等辅助组件</Text>

            {/* Chip */}
            <Card title="Chip 标签" containerStyle={{ marginBottom: spacing.md }}>
              <View className="flex-row gap-2 flex-wrap">
                <Chip label="标签1" variant="filled" />
                <Chip label="标签2" variant="outlined" selected />
                <Chip
                  label="可删除"
                  variant="filled"
                  onDelete={() => console.log('删除')}
                />
                <Chip label="可点击" variant="outlined" onPress={() => {}} />
              </View>
            </Card>

            {/* Tooltip */}
            <Card title="Tooltip 工具提示" containerStyle={{ marginBottom: spacing.md }}>
              <View className="flex-row gap-4">
                <Tooltip text="这是提示信息" position="top">
                  <Button title="上" variant="outlined" size="small" />
                </Tooltip>
                <Tooltip text="这是提示信息" position="bottom">
                  <Button title="下" variant="outlined" size="small" />
                </Tooltip>
                <Tooltip text="这是提示信息" position="left">
                  <Button title="左" variant="outlined" size="small" />
                </Tooltip>
                <Tooltip text="这是提示信息" position="right">
                  <Button title="右" variant="outlined" size="small" />
                </Tooltip>
              </View>
            </Card>

            {/* Image */}
            <Card
              title="Image 图片"
              subtitle="增强的图片组件"
              modernShadow
              containerStyle={{ marginBottom: spacing.md }}
            >
              <View className="flex-row gap-4">
                <Image
                  source={{ uri: 'https://picsum.photos/100/100' }}
                  style={{ width: 100, height: 100 }}
                />
                <Image
                  source={{ uri: 'https://picsum.photos/100/100' }}
                  circular
                  style={{ width: 100, height: 100 }}
                />
              </View>
            </Card>
          </View>

          {/* 数据展示组件 */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-text mb-2">📊 数据展示组件</Text>
            <Text className="text-sm text-textSecondary mb-4">统计卡片、指标卡片等数据可视化组件</Text>

            {/* StatCard */}
            <View className="mb-4">
              <Text className="text-lg font-semibold text-text mb-3">StatCard 统计卡片</Text>
              <View className="flex-row gap-3 flex-wrap">
                <StatCard
                  title="总销售额"
                  value="¥128,500"
                  change="+12.5%"
                  trend="up"
                  icon={{ name: 'chart-line', type: 'material-community', color: colors.success }}
                  modernStyle
                />
                <StatCard
                  title="新客户"
                  value="1,234"
                  change="-5.2%"
                  trend="down"
                  icon={{ name: 'account-plus', type: 'material-community', color: colors.error }}
                  modernStyle
                />
                <StatCard
                  title="订单数"
                  value="5,678"
                  change="+0.0%"
                  trend="neutral"
                  icon={{ name: 'shopping', type: 'material-community', color: colors.primary }}
                  modernStyle
                />
              </View>
            </View>

            {/* MetricCard */}
            <View className="mb-4">
              <Text className="text-lg font-semibold text-text mb-3">MetricCard 指标卡片</Text>
              <View className="gap-3">
                <MetricCard
                  label="月度收入"
                  value="128"
                  unit="万"
                  description="较上月增长 15%"
                  gradientColors={[colors.primary, colors.primaryLight]}
                  icon="💰"
                  modernStyle
                />
                <MetricCard
                  label="活跃用户"
                  value="12.5"
                  unit="K"
                  description="日活跃用户数"
                  gradientColors={[colors.success, '#4CAF50']}
                  icon="👥"
                  modernStyle
                />
              </View>
            </View>
          </View>

          {/* 操作组件 */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-text mb-2">⚡ 操作组件</Text>
            <Text className="text-sm text-textSecondary mb-4">悬浮按钮等操作组件</Text>

            {/* FloatingActionButton */}
            <Card
              title="FloatingActionButton 悬浮按钮"
              subtitle="快速操作按钮"
              modernShadow
              containerStyle={{ marginBottom: spacing.md }}
            >
              <View className="gap-4">
                <Text className="text-sm text-textSecondary">
                  FAB 按钮会显示在屏幕指定位置（实际使用中）
                </Text>
                <View className="flex-row gap-3 flex-wrap items-center">
                  <View className="w-16 h-16 rounded-full bg-primary items-center justify-center">
                    <Text className="text-white text-xs text-center">右下</Text>
                  </View>
                  <View className="w-16 h-16 rounded-full bg-success items-center justify-center">
                    <Text className="text-white text-xs text-center">左下</Text>
                  </View>
                  <View className="w-16 h-16 rounded-full bg-warning items-center justify-center">
                    <Text className="text-white text-xs text-center">右上</Text>
                  </View>
                  <View className="w-16 h-16 rounded-full bg-error items-center justify-center">
                    <Text className="text-white text-xs text-center">左上</Text>
                  </View>
                </View>
              </View>
            </Card>
          </View>
        </ScrollView>
    </GradientScreenContainer>
  );
}
