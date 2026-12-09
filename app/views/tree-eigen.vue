<template>
	<div class="tree-eigen">
		<div class="stage" ref="stage">
			<canvas ref="canvas"></canvas>

			<div class="legend">
				<span class="sw blue"></span>f_r &gt; 0
				<span class="sw orange"></span>f_r &lt; 0
			</div>

			<div class="hint">拖滑块改 θ · 点「扫一遍」看整个区间</div>
		</div>

		<aside class="panel">
			<h2>树上的驻波</h2>

			<p class="lead">
				(p+1)-正则树，取 p = 2。径向试探解 f_r = p^(-r/2) · cos(θr)：
				越往外振荡越快，同时整体按 p^(-r/2) 衰减。两者是同一根函数的两半。
			</p>

			<label class="scrub">
				<span class="scrub-label">θ = {{ (theta * 180 / Math.PI).toFixed(1) }}°　（0 到 π）</span>
				<input type="range" min="0" max="1000" step="1" :value="slider" @input="onSlider" />
			</label>

			<div class="verdict">
				<div class="row hl">
					<span class="k">α = 2cos θ</span>
					<span class="v">{{ alpha.toFixed(4) }}</span>
				</div>
				<div class="row">
					<span class="k">树谱位置 2√p·cos θ</span>
					<span class="v">{{ eigenvalue.toFixed(4) }}</span>
				</div>
				<div class="row">
					<span class="k">区间</span>
					<span class="v">[−{{ (2 * Math.sqrt(p)).toFixed(3) }}, +{{ (2 * Math.sqrt(p)).toFixed(3) }}]</span>
				</div>
			</div>

			<canvas ref="chart" class="chart"></canvas>

			<dl class="readout">
				<dt>每层的总质量不变</dt>
				<dd>
					第 r 层有 (p+1)p^(r-1) 个顶点，每个顶点的 f_r² = p^(-r)·cos²(θr)。
					相乘，<b>每层总质量是 (p+1)/p ≈ {{ layerMass.toFixed(2) }}，与 r 无关</b>。
				</dd>

				<dt>所以这不是一个真正的 L² 函数</dt>
				<dd class="muted">
					层质量不衰减，"平方可和"就无从谈起。f_r 只是<b>广义</b>特征函数——
					它的用处是把 2√p·cos θ 这个形状看出来，谱本身要靠邻接算子的另一套论证。
				</dd>
			</dl>

			<div class="actions">
				<button class="primary" :disabled="playing" @click="sweep">
					{{ playing ? "扫动中…" : "扫一遍" }}
				</button>
				<button :disabled="playing" @click="setTheta(Math.PI / 3)">θ = π/3</button>
				<button :disabled="playing" @click="setTheta(Math.PI / 2)">θ = π/2</button>
			</div>
		</aside>
	</div>
</template>

