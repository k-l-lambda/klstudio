<template>
	<div class="fourier-disk">
		<div class="stage" ref="stage">
			<canvas
				ref="canvas"
				@pointerdown="onDown"
				@pointermove="onMove"
				@pointerup="onUp"
				@pointercancel="onUp"
			></canvas>

			<div class="disclaimer">
				<strong>精确</strong>
				圆盘用的<b>真实半径</b> $|q| = e^{-2\pi y}$，没有做对数放大。所以 $y$ 一大，圆缩到看不见——
				那不是画错，那正是"往上爬一点点就扑向圆心"。
			</div>

			<div class="hint">拖动蓝点，或用下面的滑块调高度</div>
		</div>

		<aside class="panel">
			<h2>竖条卷成圆盘</h2>

			<p class="lead">
				$q = e^{2\pi i z}$，所以 $|q| = e^{-2\pi y}$、$\arg q = 2\pi x$。
				横行一个单位，$q$ 绕原点转一圈；上爬一个单位，$|q|$ 乘上
				<span class="mono">{{ decay.toFixed(5) }}</span>。
			</p>

			<div class="verdict">
				<div class="row">
					<span class="k">$z$</span>
					<span class="v">{{ zx.toFixed(3) }} + {{ zy.toFixed(3) }}i</span>
				</div>
				<div class="row hl">
					<span class="k">$|q|$</span>
					<span class="v">{{ absQ.toExponential(3) }}</span>
				</div>
				<div class="row">
					<span class="k">圈上的位置</span>
					<span class="v">{{ (argFrac * 360).toFixed(1) }}°</span>
				</div>
			</div>

			<label class="scrub">
				<span class="scrub-label">高度 $y$ = {{ zy.toFixed(2) }}</span>
				<input
					type="range"
					min="0.02"
					max="3"
					step="0.01"
					:value="zy"
					@input="onY"
				/>
			</label>

			<div class="logbar">
				<div class="logbar-label">$|q|$ 的对数位置</div>
				<div class="logbar-track">
					<span class="tick t1"></span>
					<span class="tick t0"></span>
					<span class="mark" :style="{left: logPos + '%'}"></span>
				</div>
				<div class="logbar-scale">
					<span>$e^{-2\pi}$</span>
					<span>$e^{-6\pi}$</span>
				</div>
			</div>

			<dl class="readout">
				<dt>横向为什么会粘起来</dt>
				<dd>
					$x = -\tfrac12$ 和 $x = +\tfrac12$ 是同一个点（相差一个平移 $T$），
					所以在圆盘上它们是同一个角度。
				</dd>

				<dt>尖点在哪</dt>
				<dd>
					$y \to \infty$ 对应 $q \to 0$——圆盘原点。
					所以"在尖点全纯"不是一句关于极限的话，而是"在 $q=0$ 处可以补成全纯"。
				</dd>

				<dt>为什么用这个坐标</dt>
				<dd class="muted">
					漏斗的每个横截面都是圆（$T$ 在商空间里是恒等），圆上的函数只能按
					$e^{2\pi i n x}$ 分解。$q$ 只是把这件事写成了幂级数。
				</dd>
			</dl>

			<p class="aside">
				把 $y$ 从 $0.02$ 拖到 $3$：圆盘里的圆会以指数速度塌进圆心。$y=1$ 时半径只剩
				$0.00187$，$y=2$ 时是 $3\times10^{-6}$——远远小于一个像素。
				<b>逼近尖点这件事在圆盘里快得离谱</b>，这解释了为什么 $q$ 展开收敛得那么好。
			</p>
		</aside>
	</div>
</template>

