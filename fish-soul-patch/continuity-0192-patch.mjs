/**
 * 0.19.2+：把「没回音追问 / 连续对话（自动接话）」移植回来。
 * 上游 0.19.2 把这几条路径删了；这里把旧方法放进 behavior mixin，并接回 sendReply/dispatch。
 */
import fs from 'node:fs'
import path from 'node:path'

export function applyContinuityPort({ lib, patchDir, out }) {
	let ok = true
	const rd = (f) => fs.readFileSync(path.join(lib, f), 'utf8')
	const wr = (f, t) => fs.writeFileSync(path.join(lib, f), t, 'utf8')

	// 1) 构造函数字段
	let g = rd('gateway.js')
	if (!g.includes('this.followUps = new Map();')) {
		const a = '\t\tthis.follow = new Map();'
		if (!g.includes(a)) { out('[!!] gateway.js（连续对话）: 找不到构造函数锚点'); ok = false }
		else g = g.replace(a, a + [
			'',
			'\t\t/** channelId → {epoch, timer}（私聊发完回复后等对方回话） */',
			'\t\tthis.followUps = new Map();',
			'\t\t/** channelId → {epoch, timer}（二次追问） */',
			'\t\tthis.secondFollowUps = new Map();',
			'\t\t/** channelId → {stage}（刚发出去的 proactive 是第几次追问） */',
			'\t\tthis.followupSends = new Map();',
			'\t\t/** channelId → {epoch, timer}（说完就停时自动接一句） */',
			'\t\tthis.autoContinues = new Map();',
			'\t\t/** channelId → 上次自动接话时间 */',
			'\t\tthis.lastAutoContinue = new Map();'
		].join('\n'))
	}

	// 2) sendReply 挂钩
	if (!g.includes('this.armFollowUp(row)')) {
		const a = '\t\tif (isGroup) {'
		if (!g.includes(a)) { out('[!!] gateway.js（连续对话）: 找不到 sendReply 锚点'); ok = false }
		else g = g.replace(a, [
			'\t\t// 刚发出去的这条如果是「没回音追问」：追问（不是收尾）→ 挂二次；二次本身不再挂。',
			"\t\tif (st?.proactive === true && row.channel_id.startsWith('private:')) {",
			'\t\t\tconst meta = this.followupSends?.get(row.channel_id);',
			'\t\t\tif (meta !== undefined) {',
			'\t\t\t\tthis.followupSends.delete(row.channel_id);',
			'\t\t\t\tif (closing !== true && meta.stage === 1) this.armSecondFollowUp(row);',
			'\t\t\t}',
			'\t\t}',
			'\t\t// 私聊：这一轮回完了、对方还没再开口 → 挂一个「没回音」计时器；主动开口那一轮不再挂。',
			"\t\tif (allOk && queuedCount === 0 && closing !== true && st?.proactive !== true && row.channel_id.startsWith('private:')) {",
			'\t\t\tthis.armFollowUp(row);',
			'\t\t}',
			'\t\t// 平铺回复：几秒后自己顺着话题接一句',
			"\t\tif (allOk && queuedCount === 0 && st?.proactive !== true && row.channel_id.startsWith('private:') && paragraphs.length > 0) {",
			"\t\t\tthis.maybeAutoContinue(row, paragraphs.join('\\n'), st);",
			'\t\t}',
			a
		].join('\n'))
	}
	wr('gateway.js', g); out('[done] gateway.js（连续对话）: 已处理')

	// 3) 方法进 behavior mixin
	let b = rd('gateway-behavior.js')
	if (!b.includes('armFollowUp(row)')) {
		const end = b.lastIndexOf('\n};')
		const methodsFile = path.join(patchDir, 'followup-methods-0192.txt')
		if (end < 0 || !fs.existsSync(methodsFile)) { out('[!!] gateway-behavior.js（连续对话）: 找不到插入点/方法文件'); ok = false }
		else {
			const methods = fs.readFileSync(methodsFile, 'utf8').trimEnd()
			b = b.slice(0, end) + ',\n\n' + methods + b.slice(end)
			wr('gateway-behavior.js', b)
			out('[done] gateway-behavior.js（连续对话）: 已打补丁')
		}
	} else out('[ok] gateway-behavior.js（连续对话）: 已经是补丁后的内容')

	// 4) 用户发言时撤销定时器
	let d = rd('gateway-dispatch.js')
	if (!d.includes('this.cancelFollowUp?.(channelId)')) {
		const a = '\tasync dispatch(channelId, items, opts = {}) {\n\t\tif (this.stopped || items.length === 0) return;'
		if (!d.includes(a)) { out('[!!] gateway-dispatch.js（连续对话）: 找不到 dispatch 锚点'); ok = false }
		else { d = d.replace(a, a + '\n\t\tthis.cancelFollowUp?.(channelId);'); wr('gateway-dispatch.js', d); out('[done] gateway-dispatch.js（连续对话）: 已打补丁') }
	} else out('[ok] gateway-dispatch.js（连续对话）: 已经是补丁后的内容')

	return { ok }
}
