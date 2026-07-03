import { readFileSync } from 'fs';
import { VideoConfigSchema } from './src/types.ts';

const json = JSON.parse(readFileSync('./deepseek_explainer.json', 'utf-8'));
const result = VideoConfigSchema.safeParse(json);
if (result.success) {
  let totalElements = 0, imgPrompts = 0, animCount = 0;
  console.log('✅ VALID —', result.data.scenes.length, 'scenes');
  for (const s of result.data.scenes) {
    totalElements += s.elements.length;
    const types = s.elements.map(e => e.type).join(', ');
    console.log(`   ${s.id}: "${s.title}" — ${s.elements.length} elements [${types}] — ${s.transition}`);
    for (const el of s.elements) {
      if (el.type === 'image' && el.src.startsWith('prompt://')) imgPrompts++;
      if (el.type === 'animated') animCount++;
    }
  }
  console.log(`   Total elements: ${totalElements}`);
  console.log(`   Animated elements: ${animCount}`);
  console.log(`   Image prompts: ${imgPrompts}`);
} else {
  console.log('❌ INVALID');
  for (const issue of result.error.issues) {
    console.log(`   ${issue.path.join('.')}: ${issue.message}`);
  }
}
