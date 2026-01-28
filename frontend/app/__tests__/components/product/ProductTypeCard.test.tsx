/**
 * ProductTypeCard 组件单元测试
 */

import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import type { ProductType } from '../../../src/api/productType';
import ProductTypeCard from '../../../src/screens/crm/product/type/components/ProductTypeCard';

describe('ProductTypeCard', () => {
  const mockItem: ProductType = {
    id: '1',
    productTypeName: '测试类型',
    productTypeCode: 'TYPE001',
    productTypeDesc: '这是一个测试类型描述',
    createTime: '2024-01-01 10:00:00',
  } as ProductType;

  const mockOnPress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('应该正确渲染产品类型卡片', () => {
    const { getByText } = render(
      <ProductTypeCard item={mockItem} onPress={mockOnPress} />,
    );

    expect(getByText('测试类型')).toBeTruthy();
    expect(getByText('编码：TYPE001')).toBeTruthy();
    expect(getByText('这是一个测试类型描述')).toBeTruthy();
    expect(getByText(/创建时间：/)).toBeTruthy();
  });

  it('应该显示默认文本当名称为空时', () => {
    const itemWithoutName = {
      id: '2',
      productTypeName: '',
      productTypeCode: 'TYPE002',
    } as ProductType;

    const { getByText } = render(
      <ProductTypeCard item={itemWithoutName} onPress={mockOnPress} />,
    );

    expect(getByText('未命名类型')).toBeTruthy();
  });

  it('应该不显示描述当描述为空时', () => {
    const itemWithoutDesc = {
      id: '3',
      productTypeName: '测试类型',
      productTypeCode: 'TYPE003',
      productTypeDesc: '',
    } as ProductType;

    const { queryByText } = render(
      <ProductTypeCard item={itemWithoutDesc} onPress={mockOnPress} />,
    );

    // 描述应该不显示
    expect(queryByText('')).toBeNull();
  });

  it('应该触发 onPress 回调当点击卡片时', () => {
    const { getByText } = render(
      <ProductTypeCard item={mockItem} onPress={mockOnPress} />,
    );

    const card = getByText('测试类型').parent?.parent;
    if (card) {
      fireEvent.press(card);
      expect(mockOnPress).toHaveBeenCalledTimes(1);
    }
  });

  it('应该有正确的无障碍属性', () => {
    const { getByLabelText } = render(
      <ProductTypeCard item={mockItem} onPress={mockOnPress} />,
    );

    expect(getByLabelText('产品类型：测试类型')).toBeTruthy();
  });
});
