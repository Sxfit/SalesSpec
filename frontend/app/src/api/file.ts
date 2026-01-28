/**
 * 文件相关 API
 * 提供文件上传和查询功能
 */
import type { ListResponse } from '../types/api';
import client from './client';

/**
 * 文件夹列表查询参数
 */
export interface ListDocumentQuery {
  [key: string]: unknown;
}

/**
 * 文件列表查询参数
 */
export interface ListFileQuery {
  [key: string]: unknown;
}

/**
 * 保存文件数据
 */
export interface SaveFileData {
  [key: string]: unknown;
}

/**
 * 文件夹信息
 */
export interface Document {
  documentId: string;
  documentName: string;
  parentId?: string;
  [key: string]: unknown;
}

/**
 * 文件信息
 */
export interface FileInfo {
  fileId: string;
  fileName: string;
  fileSize?: number;
  fileUrl?: string;
  fileType?: string;
  [key: string]: unknown;
}

/**
 * 文件相关 API
 */
export const fileApi = {
  /**
   * 获取文件夹列表
   * @param query - 查询参数
   * @returns 文件夹列表
   */
  listDocument: (query: ListDocumentQuery): Promise<ListResponse<Document>> =>
    client.post('/sales-bridge/web/file/listDocument', query),

  /**
   * 查询文件附件
   * @param query - 查询参数
   * @returns 文件列表
   */
  listFile: (query: ListFileQuery): Promise<ListResponse<FileInfo>> =>
    client.post('/sales-bridge/web/file/listFile', query),

  /**
   * 保存文件
   * @param data - 文件数据
   * @returns 文件ID
   */
  save: (data: SaveFileData): Promise<{ fileId: string }> =>
    client.post('/sales-bridge/web/file/save', data),
};

