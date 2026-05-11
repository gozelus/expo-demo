import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const adjectives = ['极速', '流畅', '酷炫', '震撼', '丝滑', '炸裂', '稳定', '极致', '原生', '60帧'];
const nouns = ['滚动', '动画', '过场', '渲染', '响应', '加载', '交互', '触感', '帧率', '体验'];
const colors = ['#fde68a', '#fca5a5', '#a7f3d0', '#bfdbfe', '#c4b5fd', '#fbcfe8', '#fed7aa'];

const count = 10000;
const data = Array.from({ length: count }, (_, i) => ({
  id: `item-${i}`,
  title: `${adjectives[i % adjectives.length]}的${nouns[(i * 3) % nouns.length]} #${i + 1}`,
  subtitle: `第 ${i + 1} 条 · 演示 FlashList 万级数据流畅滚动`,
  color: colors[i % colors.length],
}));

writeFileSync(
  join(__dirname, '..', 'assets', 'mock-feed.json'),
  JSON.stringify(data),
);

console.log(`✓ wrote ${count} items to assets/mock-feed.json`);