<script>
	const BLUE = "#2f6db5";
	const ORANGE = "#e08a1e";
	const GREEN = "#3a9e6e";
	const GREY = "#9aa0a6";
	const INK = "#33363b";

	const XMIN = -0.5, XMAX = 0.5;
	const YMIN = 0.0, YMAX = 3.0;

	const DECAY = Math.exp(-2 * Math.PI);   // y 每增 1 的乘数

	export default {
		name: "FourierDisk",

		data () {
			return {
				zx: -0.22,
				zy: 0.42,
				dragging: false,
				decay: DECAY,
			};
		},

		computed: {
			absQ () {
				return Math.exp(-2 * Math.PI * this.zy);
			},
			argFrac () {
				// arg q / 2π = x，落在 [0,1)
				return ((this.zx % 1) + 1) % 1;
			},
			logPos () {
				// |q| 从 1 到 e^{-6π} 的对数位置，0% = 1，100% = e^{-6π}
				const lo = -6 * Math.PI;
				const v = Math.log(this.absQ);
				return Math.max(0, Math.min(100, (v / lo) * 100));
			},
		},

		mounted () {
			this.initCanvas();
			this.observeResize();
		},

		beforeDestroy () {
			if (this.observer)
				this.observer.disconnect();
		},

		methods: {
			onY (e) {
				this.zy = parseFloat(e.target.value);
				this.draw();
			},

			initCanvas () {
				this.ctx = this.$refs.canvas.getContext("2d");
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

			metrics () {
				const canvas = this.$refs.canvas;
				const dpr = Math.min(window.devicePixelRatio || 1, 2);
				const W = canvas.width / dpr;
				const H = canvas.height / dpr;

				const T = 56, B = H - 72;

				// 左：竖条
				const L1 = 56, R1 = Math.min(320, W * 0.30);

				// 右：圆盘
				const Rd = Math.min((B - T) * 0.16, (W - R1) * 0.30);
				const cx = R1 + (W - R1) / 2 + 30;
				const cy = (T + B) / 2;

				return {W, H, T, B, L1, R1, cx, cy, Rd};
			},

			xOf (x, m) {
				return m.L1 + (x - XMIN) / (XMAX - XMIN) * (m.R1 - m.L1);
			},
			yOf (y, m) {
				return m.B - (y - YMIN) / (YMAX - YMIN) * (m.B - m.T);
			},
			invX (px, m) {
				return XMIN + (px - m.L1) / (m.R1 - m.L1) * (XMAX - XMIN);
			},
			invY (py, m) {
				return YMIN + (m.B - py) / (m.B - m.T) * (YMAX - YMIN);
			},

			draw () {
				const canvas = this.$refs.canvas;
				const ctx = this.ctx;

				if (!ctx || !canvas || !canvas.width)
					return;

				const dpr = Math.min(window.devicePixelRatio || 1, 2);
				const m = this.metrics();

				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, m.W, m.H);
				ctx.fillStyle = "#fbfcfd";
				ctx.fillRect(0, 0, m.W, m.H);

				// ══ 左：竖条 ══════════════════════════════════
				const y0 = this.yOf(0, m);
				const yTop = this.yOf(YMAX, m);

				// 条内底色
				ctx.fillStyle = "#f2f6fb";
				ctx.fillRect(m.L1, yTop, m.R1 - m.L1, y0 - yTop);

				// 水平网格
				ctx.font = "10.5px 'Noto Sans CJK SC', sans-serif";
				ctx.textAlign = "right";
				ctx.textBaseline = "middle";

				for (let yy = 0; yy <= 3; yy += 0.5) {
					const py = this.yOf(yy, m);

					ctx.beginPath();
					ctx.moveTo(m.L1, py);
					ctx.lineTo(m.R1, py);
					ctx.strokeStyle = yy === 0 ? "#9aa0a6" : "rgba(150,160,172,0.22)";
					ctx.lineWidth = yy === 0 ? 1.2 : 1;
					ctx.stroke();

					ctx.fillStyle = GREY;
					ctx.fillText(yy.toFixed(1), m.L1 - 8, py);
				}

				// 两条竖边（粘起来的两条）
				for (const xx of [XMIN, XMAX]) {
					const px = this.xOf(xx, m);

					ctx.beginPath();
					ctx.setLineDash([5, 4]);
					ctx.moveTo(px, yTop);
					ctx.lineTo(px, y0);
					ctx.strokeStyle = ORANGE;
					ctx.lineWidth = 1.8;
					ctx.stroke();
					ctx.setLineDash([]);
				}

				// 当前水平的扫描线
				const zPy = this.yOf(this.zy, m);
				ctx.beginPath();
				ctx.moveTo(m.L1, zPy);
				ctx.lineTo(m.R1, zPy);
				ctx.strokeStyle = ORANGE;
				ctx.lineWidth = 2.2;
				ctx.stroke();

				// 点 z
				const zPx = this.xOf(this.zx, m);
				ctx.beginPath();
				ctx.arc(zPx, zPy, 6, 0, Math.PI * 2);
				ctx.fillStyle = BLUE;
				ctx.fill();
				ctx.beginPath();
				ctx.arc(zPx, zPy, 6, 0, Math.PI * 2);
				ctx.strokeStyle = "#fff";
				ctx.lineWidth = 1.6;
				ctx.stroke();

				// 标签
				ctx.fillStyle = INK;
				ctx.font = "12.5px 'Noto Sans CJK SC', sans-serif";
				ctx.textAlign = "center";
				ctx.textBaseline = "top";
				ctx.fillText("竖条（宽 1）", (m.L1 + m.R1) / 2, yTop - 26);

				ctx.fillStyle = ORANGE;
				ctx.font = "11px 'Noto Sans CJK SC', sans-serif";
				ctx.fillText("粘", this.xOf(XMIN, m), yTop - 8);
				ctx.fillText("粘", this.xOf(XMAX, m), yTop - 8);

				// 轴标签
				ctx.fillStyle = GREY;
				ctx.textAlign = "center";
				ctx.textBaseline = "top";
				ctx.fillText("y（往上＝走向尖点）", (m.L1 + m.R1) / 2, y0 + 10);

				// ══ 中间箭头 ════════════════════════════════════
				const ax0 = m.R1 + 18;
				const ax1 = m.cx - m.Rd - 18;
				const ay = (yTop + y0) / 2;

				ctx.beginPath();
				ctx.moveTo(ax0, ay);
				ctx.lineTo(ax1 - 6, ay);
				ctx.strokeStyle = GREEN;
				ctx.lineWidth = 2;
				ctx.stroke();

				ctx.beginPath();
				ctx.moveTo(ax1, ay);
				ctx.lineTo(ax1 - 10, ay - 5);
				ctx.lineTo(ax1 - 10, ay + 5);
				ctx.closePath();
				ctx.fillStyle = GREEN;
				ctx.fill();

				ctx.fillStyle = GREEN;
				ctx.font = "12px 'Noto Sans CJK SC', sans-serif";
				ctx.textAlign = "center";
				ctx.textBaseline = "bottom";
				ctx.fillText("q = e^(2πiz)", (ax0 + ax1) / 2, ay - 6);

				// ══ 右：圆盘 ════════════════════════════════════
				// 边界圆
				ctx.beginPath();
				ctx.arc(m.cx, m.cy, m.Rd, 0, Math.PI * 2);
				ctx.strokeStyle = INK;
				ctx.lineWidth = 1.6;
				ctx.stroke();

				// 淡的参考圆：只在靠近实轴时可见
				for (const yy of [0.25, 0.5, 0.75]) {
					const rr = Math.exp(-2 * Math.PI * yy) * m.Rd;

					ctx.beginPath();
					ctx.arc(m.cx, m.cy, rr, 0, Math.PI * 2);
					ctx.strokeStyle = "rgba(150,160,172,0.32)";
					ctx.lineWidth = 1;
					ctx.stroke();
				}

				// 当前圆
				const rNow = this.absQ * m.Rd;

				if (rNow >= 1.6) {
					ctx.beginPath();
					ctx.arc(m.cx, m.cy, rNow, 0, Math.PI * 2);
					ctx.strokeStyle = ORANGE;
					ctx.lineWidth = 2.4;
					ctx.stroke();
				} else {
					// 小到看不见：画一个示意环，并注明
					ctx.beginPath();
					ctx.arc(m.cx, m.cy, 7, 0, Math.PI * 2);
					ctx.strokeStyle = ORANGE;
					ctx.lineWidth = 1.4;
					ctx.stroke();
				}

				// 圆心洞：尖点
				ctx.beginPath();
				ctx.arc(m.cx, m.cy, 3.2, 0, Math.PI * 2);
				ctx.fillStyle = INK;
				ctx.fill();

				// 像点 q
				const th = -2 * Math.PI * this.argFrac;   // 屏幕 y 向下，取负
				const qPx = m.cx + Math.max(rNow, 5) * Math.cos(th);
				const qPy = m.cy + Math.max(rNow, 5) * Math.sin(th);

				ctx.beginPath();
				ctx.arc(qPx, qPy, 6, 0, Math.PI * 2);
				ctx.fillStyle = ORANGE;
				ctx.fill();
				ctx.beginPath();
				ctx.arc(qPx, qPy, 6, 0, Math.PI * 2);
				ctx.strokeStyle = "#fff";
				ctx.lineWidth = 1.6;
				ctx.stroke();

				// 从圆心到 q 的半径线
				ctx.beginPath();
				ctx.moveTo(m.cx, m.cy);
				ctx.lineTo(qPx, qPy);
				ctx.strokeStyle = "rgba(224,138,30,0.4)";
				ctx.lineWidth = 1;
				ctx.stroke();

				// 标签
				ctx.fillStyle = INK;
				ctx.textAlign = "center";
				ctx.textBaseline = "top";
				ctx.font = "12.5px 'Noto Sans CJK SC', sans-serif";
				ctx.fillText("圆盘（挖掉圆心）", m.cx, m.cy - m.Rd - 26);

				ctx.fillStyle = "#7a828c";
				ctx.font = "11px 'Noto Sans CJK SC', sans-serif";
				ctx.fillText("圆心 = 尖点", m.cx, m.cy + m.Rd + 10);

				if (rNow < 1.6) {
					ctx.fillStyle = ORANGE;
					ctx.textAlign = "left";
					ctx.textBaseline = "top";
					ctx.fillText(
						`半径 ${this.absQ.toExponential(2)} 已小于 1 像素`,
						m.cx + 14, m.cy + 12
					);
				}

				// 底部数值
				ctx.fillStyle = "#5a6068";
				ctx.font = "11.5px 'Noto Sans CJK SC', sans-serif";
				ctx.textAlign = "center";
				ctx.textBaseline = "top";
				ctx.fillText(
					`y = ${this.zy.toFixed(2)}　→　|q| = ${this.absQ.toExponential(3)}`,
					m.cx, m.B + 26
				);
			},

			onDown (e) {
				this.dragging = true;

				if (e.target.setPointerCapture)
					e.target.setPointerCapture(e.pointerId);

				this.onMove(e);
			},
			onMove (e) {
				if (!this.dragging)
					return;

				const rect = this.$refs.canvas.getBoundingClientRect();
				const m = this.metrics();

				let x = this.invX(e.clientX - rect.left, m);
				let y = this.invY(e.clientY - rect.top, m);

				this.zx = Math.max(XMIN + 0.02, Math.min(XMAX - 0.02, x));
				this.zy = Math.max(0.02, Math.min(YMAX, y));

				this.draw();
			},
			onUp (e) {
				this.dragging = false;

				if (e.target.releasePointerCapture && e.pointerId != null)
					e.target.releasePointerCapture(e.pointerId);
			},
		},
	};
