// 敏感词过滤
const BLOCKED = [
  // 黄
  '色情', '黄色', ' porn', 'porn ', 'porno', '成人影片', '成人片', '艳照', '裸照', '裸聊',
  '约炮', '一夜情', '嫖娼', '卖淫', ' 鸡婆', '找小姐', '上门服务', '全套服务',
  'sex', 'xxx', 'av女优', '成人网站', '黄片', '黄站',
  // 赌
  '赌博', '赌场', '赌钱', '赌局', '下注', '押注', '庄家', '赌注', '六合彩',
  '赌球', '赌马', '德州扑克现金', '现金局', '打钱的', 'bet', 'casino',
  '买马', '买码', '时时彩', '外围', '盘口', '赔率',
  // 毒
  '毒品', '吸毒', '大麻', '海洛因', '冰毒', '摇头丸', 'k粉', '白粉',
  '麻古', '溜冰', '飞叶子', 'drug', 'cocaine', 'heroin',
  // 其他违法
  '枪支', '炸药', '高利贷', '洗钱',
];

export function hasSensitiveWords(text: string): string | null {
  if (!text) return null;
  const lower = text.toLowerCase();
  for (const word of BLOCKED) {
    if (lower.includes(word.toLowerCase())) {
      return word;
    }
  }
  return null;
}

export function filterSensitiveWords(text: string): string {
  if (!text) return text;
  let result = text;
  for (const word of BLOCKED) {
    const regex = new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(regex, '*'.repeat(word.length));
  }
  return result;
}