<script>
	const P = 2;                       // 每个顶点通向子的边数（树是 p+1 正则）
	const DEPTH = 5;                   // 画到第几层
	const BLUE = "#2f6db5";
	const ORANGE = "#e08a1e";
	const GREY = "#9aa0a6";
	const INK = "#33363b";
	const EDGE = "#c6ccd4";

	export default {
		name: "TreeEigen",

		data () {
			return {
				p: P,
				theta: Math.PI / 3,
				playing: false,
				nodes: [],
				raf: 0,
			};
		},

		computed: {
			slider () {
				return Math.round(this.theta / Math.PI * 1000);
			},
			alpha () {
				return 2 * Math.cos(this.theta);
			},
			eigenvalue () {
				return 2 * Math.sqrt(P) * Math.cos(this.theta);
			},
			layerMass () {
				// (p+1)p^(r-1) 个顶点 × p^(-r)cos² ≤ (p+1)/p
				return (P + 1) / P;
			},
		},

		watch: {
			theta () {
				this.draw();
				this.drawChart();
			},
		},

		mounted () {
			this.nodes = this.buildTree();
			this.initCanvas();
			this.observeResize();
		},

		beforeDestroy () {
			if (this.observer)
				this.observer.disconnect();

			if (this.raf)
				cancelAnimationFrame(this.raf);
		},

		methods: {
			// ── 树的结构：角度先按扇区切分，半径按层 ────────────────
			buildTree () {
				const nodes = [{ r: 0, a0: 0, a1: Math.PI * 2, parent: -1 }];
				let layer = [0];

				for (let r = 1; r <= DEPTH; r++) {
					const next = [];

					for (const i of layer) {
						const node = nodes[i];
						// 根有 p+1 个孩子，其余每个顶点有 p 个（另 1 条边通向根）
						const k = node.r === 0 ? P + 1 : P;
						const span = node.a1 - node.a0;
						// 每份留 12% 的缝，边才不糊在一起
						const pad = span / k * 0.12;

						for (let j = 0; j < k; j++) {
							const a0 = node.a0 + span * j / k;
							const a1 = node.a0 + span * (j + 1) / k;

							nodes.push({
								r,
								a0: a0 + pad,
								a1: a1 - pad,
								parent: i,
							});
							next.push(nodes.length - 1);
						}
					}

					layer = next;
				}

				return nodes;
			},

			// 径向试探解
			valueAt (r) {
				return Math.pow(P, -r / 2) * Math.cos(this.theta * r);
			},

			// ── 画布 ─────────────────────────────────────────────
			initCanvas () {
				const canvas = this.$refs.canvas;

				this.ctx = canvas.getContext("2d");
				this.cctx = this.$refs.chart.getContext("2d");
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

					const chart = this.$refs.chart;
					const cw = chart.clientWidth || 300;
					const ch = 150;

					chart.width = Math.round(cw * dpr);
					chart.height = Math.round(ch * dpr);
					chart.style.height = ch + "px";

					this.draw();
					this.drawChart();
				};

				fit();
				this.observer = new ResizeObserver(fit);
				this.observer.observe(this.$refs.stage);
			},

			// 节点像素位置：半径随层线性增加，根在正中
			place (node, m) {
				const mid = (node.a0 + node.a1) / 2;
				const rho = m.rMin + (m.rMax - m.rMin) * (node.r / DEPTH);

				return {
					x: m.cx + rho * Math.cos(mid),
					y: m.cy + rho * Math.sin(mid),
				};
			},

			draw () {
				const canvas = this.$refs.canvas;
				const ctx = this.ctx;

				if (!ctx || !canvas || !canvas.width)
					return;

				const dpr = Math.min(window.devicePixelRatio || 1, 2);
				const W = canvas.width / dpr;
				const H = canvas.height / dpr;

				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, W, H);
				ctx.fillStyle = "#fbfcfd";
				ctx.fillRect(0, 0, W, H);

				const rMax = Math.min(W, H) * 0.44;
				// 第 0 层（根）必须正好在圆心：rMin 取 0，别给它留起始半径，
				// 否则根会偏离圆心，整棵树的层间距也被压扁。
				const m = {
					W, H,
					cx: W / 2,
					cy: H / 2,
					rMin: 0,
					rMax,
				};

				const pos = this.nodes.map(n => this.place(n, m));
				const val = this.nodes.map(n => this.valueAt(n.r));

				// 边
				ctx.lineCap = "round";

				for (let i = 0; i < this.nodes.length; i++) {
					const p = this.nodes[i].parent;

					if (p < 0)
						continue;

					const v = Math.abs((val[i] + val[p]) / 2);

					ctx.beginPath();
					ctx.moveTo(pos[p].x, pos[p].y);
					ctx.lineTo(pos[i].x, pos[i].y);
					ctx.strokeStyle = EDGE;
					ctx.globalAlpha = 0.35 + 0.45 * Math.min(1, v);
					ctx.lineWidth = 1 + 1.2 * Math.min(1, v);
					ctx.stroke();
				}

				ctx.globalAlpha = 1;

				// 顶点
				for (let i = 0; i < this.nodes.length; i++) {
					const v = val[i];
					const a = Math.min(1, Math.abs(v));
					const rad = 2.6 + 3.4 * a;

					ctx.beginPath();
					ctx.arc(pos[i].x, pos[i].y, rad, 0, Math.PI * 2);
					ctx.fillStyle = v >= 0 ? BLUE : ORANGE;
					ctx.globalAlpha = 0.30 + 0.70 * a;
					ctx.fill();
				}

				ctx.globalAlpha = 1;

				// 根
				ctx.beginPath();
				ctx.arc(m.cx, m.cy, 4, 0, Math.PI * 2);
				ctx.fillStyle = INK;
				ctx.fill();

				// 层标注：只标最外层半径上的几条
				ctx.font = "11px 'Noto Sans CJK SC', sans-serif";
				ctx.fillStyle = GREY;
				ctx.textAlign = "left";
				ctx.textBaseline = "middle";

				for (let r = 1; r <= DEPTH; r += 2) {
					const rho = m.rMin + (m.rMax - m.rMin) * (r / DEPTH);

					ctx.strokeStyle = "rgba(150,160,172,0.22)";
					ctx.lineWidth = 1;
					ctx.beginPath();
					ctx.arc(m.cx, m.cy, rho, 0, Math.PI * 2);
					ctx.stroke();

					ctx.fillText("r = " + r, m.cx + rho * 0.7071 + 4,
						m.cy - rho * 0.7071);
				}
			},

			// 右下方的小图：f_r 与包络 ±p^(-r/2)
			drawChart () {
				const chart = this.$refs.chart;
				const ctx = this.cctx;

				if (!ctx || !chart || !chart.width)
					return;

				const dpr = Math.min(window.devicePixelRatio || 1, 2);
				const W = chart.width / dpr;
				const H = chart.height / dpr;

				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, W, H);
				ctx.fillStyle = "#ffffff";
				ctx.fillRect(0, 0, W, H);

				const L = 30, R = W - 8, T = 10, B = H - 20;
				const xOf = r => L + (R - L) * (r / DEPTH);
				const yOf = v => (T + B) / 2 - v * (B - T) / 2 * 0.92;

				// 零线
				ctx.strokeStyle = "#d7dce2";
				ctx.lineWidth = 1;
				ctx.beginPath();
				ctx.moveTo(L, yOf(0));
				ctx.lineTo(R, yOf(0));
				ctx.stroke();

				// 包络 ±p^(-r/2)
				ctx.setLineDash([4, 3]);
				ctx.strokeStyle = GREY;

				for (const s of [1, -1]) {
					ctx.beginPath();

					for (let i = 0; i <= 60; i++) {
						const r = i / 60 * DEPTH;
						const v = s * Math.pow(P, -r / 2);
						const px = xOf(r), py = yOf(v);

						if (i === 0)
							ctx.moveTo(px, py);
						else
							ctx.lineTo(px, py);
					}

					ctx.stroke();
				}

				ctx.setLineDash([]);

				// f_r 折线
				ctx.beginPath();
				ctx.strokeStyle = BLUE;
				ctx.lineWidth = 2;

				for (let r = 0; r <= DEPTH; r++) {
					const px = xOf(r), py = yOf(this.valueAt(r));

					if (r === 0)
						ctx.moveTo(px, py);
					else
						ctx.lineTo(px, py);
				}

				ctx.stroke();

				// 点
				for (let r = 0; r <= DEPTH; r++) {
					const v = this.valueAt(r);

					ctx.beginPath();
					ctx.arc(xOf(r), yOf(v), 3, 0, Math.PI * 2);
					ctx.fillStyle = v >= 0 ? BLUE : ORANGE;
					ctx.fill();
				}

				// 坐标
				ctx.font = "10px 'Noto Sans CJK SC', sans-serif";
				ctx.fillStyle = "#7a828c";
				ctx.textAlign = "center";
				ctx.textBaseline = "top";

				for (let r = 0; r <= DEPTH; r++)
					ctx.fillText(String(r), xOf(r), B + 5);

				ctx.fillText("r（层）", (L + R) / 2, B + 5);
				ctx.textAlign = "left";
				ctx.fillText("f_r", L - 24, T);
				// 包络标注放右上角空白处：曲线末端贴近零线，那里不压任何线
				ctx.textAlign = "right";
				ctx.fillText("虚线 = ±p^(-r/2)", R - 2, T - 1);
			},

			// ── 交互 ─────────────────────────────────────────────
			onSlider (e) {
				this.theta = parseInt(e.target.value, 10) / 1000 * Math.PI;
			},

			setTheta (t) {
				this.theta = t;
			},

			sweep () {
				if (this.playing)
					return;

				this.playing = true;

				const t0 = performance.now();
				const dur = 6000;

				const step = now => {
					const k = Math.min(1, (now - t0) / dur);

					this.theta = k * Math.PI;

					if (k < 1)
						this.raf = requestAnimationFrame(step);
					else {
						this.playing = false;
						this.raf = 0;
					}
				};

				this.raf = requestAnimationFrame(step);
			},
		},
	};
