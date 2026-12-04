<template>
	<div class="euclid-bounce">
		<div class="stage">
			<svg :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="xMidYMid meet">
				<defs>
					<marker
						id="eb-arrow"
						viewBox="0 0 10 10"
						refX="8"
						refY="5"
						markerWidth="7"
						markerHeight="7"
						orient="auto-start-reverse"
					>
						<path d="M0,0 L10,5 L0,10 z" fill="#e08a1e" />
					</marker>
				</defs>

				<!-- corridor |x| <= 1/2 -->
				<rect
					class="corridor"
					:x="px(-0.5)"
					:y="0"
					:width="px(0.5) - px(-0.5)"
					:height="H"
				/>
				<!-- fundamental domain F: |x| <= 1/2 and |z| >= 1 -->
				<path class="fundamental" :d="fPath" />
				<path class="unit-circle" :d="circlePath" />
				<line
					v-for="t in yTicks"
					:key="'t' + t.exp"
					class="grid"
					:x1="0"
					:x2="W"
					:y1="py(t.ly)"
					:y2="py(t.ly)"
				/>
				<text
					v-for="t in yTicks"
					:key="'tl' + t.exp"
					class="tick"
					x="6"
					:y="py(t.ly) - 4"
				>10<tspan class="tick-exp" dy="-4">{{ t.exp }}</tspan></text>
				<text class="axis-label" :x="px(0)" :y="H - 8" text-anchor="middle">x</text>
				<text class="zone-label" :x="px(0)" :y="py(view.hi) + 16" text-anchor="middle">基本域 F</text>
				<text class="zone-label" :x="px(0.5) + 14" :y="py(view.hi) + 16">走廊 |x| ≤ 1/2</text>

				<!-- height ceiling y0 / m^2 -->
				<line
					class="bound"
					:x1="0"
					:x2="W"
					:y1="py(boundLy)"
					:y2="py(boundLy)"
				/>
				<text class="bound-label" :x="W - 8" :y="py(boundLy) - 6" text-anchor="end">
					上界 y₀/m² = {{ fmt(mBound) }}{{ mInfo.exhaustive ? "（精确）" : "（有限搜索）" }}
				</text>

				<!-- first sweep: z0 -> corridor -->
				<line
					v-if="revealed > 0 && approachVisible"
					class="approach"
					:x1="px(x0)"
					:y1="py(ly(y0))"
					:x2="px(rounds[0].shifted.x)"
					:y2="py(ly(y0))"
				/>

				<!-- legs: each is one bounce plus the sweep that follows it -->
				<line
					v-for="(leg, i) in visibleLegs"
					:key="'leg' + i"
					class="leg"
					:x1="px(leg.from.x)"
					:y1="py(ly(leg.from.y))"
					:x2="px(leg.to.x)"
					:y2="py(ly(leg.to.y))"
					marker-end="url(#eb-arrow)"
				/>
				<circle
					v-for="(leg, i) in visibleLegs"
					:key="'node' + i"
					class="node"
					:cx="px(leg.from.x)"
					:cy="py(ly(leg.from.y))"
					r="2.6"
				/>

				<circle v-if="approachVisible" class="start" :cx="px(x0)" :cy="py(ly(y0))" r="3" />
				<text
					v-else
					class="start-label"
					:x="startEdge.x"
					:y="py(ly(y0)) - 6"
					:text-anchor="startEdge.anchor"
				>z₀ = {{ fmt(x0) }}（画外）</text>
				<circle
					v-if="revealed > 0"
					class="current"
					:cx="px(current.x)"
					:cy="py(ly(current.y))"
					r="4.5"
				/>
				<text
					v-if="revealed > 0"
					class="point-label"
					:x="px(current.x) + 9"
					:y="py(ly(current.y)) - 7"
				>y = {{ fmt(current.y) }}</text>
			</svg>
		</div>

		<aside class="panel">
			<div class="block">
				<div class="block-title">预设</div>
				<div class="presets">
					<button
						v-for="p in presets"
						:key="p.key"
						class="preset"
						:class="{active: p.key === presetKey}"
						@click="selectPreset(p)"
					>{{ p.label }}</button>
				</div>
			</div>

			<div class="block">
				<div class="block-title">y₀ = 10<sup>−{{ yExp }}</sup></div>
				<input
					v-model.number="yExp"
					class="slider"
					type="range"
					min="3"
					max="13"
					step="1"
				/>
			</div>

			<div class="block buttons">
				<button :disabled="revealed >= rounds.length" @click="step">单步</button>
				<button :disabled="revealed >= rounds.length" @click="runToEnd">跑到底</button>
				<button @click="reset">重置</button>
			</div>

			<dl class="readout">
				<dt>当前 z</dt>
				<dd>{{ fmt(current.x) }} + {{ fmt(current.y) }} i</dd>

				<dt>高度 y</dt>
				<dd>{{ fmt(current.y) }}</dd>

				<dt>|c z₀ + d|</dt>
				<dd>{{ fmt(denominator) }}</dd>

				<dt>弹跳 / 平移</dt>
				<dd>{{ sCount }} / {{ revealed }}</dd>

				<dt>商序列</dt>
				<dd class="quotients">{{ quotientText }}</dd>

				<dt>回代值</dt>
				<dd>{{ fmt(cfValue) }}</dd>
			</dl>

			<div class="block m-block">
				<div class="block-title">点阵最小距 m</div>
				<div class="m-line">
					m = {{ fmt(mInfo.m) }}
					<span class="cd">(c, d) = ({{ mInfo.c }}, {{ mInfo.d }})</span>
				</div>
				<div class="m-note">{{ mNote }}</div>
			</div>

			<div class="note">
				每段斜线是一次弹跳加上紧接着的水平扫描：S 先把点甩到 |x| 很大处（图上放不下），同一高度的平移再把它扫回走廊，所以两端都落在走廊里，中途的横向位移被折叠掉了。<b>斜线的斜率没有几何含义。</b>
			</div>
			<div class="note">
				y₀ 只放到 10⁻¹³。再小，算 |c z₀+d| 时两个大数相减会把有效数字抵消掉——355/113 在 y₀=10⁻¹⁵ 处的高度会偏低约 4%。那是双精度的极限，不是算法的极限。
			</div>
		</aside>
	</div>
