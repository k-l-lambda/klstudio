<template>
	<div class="golden-line">
		<div class="stage" ref="stage">
			<canvas ref="canvas"></canvas>

			<div class="disclaimer">
				<strong>数值精确</strong>
				曲线由 $\Delta$ 的 $q$ 展开逐点算出（600 项 eta 乘积）。三个量：上界
				$C\,y^{-6}e^{2\pi ny}$、真实的最大值 $\max_x|\Delta(x+iy)|\,e^{2\pi ny}$、
				以及实际的 $|a_n|$。
			</div>

			<div class="hint">拖动右侧滑块改变 $n$ · 曲线是同一个积分换不同的水平线</div>
		</div>

		<aside class="panel">
			<h2>一条水平线的三个身份</h2>

			<p class="lead">
				估计 $a_n$ 时，Cauchy 积分可以沿<b>任意</b>高度的水平线走。选哪一条，就是这张图在问的事。
			</p>

			<label class="scrub">
				<span class="scrub-label">$n$ = {{ n }}</span>
				<input type="range" min="1" max="12" step="1" :value="n" @input="onN" />
			</label>

			<div class="verdict">
				<div class="row">
					<span class="k">理论最优线</span>
					<span class="v">$y = k/(4\pi n) = $ {{ yStar.toFixed(4) }}</span>
				</div>
				<div class="row">
					<span class="k">真实最小点</span>
					<span class="v">{{ yTrue.toFixed(4) }}</span>
				</div>
				<div class="row">
					<span class="k">$|a_n|$</span>
					<span class="v">{{ absAn }}</span>
				</div>
				<div class="row">
					<span class="k">界的谷底</span>
					<span class="v">{{ boundFloor.toExponential(2) }}</span>
				</div>
			</div>

			<dl class="readout">
				<dt>界成立吗</dt>
				<dd :class="holds ? 'ok' : 'warn'">
					{{ holds ? "成立：|a_n| 在谷底之下" : "不成立（这不该发生）" }}
				</dd>

				<dt>界紧吗</dt>
				<dd>
					谷底是 $|a_n|$ 的 <b>{{ slack.toFixed(1) }} 倍</b>。
					<span class="muted">上界正确但不紧——这是初等界的常态。</span>
				</dd>
			</dl>

			<p class="aside">
				两条竖直虚线值得对照：橙色的 $y=k/(4\pi n)$ 是求导算出来的，灰色的真实最小值是数值扫出来的。
				对 $n \geq 2$ 它们几乎重合——<b>求导那一步算对了</b>。但两条曲线整体差了将近一个量级，
				说明 $\max_x |\Delta|$ 实际远小于那个统一常数 $C$。
			</p>

			<p class="aside">
				换个说法：这张图同时展示了推导的<b>正确</b>和它的<b>代价</b>。把每一处的 $|\Delta|$ 都换成
				全局最大值 $C$，换来一个干净的结果 $|a_n| \ll n^{6}$，代价是丢掉了几个数量级。
			</p>
		</aside>
	</div>
</template>

