import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { normalizeRegion } from '../config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** 启动时一次性读取律师数据（MVP 使用静态 JSON，内存读取） */
const LAWYERS = JSON.parse(
  readFileSync(join(__dirname, '../data/lawyers.json'), 'utf-8')
).lawyers;

/**
 * 按地区精确查询「在线(available)」律师。
 * - 地区匹配前先做归一化（去除空白、别名映射），与服务端 config 保持一致。
 * - 返回结果不含 phone / name 等敏感字段（避免向下游泄露），仅保留 id / region / status。
 *
 * @param {string} region 用户所在地区
 * @returns {Array<{id:string,region:string,status:string,name:string,phone:string}>}
 */
export function queryByRegion(region) {
  const r = normalizeRegion(region);
  return LAWYERS.filter(
    (l) => normalizeRegion(l.region) === r && l.status === 'available'
  );
}

/**
 * 按律师 ID 查询静态律师资料。
 * 仅供服务端内部补充公开展示字段，不向前端暴露 phone。
 *
 * @param {string} lawyerId 律师 ID
 * @returns {{id:string,region:string,status:string,name:string}|null}
 */
export function findById(lawyerId) {
  const lawyer = LAWYERS.find((item) => item.id === lawyerId);
  if (!lawyer) return null;
  return {
    id: lawyer.id,
    region: lawyer.region,
    status: lawyer.status,
    name: lawyer.name,
  };
}