</template>

<script>
	const W = 600;
	const H = 520;
	const X0 = -0.75;
	const X1 = 0.75;

	// m = min |c z0 + d| over the lattice, searched over 1 <= c <= M_CAP.
	// Pruning: |c z0 + d| >= |c| * y0, so once c * y0 > best no larger c can win.
	const M_CAP = 1000000;

	const log10 = (v) => Math.log(v) / Math.LN10;

	const mulBI = (M, B) => [
		M[0] * B[0] + M[1] * B[2], M[0] * B[1] + M[1] * B[3],
		M[2] * B[0] + M[3] * B[2], M[2] * B[1] + M[3] * B[3],
	];

	// One full run of the billiard from z0 into the fundamental domain.
	// A round is one quotient: a horizontal sweep, then a bounce if the point is inside the unit circle.
	function runBounce (x0, y0, maxIt = 400) {
		let x = x0;
		let y = y0;
		const rounds = [];
		for (let i = 0; i < maxIt; i++) {
			const q = Math.round(x);
			const before = {x, y};
			x -= q;
			const shifted = {x, y};
			let bounced = null;
			const r2 = x * x + y * y;
			if (r2 < 1) {
				x = -x / r2;
				y = y / r2;
				bounced = {x, y};
			}
			rounds.push({q, before, shifted, bounced});
			if (x * x + y * y >= 1 && Math.abs(x) <= 0.5) break;
		}
		let maxY = y0;
		for (const r of rounds) 
			maxY = Math.max(maxY, r.shifted.y, r.bounced ? r.bounced.y : 0);
		
		const last = rounds[rounds.length - 1];
		const final = last.bounced || last.shifted;
		return {rounds, touches: rounds.filter((r) => r.bounced).length, final, maxY};
	}

	// min |c z0 + d| over (c, d) != (0, 0), with the pruning above.
	function latticeMin (x0, y0) {
		let m = 1;
		let c0 = 0;
		let d0 = 1;
		let exhaustive = false;
		const hard = Math.min(M_CAP, Math.ceil(1 / y0));
		for (let c = 1; c <= hard; c++) {
			if (c * y0 > m) {
				exhaustive = true;
				break;
			}
			const centre = Math.round(-c * x0);
			for (let d = centre - 1; d <= centre + 1; d++) {
				const v = Math.hypot(c * x0 + d, c * y0);
				if (v < m) {
					m = v;
					c0 = c;
					d0 = d;
				}
			}
		}
		return {m, c: c0, d: d0, exhaustive, cMax: exhaustive ? Math.ceil(m / y0) : hard};
	}

	// q0 - 1/(q1 - 1/(q2 - ...)), the convention this iteration produces.
	function cfReconstruct (qs) {
		if (!qs.length) return NaN;
		let v = qs[qs.length - 1];
		for (let i = qs.length - 2; i >= 0; i--) v = qs[i] - 1 / v;
		return v;
	}

	export default {
		name: "EuclidBounce",

		data () {
			return {
				W,
				H,
				presets: [
					{key: "pi", label: "π", x: Math.PI},
					{key: "e", label: "e", x: Math.E},
					{key: "sqrt2", label: "√2−1", x: Math.SQRT2 - 1},
					{key: "355", label: "355/113", x: 355 / 113},
				],
				presetKey: "pi",
				x0: Math.PI,
				yExp: 12,
				revealed: 0,
				run: runBounce(Math.PI, 1e-12),
				mInfo: latticeMin(Math.PI, 1e-12),
			};
		},

		computed: {
			y0 () {
				return Math.pow(10, -this.yExp);
			},

			rounds () {
				return this.run.rounds;
			},

			view () {
				const lo = log10(this.y0) - 1;
				const hi = log10(Math.max(this.run.maxY, this.y0)) + 1.2;
				return {lo, hi: hi > lo + 2 ? hi : lo + 2};
			},

			yTicks () {
				const {lo, hi} = this.view;
				const out = [];
				const from = Math.ceil(lo);
				const to = Math.floor(hi);
				const stride = Math.max(1, Math.round((to - from) / 6));
				for (let e = from; e <= to; e += stride) out.push({exp: e, ly: e});
				return out;
			},

			mBound () {
				return this.y0 / (this.mInfo.m * this.mInfo.m);
			},

			boundLy () {
				return log10(Math.max(this.mBound, 1e-300));
			},

			mNote () {
				const info = this.mInfo;
				if (info.exhaustive) 
					return `c 扫到 ${info.cMax}：由 |c z₀+d| ≥ c·y₀ 剪枝，再大的 c 不可能更小，所以这是精确最小值。`;
				
				return `c 只扫到 ${info.cMax}（上限 ${M_CAP.toExponential(0)}；y₀ 太小，剪枝来不及触发）。这里报的是搜索里见到的最小值，比真正的 m 大，所以上界偏保守。`;
			},

			// one leg per bounce: from that bounce's corridor position to the next one
			legs () {
				const rs = this.rounds;
				return rs.map((r, i) => ({
					from: r.shifted,
					to: i + 1 < rs.length ? rs[i + 1].shifted : (r.bounced || r.shifted),
				}));
			},

			visibleLegs () {
				return this.legs
					.slice(0, this.revealed)
					.filter((l) => Math.abs(l.from.x - l.to.x) > 1e-12 || Math.abs(l.from.y - l.to.y) > 1e-12);
			},

			current () {
				if (this.revealed === 0) return {x: this.x0, y: this.y0};
				const r = this.rounds[this.revealed - 1];
				return r.bounced || r.shifted;
			},

			approachVisible () {
				return this.x0 >= X0 && this.x0 <= X1;
			},

			// where to hang the "z0 is off-canvas" label
			startEdge () {
				const right = this.x0 > X1;
				return {x: right ? W - 6 : 6, anchor: right ? "end" : "start"};
			},

			sCount () {
				return this.rounds.slice(0, this.revealed).filter((r) => r.bounced).length;
			},

			quotientText () {
				if (!this.revealed) return "—";
				return this.rounds.slice(0, this.revealed).map((r) => r.q).join(", ");
			},

			cfValue () {
				if (!this.revealed) return NaN;
				return cfReconstruct(this.rounds.slice(0, this.revealed).map((r) => r.q));
			},

			denominator () {
				if (this.revealed === 0) return 1;
				const c = this.matrixCD.c;
				const d = this.matrixCD.d;
				return Math.hypot(c * this.x0 + d, c * this.y0);
			},

			// (c, d) of the matrix reached after the revealed rounds
			matrixCD () {
				let A = [BigInt(1), BigInt(0), BigInt(0), BigInt(1)];
				for (let i = 0; i < this.revealed; i++) {
					const r = this.rounds[i];
					A = mulBI([BigInt(1), BigInt(-r.q), BigInt(0), BigInt(1)], A);
					if (r.bounced) A = mulBI([BigInt(0), BigInt(-1), BigInt(1), BigInt(0)], A);
				}
				return {c: Number(A[2]), d: Number(A[3])};
			},

			circlePath () {
				const pts = [];
				for (let i = 0; i <= 240; i++) {
					const x = -0.995 + (1.99 * i) / 240;
					const y = Math.sqrt(Math.max(1 - x * x, 1e-12));
					pts.push(`${this.px(x).toFixed(1)},${this.py(log10(y)).toFixed(1)}`);
				}
				return "M" + pts.join(" L");
			},

			fPath () {
				const pts = [];
				for (let i = 0; i <= 60; i++) {
					const x = -0.5 + i / 60;
					const y = Math.sqrt(1 - x * x);
					pts.push(`${this.px(x).toFixed(1)},${this.py(log10(y)).toFixed(1)}`);
				}
				pts.reverse();
				return `M${this.px(-0.5).toFixed(1)},0 L` + pts.join(" L") +
					` L${this.px(0.5).toFixed(1)},0 Z`;
			},
		},

		watch: {
			yExp () {
				this.reset();
			},
		},

		methods: {
			px (x) {
				return ((x - X0) / (X1 - X0)) * W;
			},

			py (ly) {
				const {lo, hi} = this.view;
				return H - ((ly - lo) / (hi - lo)) * H;
			},

			ly (y) {
				return log10(Math.max(y, 1e-300));
			},

			fmt (v) {
				if (!isFinite(v)) return "—";
				if (v === 0) return "0";
				const a = Math.abs(v);
				if (a >= 1e-3 && a < 1e5) return Number(v.toPrecision(5)).toString();
				return v.toExponential(3);
			},

			selectPreset (p) {
				this.presetKey = p.key;
				this.x0 = p.x;
				this.reset();
			},

			reset () {
				this.run = runBounce(this.x0, this.y0);
				this.mInfo = latticeMin(this.x0, this.y0);
				this.revealed = 0;
			},

			step () {
				if (this.revealed < this.rounds.length) this.revealed++;
			},

			runToEnd () {
				this.revealed = this.rounds.length;
			},
		},
	};