</script>

<style scoped>
	.fourier-disk {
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
		cursor: grab;
		touch-action: none;
	}

	.stage canvas:active {
		cursor: grabbing;
	}

	.disclaimer {
		position: absolute;
		left: 14px;
		bottom: 12px;
		max-width: 430px;
		padding: 8px 12px;
		background: rgba(255, 255, 255, 0.9);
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

	.mono {
		font-variant-numeric: tabular-nums;
		font-weight: 600;
		color: #e08a1e;
	}

	.verdict {
		padding: 10px 12px;
		margin-bottom: 12px;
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

	.verdict .row.hl {
		padding-top: 5px;
		margin-top: 3px;
		border-top: 1px dashed #dfe4ea;
	}

	.verdict .k {
		color: #7a828c;
	}

	.verdict .v {
		font-weight: 600;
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

	.scrub input[type='range'] {
		width: 100%;
		accent-color: #2f6db5;
	}

	.logbar {
		margin-bottom: 14px;
	}

	.logbar-label {
		font-size: 11.5px;
		color: #7a828c;
		margin-bottom: 5px;
	}

	.logbar-track {
		position: relative;
		height: 8px;
		border-radius: 4px;
		background: linear-gradient(90deg, #e6eef8 0%, #f6f0e6 60%, #f7e2c8 100%);
	}

	.logbar-track .tick {
		position: absolute;
		top: -2px;
		width: 1px;
		height: 12px;
		background: #c8ccd2;
	}

	.logbar-track .t1 {
		left: 16.7%;
	}

	.logbar-track .t0 {
		left: 50%;
	}

	.logbar-track .mark {
		position: absolute;
		top: -4px;
		width: 3px;
		height: 16px;
		border-radius: 2px;
		background: #e08a1e;
		transition: left 0.08s linear;
	}

	.logbar-scale {
		display: flex;
		justify-content: space-between;
		margin-top: 4px;
		font-size: 10.5px;
		color: #9aa0a6;
	}

	.readout {
		margin: 0 0 12px;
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

	.readout dd.muted {
		color: #7a828c;
	}

	.aside {
		margin: 0;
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
