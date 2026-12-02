/** 0.19.2+：收尾标记变体（〔收尾〕/（收尾）/空格等）也要剥掉并识别为 closing。 */
import fs from 'node:fs'
import path from 'node:path'

export function applyClosingVariants({ lib, out }) {
	const file = path.join(lib, 'gateway-util.js')
	let t = fs.readFileSync(file, 'utf8')
	if (t.includes('CLOSING_RE')) { out('[ok] gateway-util.js（收尾变体）: 已经是补丁后的内容'); return { ok: true } }
	const re = /export function parseClosing\(text\) \{[\s\S]*?\n\}/
	if (!re.test(t)) { out('[!!] gateway-util.js（收尾变体）: 找不到 parseClosing'); return { ok: false } }
	const neu = `export function parseClosing(text) {
	const raw = String(text ?? '');
	const closing = CLOSING_RE.test(raw);
	CLOSING_RE.lastIndex = 0;
	if (!closing) return { text: raw, closing: false };
	return { text: raw.replace(CLOSING_RE, '').replace(/\\n{3,}/g, '\\n\\n').trim(), closing: true };
}`
	t = t.replace(re, "const CLOSING_RE = /[【〔\\[［（(｛{]\\s*收\\s*尾\\s*[】〕\\]］）)｝}]/gu;\n\n" + neu)
	fs.writeFileSync(file, t, 'utf8')
	out('[done] gateway-util.js（收尾变体）: 已打补丁')
	return { ok: true }
}