</script>

<style scoped>
	.tree-eigen {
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

	.legend {
		position: absolute;
		left: 14px;
		top: 12px;
		font-size: 11.5px;
		color: #5a6068;
	}

	.legend .sw {
		display: inline-block;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		margin: 0 4px 0 12px;
		vertical-align: middle;
	}

	.legend .sw:first-child {
		margin-left: 0;
	}

	.legend .blue {
		background: #2f6db5;
	}

	.legend .orange {
		background: #e08a1e;
	}

	.hint {
		position: absolute;
		right: 14px;
		bottom: 12px;
		font-size: 11px;
		color: #9aa0a6;
	}

	.panel {
		flex: 0 0 340px;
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
		margin: 0 0 12px;
		color: #5a6068;
	}

	.scrub {
		display: block;
		margin-bottom: 12px;
	}

	.scrub-label {
		display: block;
		margin-bottom: 4px;
		color: #5a6068;
		font-size: 12px;
	}

	.scrub input {
		width: 100%;
	}

	.verdict {
		border: 1px solid #e3e8ee;
		border-radius: 6px;
		padding: 8px 10px;
		margin-bottom: 12px;
	}

	.verdict .row {
		display: flex;
		justify-content: space-between;
		padding: 2px 0;
	}

	.verdict .row.hl {
		color: #2f6db5;
		font-weight: 600;
	}

	.chart {
		display: block;
		width: 100%;
		border: 1px solid #e3e8ee;
		border-radius: 6px;
		margin-bottom: 12px;
	}

	.readout {
		margin: 0 0 12px;
	}

	.readout dt {
		font-weight: 600;
		margin-top: 8px;
	}

	.readout dd {
		margin: 2px 0 0;
	}

	.readout dd.muted {
		color: #6b7280;
	}

	.actions {
		display: flex;
		gap: 6px;
	}

	.actions button {
		flex: 1;
		padding: 6px 4px;
		border: 1px solid #cfd6de;
		border-radius: 5px;
		background: #fff;
		color: #33363b;
		font-size: 12px;
		cursor: pointer;
	}

	.actions button:hover:not(:disabled) {
		border-color: #2f6db5;
		color: #2f6db5;
	}

	.actions button:disabled {
		opacity: 0.5;
		cursor: default;
	}

	.actions button.primary {
		background: #2f6db5;
		border-color: #2f6db5;
		color: #fff;
	}
</style>
