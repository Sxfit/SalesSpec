export interface AiCrawlerSourceEntity {
  id: number;
  sourceName: string;
  sourceCode: string;
  sourceType: string;
  regionCode?: string;
  targetUrl?: string;
  apiBaseUrl?: string;
  crawlInterval?: number;
  batchSize?: number;
  requestDelay?: number;
  timeout?: number;
  retryCount?: number;
  status: string;
  aiEnabled?: boolean;
  lastCrawlTime?: string;
  lastCrawlResult?: string;
  lastCrawlMessage?: string;
  totalCrawledCount?: number;
  remark?: string;
  createTime?: string;
  updateTime?: string;
  createByName?: string;
  updateByName?: string;
}

