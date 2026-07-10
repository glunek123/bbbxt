/**
 * 服务端基础配置
 * - PORT: HTTP/WS 监听端口（默认 3001）
 * - CLIENT_ORIGIN: 前端来源，用于 CORS 与短信链接拼接
 * - REGION_CONFIG: 地区匹配配置（精确匹配、忽略前后空白，可在后续扩展别名归一化）
 */

export const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;

export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

/**
 * region 匹配配置：
 * - trim: 忽略前后空白后精确匹配
 * - exactMatch: 不做模糊/包含匹配，严格相等
 * REGION_ALIASES 可用于将同义地区归一化（如 "北京市" -> "北京"），MVP 暂不使用。
 */
export const REGION_CONFIG = {
  trim: true,
  exactMatch: true,
  REGION_ALIASES: {
    // '北京市': '北京',
  },
};

/** 将地区名做归一化（去除空白 + 别名映射），供精确匹配使用 */
export function normalizeRegion(region) {
  let r = (region || '').toString();
  if (REGION_CONFIG.trim) r = r.trim();
  const alias = REGION_CONFIG.REGION_ALIASES[r];
  return alias || r;
}
