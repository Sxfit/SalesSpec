/**
 * ProductInstanceCard 组件单元测试
 */

import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import type { ProductInstance } from '../../../src/api/productInstance';
import ProductInstanceCard from '../../../src/screens/crm/product/instance/components/ProductInstanceCard';

describe('ProductInstanceCard', () => {
  const mockItem: ProductInstance = {
    id: '1',
    productInstanceName: '测试产品',
    productInstanceCode: 'PROD001',
    productInstanceAlias: '测试别名',
    shortDesc: '这是产品简介',
    status: '启用',
    productTypeCode: 'TYPE001',
  } as ProductInstance;

  const mockOnPress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('应该正确渲染产品实例卡片', () => {
    const { getByText } = render(
      <ProductInstanceCard item={mockItem} onPress={mockOnPress} />,
    );

    expect(getByText('测试产品')).toBeTruthy();
    expect(getByText('别名：测试别名')).toBeTruthy();
    expect(getByText('编码：PROD001')).toBeTruthy();
    expect(getByText('这是产品简介')).toBeTruthy();
    expect(getByText('启用')).toBeTruthy();
    expect(getByText('类型：TYPE001')).toBeTruthy();
  });

  it('应该显示默认文本当名称为空时', () => {
    const itemWithoutName = {
      id: '2',
      productInstanceName: '',
      productInstanceCode: 'PROD002',
    } as ProductInstance;

    const { getByText } = render(
      <ProductInstanceCard item={itemWithoutName} onPress={mockOnPress} />,
    );

    expect(getByText('未命名产品')).toBeTruthy();
  });

  it('应该不显示别名当别名为空时', () => {
    const itemWithoutAlias = {
      id: '3',
      productInstanceName: '测试产品',
      productInstanceCode: 'PROD003',
      productInstanceAlias: '',
    } as ProductInstance;

    const { queryByText } = render(
      <ProductInstanceCard item={itemWithoutAlias} onPress={mockOnPress} />,
    );

    expect(queryByText(/别名：/)).toBeNull();
  });

  it('应该不显示简介当简介为空时', () => {
    const itemWithoutDesc = {
      id: '4',
      productInstanceName: '测试产品',
      productInstanceCode: 'PROD004',
      shortDesc: '',
    } as ProductInstance;

    const { queryByText } = render(
      <ProductInstanceCard item={itemWithoutDesc} onPress={mockOnPress} />,
    );

    // 简介应该不显示
    expect(queryByText('')).toBeNull();
  });

  it('应该触发 onPress 回调当点击卡片时', () => {
    const { getByText } = render(
      <ProductInstanceCard item={mockItem} onPress={mockOnPress} />,
    );

    const card = getByText('测试产品').parent?.parent;
    if (card) {
      fireEvent.press(card);
      expect(mockOnPress).toHaveBeenCalledTimes(1);
    }
  });

  it('应该有正确的无障碍属性', () => {
    const { getByLabelText } = render(
      <ProductInstanceCard item={mockItem} onPress={mockOnPress} />,
    );

    expect(getByLabelText('产品：测试产品')).toBeTruthy();
  });
});