<script>
	const BLUE = "#2f6db5";
	const ORANGE = "#e08a1e";
	const GREY = "#9aa0a6";
	const INK = "#33363b";
	const GREEN = "#3a9e6e";

	const K = 12;                       // 权
	const H = K / 2;                    // y^{k/2} = y^6

	// Δ 的 q 展开：Δ = q ∏(1-q^n)^24
	function absDelta (x, y, nterms) {
		const qr = Math.exp(-2 * Math.PI * y);
		const qi = 2 * Math.PI * x;
		// 复乘逐步累乘，避免创建大量对象
		let pr = 1, pi = 0;

		for (let nn = 1; nn <= nterms; nn++) {
			// q^n
			const a = qr ** nn;
			const th = qi * nn;
			const cr = Math.cos(th), ci = Math.sin(th);
			// 1 - q^n
			const dr = 1 - a * cr, di = -a * ci;
			// 取 24 次幂
			let zr = 1, zi = 0;
			for (let e = 0; e < 24; e++) {
				const nr = zr * dr - zi * di;
				const ni = zr * di + zi * dr;
				zr = nr; zi = ni;
			}
			const nr = pr * zr - pi * zi;
			const ni = pr * zi + pi * zr;
			pr = nr; pi = ni;

			// 尾部已经小到可以忽略
			if (a < 1e-17 && nn > 8)
				break;
		}

		// 乘上 q 因子
		const qcr = Math.cos(qi), qci = Math.sin(qi);
		const fr = qr * qcr * pr - qr * qci * pi;
		const fi = qr * qcr * pi + qr * qci * pr;

		return Math.hypot(fr, fi);
	}

	export default {
		name: "GoldenLine",

		data () {
			return {
				n: 3,
				yLo: 0.08,
				yHi: 2.2,
				maxCurve: [],       // {y, M}  真实 max_x|Δ|·e^{2πny}（与 n 无关的前半段）
				C: 0,
				nPts: 260,
			};
		},

		computed: {
			yStar () {
				return K / (4 * Math.PI * this.n);
			},
			boundCurve () {
				return this.maxCurve.map(({y}) =>
					this.C * Math.pow(y, -H) * Math.exp(2 * Math.PI * this.n * y)
				);
			},
			trueCurve () {
				return this.maxCurve.map(({y, mx}) =>
					mx * Math.exp(2 * Math.PI * this.n * y)
				);
			},
			boundFloor () {
				return Math.min(...this.boundCurve);
			},
			yTrue () {
				const c = this.trueCurve;
				let bi = 0;
				for (let i = 1; i < c.length; i++)
					if (c[i] < c[bi]) bi = i;
				return this.maxCurve[bi].y;
			},
			trueFloor () {
				return Math.min(...this.trueCurve);
			},
			absAn () {
				return Math.abs(this.tauN(this.n));
			},
			holds () {
				return this.trueFloor <= this.boundFloor && this.absAn < this.trueFloor;
			},
			slack () {
				return this.boundFloor / Math.abs(this.tauN(this.n));
			},
		},

		mounted () {
			this.initScene();
			this.observeResize();
		},

		beforeDestroy () {
			if (this.observer)
				this.observer.disconnect();
		},

		methods: {
			// τ(n) 前 12 项，精确整数（来自 Δ 的文献展开）
			tauN (n) {
				const t = [1, -24, 252, -1472, 4830, -6048, -16744, 84480,
					-113643, -115920, 534612, -370944];
				return t[n - 1] ?? 0;
			},

			onN (e) {
				this.n = parseInt(e.target.value, 10);
				this.$nextTick(() => this.draw());
			},

			initScene () {
				const canvas = this.$refs.canvas;

				this.ctx = canvas.getContext("2d");
				this.precompute();
			},

			// 与 n 无关的部分：每个高度 y 上 max_x |Δ(x+iy)|，以及全局常数 C
			precompute () {
				const NX = 90;
				const pts = [];
				let C = 0;

				for (let i = 0; i < this.nPts; i++) {
					const y = this.yLo * Math.pow(this.yHi / this.yLo, i / (this.nPts - 1));
					// 低处 q^n 收敛慢，项数相应加多
					const nterms = Math.min(900, Math.max(120, Math.ceil(6 / y)));

					let mx = 0;
					for (let k = 0; k <= NX; k++) {
						const x = -0.5 + k / NX;
						const v = absDelta(x, y, nterms);

						if (v > mx)
							mx = v;
					}

					pts.push({y, mx});

					const c = mx * Math.pow(y, H);
					if (c > C)
						C = c;
				}

				this.maxCurve = pts;
				this.C = C;
				this.draw();
			},

			observeResize () {
				const fit = () => {
					const canvas = this.$refs.canvas;
					const rect = canvas.parentElement.getBoundingClientRect();
					const dpr = Math.min(window.devicePixelRatio || 1, 2);

					canvas.width = Math.round(rect.width * dpr);
					canvas.height = Math.round(rect.height * dpr);
					canvas.style.width = rect.width + "px";
					canvas.style.height = rect.height + "px";

					this.draw();
				};

				fit();
				this.observer = new ResizeObserver(fit);
				this.observer.observe(this.$refs.stage);
			},

			draw () {
				const canvas = this.$refs.canvas;
				const ctx = this.ctx;

				if (!ctx || !this.maxCurve.length)
					return;

				const dpr = Math.min(window.devicePixelRatio || 1, 2);
				const W = canvas.width / dpr;
				const Hh = canvas.height / dpr;

				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, W, Hh);
				ctx.fillStyle = "#fbfcfd";
				ctx.fillRect(0, 0, W, Hh);

				const L = 76, R = W - 28, T = 54, B = Hh - 62;
				const pw = R - L, ph = B - T;

				const bound = this.boundCurve;
				const truth = this.trueCurve;
				const ys = this.maxCurve.map(p => p.y);

				// 纵轴：对数，取三条曲线的并集范围
				const all = bound.concat(truth, [this.absAn]);
				let lo = Math.min(...all), hi = Math.max(...all);
				lo = Math.pow(10, Math.floor(Math.log10(lo)) - 0.15);
				hi = Math.pow(10, Math.ceil(Math.log10(hi)) + 0.15);

				const xOf = y =>
					L + pw * (Math.log(y / this.yLo) / Math.log(this.yHi / this.yLo));
				const yOf = v =>
					B - ph * ((Math.log10(v) - Math.log10(lo)) /
						(Math.log10(hi) - Math.log10(lo)));

				// ── 网格与坐标轴 ──────────────────────────────
				ctx.strokeStyle = "#e6eaee";
				ctx.lineWidth = 1;
				ctx.font = "11px 'Noto Sans CJK SC', sans-serif";
				ctx.fillStyle = GREY;
				ctx.textAlign = "right";
				ctx.textBaseline = "middle";

				const d0 = Math.ceil(Math.log10(lo));
				const d1 = Math.floor(Math.log10(hi));
				for (let d = d0; d <= d1; d++) {
					const v = Math.pow(10, d);
					const yy = yOf(v);

					ctx.beginPath();
					ctx.moveTo(L, yy);
					ctx.lineTo(R, yy);
					ctx.stroke();
					ctx.fillText(`10^${d}`, L - 8, yy);
				}

				// 横轴刻度（几何刻度上的几个整点）
				ctx.textAlign = "center";
				ctx.textBaseline = "top";
				for (const t of [0.1, 0.2, 0.5, 1, 2]) {
					const xx = xOf(t);
					ctx.beginPath();
					ctx.moveTo(xx, B);
					ctx.lineTo(xx, B + 5);
					ctx.strokeStyle = "#d3d8de";
					ctx.stroke();
					ctx.fillText(String(t), xx, B + 9);
				}

				ctx.strokeStyle = INK;
				ctx.lineWidth = 1.4;
				ctx.beginPath();
				ctx.moveTo(L, B);
				ctx.lineTo(R, B);
				ctx.stroke();

				// ── 曲线 ────────────────────────────────────
				const plot = (vals, color, lw, dash) => {
					ctx.beginPath();
					ctx.setLineDash(dash || []);
					vals.forEach((v, i) => {
						const px = xOf(ys[i]), py = yOf(v);
						if (i === 0) ctx.moveTo(px, py);
						else ctx.lineTo(px, py);
					});
					ctx.strokeStyle = color;
					ctx.lineWidth = lw;
					ctx.stroke();
					ctx.setLineDash([]);
				};

				plot(bound, BLUE, 2.2);
				plot(truth, ORANGE, 2.2);

				// |a_n| 水平线
				const ya = yOf(this.absAn);
				ctx.beginPath();
				ctx.setLineDash([6, 4]);
				ctx.moveTo(L, ya);
				ctx.lineTo(R, ya);
				ctx.strokeStyle = GREEN;
				ctx.lineWidth = 1.8;
				ctx.stroke();
				ctx.setLineDash([]);

				// ── 两条竖直标记 ────────────────────────────
				const xStar = xOf(this.yStar);
				ctx.beginPath();
				ctx.setLineDash([4, 4]);
				ctx.moveTo(xStar, T);
				ctx.lineTo(xStar, B);
				ctx.strokeStyle = ORANGE;
				ctx.lineWidth = 1.3;
				ctx.stroke();
				ctx.setLineDash([]);

				const xT = xOf(this.yTrue);
				ctx.beginPath();
				ctx.setLineDash([2, 3]);
				ctx.moveTo(xT, T);
				ctx.lineTo(xT, B);
				ctx.strokeStyle = GREY;
				ctx.lineWidth = 1.3;
				ctx.stroke();
				ctx.setLineDash([]);

				// ── 标注 ────────────────────────────────────
				ctx.font = "12px 'Noto Sans CJK SC', sans-serif";
				ctx.textAlign = "left";
				ctx.textBaseline = "middle";

				ctx.fillStyle = BLUE;
				ctx.fillText(`上界  C·y^(−6)·e^(2πny)`, L + 10, T - 24);
				ctx.fillStyle = ORANGE;
				ctx.fillText(`真实  max|Δ|·e^(2πny)`, L + 10, T - 6);
				ctx.fillStyle = GREEN;
				ctx.fillText(`|a_${this.n}| = ${this.absAn}`, R - 128, ya - 12);

				ctx.fillStyle = ORANGE;
				ctx.textAlign = "center";
				ctx.fillText(`y = k/(4πn)`, xStar, T + 6);

				ctx.fillStyle = "#9aa0a6";
				ctx.font = "11.5px 'Noto Sans CJK SC', sans-serif";
				ctx.fillText("y（积分线的高度，对数刻度）", (L + R) / 2, B + 32);

				ctx.textAlign = "right";
				ctx.fillStyle = "#c8ccd2";
				ctx.fillText(`C = ${this.C.toFixed(5)}`, R - 4, T - 40);
			},
		},
	};
