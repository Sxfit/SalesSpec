/**
 * 产品实例 API 单元测试
 */

import type {
    ProductInstanceData,
    ProductInstanceDetail,
    ProductInstancePageQuery,
} from '../../src/api/productInstance';
import { productInstanceApi } from '../../src/api/productInstance';

// Mock the client
jest.mock('../../src/api/client', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

import { get, post } from '../../src/api/client';

describe('productInstanceApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('searchProductInstancePage', () => {
    it('应该正确调用分页查询接口', async () => {
      const mockResponse = {
        list: [
          {
            id: '1',
            productInstanceName: '产品1',
            productInstanceCode: 'PROD1',
          },
          {
            id: '2',
            productInstanceName: '产品2',
            productInstanceCode: 'PROD2',
          },
        ],
        page: { pageNo: 1, pageSize: 10, total: 2, pageCount: 1 },
      };

      (post as jest.Mock).mockResolvedValue(mockResponse);

      const query: ProductInstancePageQuery = {
        pageNo: 1,
        pageSize: 10,
        productInstanceName: '测试',
      };

      const result = await productInstanceApi.searchProductInstancePage(query);

      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productInstance/searchProductInstancePage',
        expect.any(Object),
      );
      expect(result.list).toHaveLength(2);
      expect(result.page.total).toBe(2);
    });
  });

  describe('searchProductInstanceById', () => {
    it('应该正确调用根据ID查询接口', async () => {
      const mockResponse: ProductInstanceDetail = {
        id: '1',
        productInstanceName: '测试产品',
        productInstanceCode: 'TEST001',
        productInstanceAlias: '测试别名',
        classifyId: 'classify1',
        status: '启用',
        billingMethod: 'billing1',
        billingEntity: 'entity1',
        sellingUnit: 'unit1',
        shortDesc: '简介',
        productDesc: '详细描述',
      };

      (get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await productInstanceApi.searchProductInstanceById('1');

      expect(get).toHaveBeenCalledWith(
        '/sales-backend-shop/productInstance/searchProductInstanceById',
        { params: { id: '1' } },
      );
      expect(result.id).toBe('1');
      expect(result.productInstanceName).toBe('测试产品');
    });
  });

  describe('addProductInstance', () => {
    it('应该正确调用新增接口', async () => {
      const mockResponse = { id: 'new-id' };
      (post as jest.Mock).mockResolvedValue(mockResponse);

      const data: ProductInstanceData = {
        productName: '新产品',
        productCode: 'NEW001',
        classifyId: 'classify1',
        status: '启用',
      };

      const result = await productInstanceApi.addProductInstance(data);

      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productInstance/addProductInstance',
        data,
      );
      expect(result.id).toBe('new-id');
    });
  });

  describe('updateProductInstance', () => {
    it('应该正确调用更新接口', async () => {
      (post as jest.Mock).mockResolvedValue(undefined);

      const data: ProductInstanceData = {
        id: '1',
        productName: '更新产品',
        productCode: 'UPD001',
        classifyId: 'classify1',
        status: '启用',
      };

      await productInstanceApi.updateProductInstance(data);

      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productInstance/updateProductInstance',
        data,
      );
    });
  });

  describe('deleteProductInstanceById', () => {
    it('应该正确调用删除接口', async () => {
      (get as jest.Mock).mockResolvedValue(undefined);

      await productInstanceApi.deleteProductInstanceById('1');

      expect(get).toHaveBeenCalledWith(
        '/sales-backend-shop/productInstance/deleteProductInstanceById',
        { params: { id: '1' } },
      );
    });
  });

  describe('publishProductInstance', () => {
    it('应该正确调用发布接口', async () => {
      (post as jest.Mock).mockResolvedValue(undefined);

      const data = { id: '1' };

      await productInstanceApi.publishProductInstance(data);

      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productInstance/publishProductInstance',
        data,
      );
    });
  });
});
