/**
 * 产品分类 API 单元测试
 */

import type {
    EnumItem,
    ProductClassify,
    ProductClassifyData,
    ProductClassifyPageQuery,
} from '../../src/api/productClassify';
import { productClassifyApi } from '../../src/api/productClassify';

// Mock the client
jest.mock('../../src/api/client', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

import { get, post } from '../../src/api/client';

describe('productClassifyApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('searchProductClassifyPage', () => {
    it('应该正确调用分页查询接口', async () => {
      const mockResponse = {
        page: { pageNo: 1, pageSize: 10, total: 2, pageCount: 1 },
        list: [
          { id: '1', classifyName: '分类1', classifyCode: 'CODE1' },
          { id: '2', classifyName: '分类2', classifyCode: 'CODE2' },
        ],
      };

      (post as jest.Mock).mockResolvedValue(mockResponse);

      const query: ProductClassifyPageQuery = {
        pageNo: 1,
        limit: 10,
        classifyName: '测试',
      };

      const result = await productClassifyApi.searchProductClassifyPage(query);

      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productClassify/searchProductClassifyPage',
        query,
      );
      expect(result.list).toHaveLength(2);
      expect(result.page.total).toBe(2);
    });
  });

  describe('searchProductClassifyById', () => {
    it('应该正确调用根据ID查询接口', async () => {
      const mockResponse: ProductClassify = {
        id: '1',
        classifyName: '测试分类',
        classifyCode: 'TEST001',
        status: '启用',
      };

      (get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await productClassifyApi.searchProductClassifyById('1');

      expect(get).toHaveBeenCalledWith(
        '/sales-backend-shop/productClassify/searchProductClassifyById',
        { params: { id: '1' } },
      );
      expect(result.id).toBe('1');
      expect(result.classifyName).toBe('测试分类');
    });
  });

  describe('addProductClassify', () => {
    it('应该正确调用新增接口', async () => {
      const mockResponse = { id: 'new-id' };
      (post as jest.Mock).mockResolvedValue(mockResponse);

      const data: ProductClassifyData = {
        classifyName: '新分类',
        classifyCode: 'NEW001',
        deliveryType: 'delivery1',
        billingMethod: 'billing1',
        billingEntity: 'entity1',
        sellingUnit: 'unit1',
        status: '启用',
      };

      const result = await productClassifyApi.addProductClassify(data);

      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productClassify/addProductClassify',
        data,
      );
      expect(result.id).toBe('new-id');
    });
  });

  describe('updateProductClassifyById', () => {
    it('应该正确调用更新接口', async () => {
      (post as jest.Mock).mockResolvedValue(undefined);

      const data: ProductClassifyData = {
        id: '1',
        classifyName: '更新分类',
        classifyCode: 'UPD001',
        deliveryType: 'delivery1',
        billingMethod: 'billing1',
        billingEntity: 'entity1',
        sellingUnit: 'unit1',
        status: '启用',
      };

      await productClassifyApi.updateProductClassifyById(data);

      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productClassify/updateProductClassifyById',
        data,
      );
    });
  });

  describe('deleteProductClassifyById', () => {
    it('应该正确调用删除接口', async () => {
      (get as jest.Mock).mockResolvedValue(undefined);

      await productClassifyApi.deleteProductClassifyById('1');

      expect(get).toHaveBeenCalledWith(
        '/sales-backend-shop/productClassify/deleteProductClassifyById',
        { params: { id: '1' } },
      );
    });
  });

  describe('枚举查询接口', () => {
    it('应该正确调用交付方式枚举接口', async () => {
      const mockResponse: EnumItem[] = [
        { code: 'delivery1', value: '交付方式1' },
        { code: 'delivery2', value: '交付方式2' },
      ];

      (get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await productClassifyApi.searchDeliveryEnum();

      expect(get).toHaveBeenCalledWith(
        '/sales-backend-shop/productClassify/searchDeliveryEnum',
      );
      expect(result).toHaveLength(2);
      expect(result[0].code).toBe('delivery1');
    });

    it('应该正确调用计费方式枚举接口', async () => {
      const mockResponse: EnumItem[] = [
        { code: 'billing1', value: '计费方式1' },
      ];

      (get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await productClassifyApi.searchBillingMethodEnum();

      expect(get).toHaveBeenCalledWith(
        '/sales-backend-shop/productClassify/searchBillingMethodEnum',
      );
      expect(result).toHaveLength(1);
    });

    it('应该正确调用计费主体枚举接口', async () => {
      const mockResponse: EnumItem[] = [
        { code: 'entity1', value: '计费主体1' },
      ];

      (get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await productClassifyApi.searchBillingEntityEnum();

      expect(get).toHaveBeenCalledWith(
        '/sales-backend-shop/productClassify/searchBillingEntityEnum',
      );
      expect(result).toHaveLength(1);
    });

    it('应该正确调用售卖单位枚举接口', async () => {
      const mockResponse: EnumItem[] = [
        { code: 'unit1', value: '售卖单位1' },
      ];

      (get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await productClassifyApi.searchSellingUnitEnum();

      expect(get).toHaveBeenCalledWith(
        '/sales-backend-shop/productClassify/searchSellingUnitEnum',
      );
      expect(result).toHaveLength(1);
    });
  });
});