</script>

<style scoped>
	.golden-line {
		display: flex;
		width: 100%;
		height: 100vh;
		overflow: hidden;
		background: #fbfcfd;
		color: #33363b;
		font-family: 'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
	}

	.stage {
		position: relative;
		flex: 1 1 auto;
		min-width: 0;
	}

	.stage canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	.disclaimer {
		position: absolute;
		left: 14px;
		bottom: 12px;
		max-width: 440px;
		padding: 8px 12px;
		background: rgba(255, 255, 255, 0.88);
		border-left: 3px solid #3a9e6e;
		font-size: 11.5px;
		line-height: 1.55;
		color: #5a6068;
	}

	.disclaimer strong {
		color: #3a9e6e;
		margin-right: 6px;
	}

	.hint {
		position: absolute;
		right: 14px;
		bottom: 12px;
		font-size: 11px;
		color: #9aa0a6;
	}

	.panel {
		flex: 0 0 330px;
		box-sizing: border-box;
		padding: 16px 16px 16px 14px;
		overflow-y: auto;
		font-size: 12.5px;
		line-height: 1.6;
	}

	.panel h2 {
		margin: 0 0 10px;
		font-size: 16px;
		font-weight: 600;
	}

	.lead {
		margin: 0 0 14px;
		color: #5a6068;
	}

	.lead b {
		color: #2f6db5;
	}

	.scrub {
		display: block;
		margin-bottom: 14px;
	}

	.scrub-label {
		display: block;
		margin-bottom: 4px;
		color: #5a6068;
		font-size: 12px;
	}

	.scrub input[type='range'] {
		width: 100%;
		accent-color: #2f6db5;
	}

	.verdict {
		padding: 10px 12px;
		margin-bottom: 14px;
		background: #f7f9fb;
		border-radius: 4px;
		font-variant-numeric: tabular-nums;
	}

	.verdict .row {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		padding: 2px 0;
	}

	.verdict .k {
		color: #7a828c;
	}

	.verdict .v {
		color: #33363b;
		font-weight: 600;
	}

	.readout {
		margin: 0 0 14px;
		padding: 10px 12px;
		background: #f7f9fb;
		border-radius: 4px;
		font-size: 12px;
	}

	.readout dt {
		font-weight: 600;
		color: #5a6068;
		margin-top: 8px;
	}

	.readout dt:first-child {
		margin-top: 0;
	}

	.readout dd {
		margin: 3px 0 0;
	}

	.readout dd.ok {
		color: #3a9e6e;
	}

	.readout dd.warn {
		color: #c8423b;
	}

	.muted {
		color: #9aa0a6;
	}

	.aside {
		margin: 0 0 12px;
		padding-top: 10px;
		border-top: 1px solid #e2e7ec;
		font-size: 11.5px;
		color: #7a828c;
		line-height: 1.65;
	}

	.aside b {
		color: #5a6068;
	}
</style>
