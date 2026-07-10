import { nanoid } from 'nanoid';

const AI_ASSISTANT_ID = 'ai-assistant';

const SENSITIVE_RULES = [
  {
    reason: 'contact',
    label: '联系方式',
    patterns: [
      /加\s*微信/u,
      /微\s*信/u,
      /wx[:：\s]/iu,
      /手机号/u,
      /手机号码/u,
      /电话号码/u,
      /\b1[3-9]\d{9}\b/u,
    ],
    reminder:
      'AI助手：检测到可能涉及联系方式交换。为保障双方服务记录和权益，建议在平台内继续沟通，避免私下联系。',
  },
  {
    reason: 'private_trade',
    label: '私下交易',
    patterns: [/私下/u, /转账/u, /打款/u, /红包/u, /绕过平台/u, /线下付款/u],
    reminder:
      'AI助手：检测到可能涉及私下交易或转账。咨询服务请优先通过平台流程完成，降低资金和服务风险。',
  },
  {
    reason: 'absolute_promise',
    label: '绝对化承诺',
    patterns: [/包赢/u, /稳赢/u, /保证胜诉/u, /一定赢/u, /百分百胜诉/u],
    reminder:
      'AI助手：法律问题存在不确定性，建议避免使用“保证胜诉”等绝对化表达，以事实和证据为基础沟通。',
  },
  {
    reason: 'illegal_or_abuse',
    label: '违法或攻击性表达',
    patterns: [/伪造证据/u, /做假证/u, /威胁对方/u, /报复/u, /打人/u, /弄死/u],
    reminder:
      'AI助手：当前内容可能涉及不当或违法引导。请围绕合法合规的解决方案继续交流。',
  },
];

function createAssistantPayload({ content, level = 'info', reason }) {
  return {
    id: nanoid(10),
    from: 'assistant',
    fromId: AI_ASSISTANT_ID,
    content,
    timestamp: Date.now(),
    assistant: true,
    level,
    reason,
  };
}

export function detectSensitiveContent(content) {
  const text = String(content || '').trim();
  if (!text) return null;

  for (const rule of SENSITIVE_RULES) {
    const matchedPattern = rule.patterns.find((pattern) => pattern.test(text));
    if (matchedPattern) {
      return {
        reason: rule.reason,
        label: rule.label,
        reminder: rule.reminder,
      };
    }
  }

  return null;
}

export function createLawyerJoinedMessage({ displayName, region, lawyerCount }) {
  const safeRegion = String(region || '').trim();
  const safeName = String(displayName || '').trim();

  if (safeName) {
    const regionText = safeRegion ? `（${safeRegion}）` : '';
    const countText =
      Number.isFinite(lawyerCount) && lawyerCount > 0
        ? `，当前已有 ${lawyerCount} 位律师在线。`
        : '。';
    return createAssistantPayload({
      content: `AI助手：${safeName}${regionText}已加入交流室${countText}`,
      level: 'info',
      reason: 'lawyer_joined',
    });
  }

  const anonymousText = safeRegion ? `一位${safeRegion}律师` : '一位律师';
  return createAssistantPayload({
    content: `AI助手：${anonymousText}已加入交流室。`,
    level: 'info',
    reason: 'lawyer_joined',
  });
}

export function createSensitiveReminderMessage(content) {
  const hit = detectSensitiveContent(content);
  if (!hit) return null;

  return createAssistantPayload({
    content: hit.reminder,
    level: 'warning',
    reason: hit.reason,
  });
}