</script>

<style scoped>
	.euclid-bounce {
		display: flex;
		width: 100%;
		height: 100vh;
		overflow: hidden;
		background: #fbfcfd;
		color: #33363b;
		font-family: 'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
	}

	.stage {
		flex: 1 1 auto;
		min-width: 0;
		padding: 8px;
	}

	.stage svg {
		width: 100%;
		height: 100%;
		display: block;
	}

	.corridor {
		fill: #eef3f9;
	}

	.fundamental {
		fill: rgba(47, 109, 181, 0.09);
		stroke: none;
	}

	.unit-circle {
		fill: none;
		stroke: #2f6db5;
		stroke-width: 1.4;
		opacity: 0.55;
	}

	.grid {
		stroke: #dfe4ea;
		stroke-width: 1;
		stroke-dasharray: 2 4;
	}

	.tick {
		font-size: 10px;
		fill: #9aa0a6;
	}

	.tick-exp {
		font-size: 7.5px;
	}

	.axis-label {
		font-size: 12px;
		fill: #9aa0a6;
	}

	.zone-label {
		font-size: 10.5px;
		fill: #2f6db5;
		opacity: 0.8;
	}

	.approach {
		stroke: #9aa0a6;
		stroke-width: 1.2;
		stroke-dasharray: 5 4;
	}

	.leg {
		stroke: #e08a1e;
		stroke-width: 1.5;
		opacity: 0.85;
	}

	.node {
		fill: #e08a1e;
		opacity: 0.85;
	}

	.bound {
		stroke: #c8423b;
		stroke-width: 1.2;
		stroke-dasharray: 7 4;
	}

	.bound-label {
		font-size: 10.5px;
		fill: #c8423b;
		paint-order: stroke;
		stroke: #fbfcfd;
		stroke-width: 3px;
	}

	.current {
		fill: #c8423b;
		stroke: #fff;
		stroke-width: 1.5;
	}

	.start {
		fill: none;
		stroke: #9aa0a6;
		stroke-width: 1.3;
	}

	.start-label {
		font-size: 10.5px;
		fill: #9aa0a6;
	}

	.point-label {
		font-size: 10.5px;
		fill: #c8423b;
	}

	.panel {
		flex: 0 0 316px;
		box-sizing: border-box;
		padding: 10px 12px 10px 4px;
		overflow-y: auto;
		font-size: 12.5px;
		line-height: 1.5;
	}

	.block {
		margin-bottom: 10px;
	}

	.block-title {
		font-size: 11.5px;
		color: #6b7280;
		margin-bottom: 4px;
	}

	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
	}

	button {
		font: inherit;
		font-size: 12px;
		padding: 3px 9px;
		border: 1px solid #cfd6de;
		border-radius: 4px;
		background: #fff;
		color: #33363b;
		cursor: pointer;
	}

	button:hover:not(:disabled) {
		border-color: #2f6db5;
		color: #2f6db5;
	}

	button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	.preset.active {
		background: #2f6db5;
		border-color: #2f6db5;
		color: #fff;
	}

	.buttons {
		display: flex;
		gap: 6px;
	}

	.slider {
		width: 100%;
	}

	.readout {
		display: grid;
		grid-template-columns: 84px 1fr;
		gap: 2px 8px;
		margin: 0 0 10px;
	}

	.readout dt {
		color: #6b7280;
		font-size: 11.5px;
	}

	.readout dd {
		margin: 0;
		font-family: 'SFMono-Regular', 'Menlo', 'Consolas', monospace;
		font-size: 11.5px;
		word-break: break-all;
	}

	.quotients {
		color: #2f6db5;
	}

	.m-block {
		border-top: 1px solid #e5e8ec;
		padding-top: 8px;
	}

	.m-line {
		font-family: 'SFMono-Regular', 'Menlo', 'Consolas', monospace;
		font-size: 11.5px;
	}

	.cd {
		color: #6b7280;
	}

	.m-note {
		font-size: 11px;
		color: #6b7280;
		margin-top: 3px;
	}

	.note {
		font-size: 11px;
		color: #6b7280;
		border-top: 1px solid #e5e8ec;
		padding-top: 8px;
	}
</style>
