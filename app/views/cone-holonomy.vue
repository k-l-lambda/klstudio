<template>
	<div class="cone-holonomy">
		<div class="stage" ref="stage">
			<canvas ref="canvas"></canvas>

			<div class="disclaimer">
				<strong>精确</strong>
				锥角 α = 2π/m 时，绕锥点一圈标架转过 2π−α（等价于 −α）。
				走 m 圈正好复原——这就是 m 是稳定子群的阶。
			</div>

			<div class="hint">拖滑块换 m · 点"走一圈"看标架怎么转</div>
		</div>

		<aside class="panel">
			<h2>绕锥点走一圈</h2>

			<p class="lead">
				锥点不是普通点：绕它走一圈回来，手里的标架转了。转过的角度由锥角决定，
				而这个角度就是 k/12 里那些分母的来处。
			</p>

			<label class="scrub">
				<span class="scrub-label">稳定子群的阶 m = {{ m }}</span>
				<input type="range" min="2" max="6" step="1" :value="m" @input="onM" />
			</label>

			<div class="verdict">
				<div class="row">
					<span class="k">锥角 α = 2π/m</span>
					<span class="v">{{ (360 / m).toFixed(1) }}°</span>
				</div>
				<div class="row hl">
					<span class="k">一圈转 2π − α</span>
					<span class="v">{{ ((360 - 360 / m) % 360).toFixed(1) }}°</span>
				</div>
				<div class="row">
					<span class="k">等于 −α</span>
					<span class="v">−{{ (360 / m).toFixed(1) }}°</span>
				</div>
				<div class="row hl">
					<span class="k">{{ m }} 圈累计</span>
					<span class="v green">0°（复原）</span>
				</div>
			</div>

			<div class="actions">
				<button class="primary" :disabled="playing" @click="playOnce">
					{{ playing ? "走圈中…" : "走一圈" }}
				</button>
				<button :disabled="playing" @click="playM">走 {{ m }} 圈</button>
				<button :disabled="playing || t === 0" @click="reset">复位</button>
			</div>

			<dl class="readout">
				<dt>现在走到</dt>
				<dd>
					{{ t.toFixed(2) }} 圈　·　标架累计转了
					<b>{{ ((t * (360 - 360 / m)) % 360).toFixed(1) }}°</b>
				</dd>

				<dt>为什么走 m 圈才复原</dt>
				<dd class="muted">
					每圈转 2π−α = 2π(1−1/m)，m 圈合计
					2π(m−1)，是整圈，所以标架回到原样。
					稳定子群是 m 阶，m 才是那个"闭环"。
				</dd>
			</dl>

			<p class="aside">
				m=2 就是 i：锥角 180°，一圈转 180°，<b>标架翻面</b>。
				m=3 就是 ρ = e^(iπ/3)：锥角 120°，一圈转 240°（等价 −120°，三分之一圈）。
				第四节数圈数时，这两处按 1/2 和 1/3 计入——分母就是这两个 m。
			</p>

			<p class="aside">
				于是 k/12 里的 12 不是神秘常数：它只是 2、3 和底弧那笔账的公分母。
				换一个群，锥点阶不同，这个数就跟着变。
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

	export default {
		name: "ConeHolonomy",

		data () {
			return {
				m: 2,
				t: 0,             // 已走的圈数（可小数）
				playing: false,
				raf: 0,
			};
		},

		computed: {
			alpha () {
				return 2 * Math.PI / this.m;
			},
			spin () {
				// 一圈转过的角度
				return 2 * Math.PI - this.alpha;
			},
		},

		watch: {
			m () {
				this.t = 0;
				this.draw();
			},
		},

		mounted () {
			this.ctx = this.$refs.canvas.getContext("2d");
			this.observeResize();
		},

		beforeDestroy () {
			cancelAnimationFrame(this.raf);
			if (this.observer)
				this.observer.disconnect();
		},

		methods: {
			onM (e) {
				this.m = parseInt(e.target.value, 10);
			},

			reset () {
				this.t = 0;
				this.draw();
			},

			playOnce () {
				this.animateTo(this.t + 1);
			},
			playM () {
				this.animateTo(this.m);
			},

			animateTo (target) {
				if (this.playing)
					return;

				const from = this.t;
				const dur = 1400 * Math.max(0.6, target - from) / Math.max(1, target - from);
				const t0 = performance.now();

				this.playing = true;

				const step = () => {
					const k = Math.min(1, (performance.now() - t0) / dur);

					// 缓入缓出
					const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

					this.t = from + (target - from) * e;
					this.draw();

					if (k < 1) {
						this.raf = requestAnimationFrame(step);
					} else {
						this.t = target % this.m;
						this.playing = false;
						this.draw();
					}
				};

				step();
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

				if (!ctx || !canvas || !canvas.width)
					return;

				const dpr = Math.min(window.devicePixelRatio || 1, 2);
				const W = canvas.width / dpr;
				const H = canvas.height / dpr;

				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, W, H);
				ctx.fillStyle = "#fbfcfd";
				ctx.fillRect(0, 0, W, H);

				const cx = W / 2;
				const cy = H / 2 + 6;
				const R = Math.min(W, H) * 0.27;

				// ── 锥角示意：从锥点切出的扇形 ────────────────
				// 画一个锥角大小的扇形，缺口就是被"粘掉"的部分
				ctx.beginPath();
				ctx.moveTo(cx, cy);
				ctx.arc(cx, cy, R * 1.06, -Math.PI / 2 - this.alpha / 2,
					-Math.PI / 2 + this.alpha / 2);
				ctx.closePath();
				ctx.fillStyle = "rgba(47,109,181,0.07)";
				ctx.fill();

				// 缺口弧（表示被粘掉的那部分，2π − α）
				ctx.beginPath();
				ctx.arc(cx, cy, R * 0.62, -Math.PI / 2 + this.alpha / 2,
					-Math.PI / 2 + Math.PI * 2 - this.alpha / 2);
				ctx.strokeStyle = "rgba(224,138,30,0.45)";
				ctx.lineWidth = 1.4;
				ctx.setLineDash([4, 5]);
				ctx.stroke();
				ctx.setLineDash([]);

				// ── 轨道圆 ──────────────────────────────────
				ctx.beginPath();
				ctx.arc(cx, cy, R, 0, Math.PI * 2);
				ctx.strokeStyle = "#d3d8de";
				ctx.lineWidth = 1.4;
				ctx.stroke();

				// 起点 / 缝合线
				const seamX = cx + R * Math.cos(-Math.PI / 2);
				const seamY = cy + R * Math.sin(-Math.PI / 2);
				ctx.beginPath();
				ctx.moveTo(cx, cy);
				ctx.lineTo(seamX, seamY);
				ctx.strokeStyle = ORANGE;
				ctx.lineWidth = 1.6;
				ctx.setLineDash([5, 4]);
				ctx.stroke();
				ctx.setLineDash([]);

				// ── 走过的轨迹 ──────────────────────────────
				const turns = this.t;
				const theta = -Math.PI / 2 + 2 * Math.PI * turns;

				ctx.beginPath();
				ctx.arc(cx, cy, R, -Math.PI / 2, theta, turns < 0);
				ctx.strokeStyle = BLUE;
				ctx.lineWidth = 2.4;
				ctx.stroke();

				// ── 锥点 ────────────────────────────────────
				ctx.beginPath();
				ctx.arc(cx, cy, 5, 0, Math.PI * 2);
				ctx.fillStyle = INK;
				ctx.fill();

				// ── 标架 ────────────────────────────────────
				const mx = cx + R * Math.cos(theta);
				const my = cy + R * Math.sin(theta);
				const phi = this.spin * turns;

				const fl = 22;   // 标架臂长

				ctx.save();
				ctx.translate(mx, my);
				ctx.rotate(phi);

				ctx.strokeStyle = BLUE;
				ctx.lineWidth = 2.8;
				ctx.lineCap = "round";

				ctx.beginPath();
				ctx.moveTo(-fl, 0);
				ctx.lineTo(fl, 0);
				ctx.stroke();

				ctx.beginPath();
				ctx.moveTo(0, -fl);
				ctx.lineTo(0, fl);
				ctx.stroke();

				// 用一个小箭头标出"第一臂"的方向，好看出它在转
				ctx.beginPath();
				ctx.moveTo(fl, 0);
				ctx.lineTo(fl - 7, -4.5);
				ctx.lineTo(fl - 7, 4.5);
				ctx.closePath();
				ctx.fillStyle = BLUE;
				ctx.fill();

				ctx.restore();

				// 标记点
				ctx.beginPath();
				ctx.arc(mx, my, 4, 0, Math.PI * 2);
				ctx.fillStyle = "#fff";
				ctx.fill();
				ctx.strokeStyle = BLUE;
				ctx.lineWidth = 2;
				ctx.stroke();

				// ── 累计转角刻度环 ──────────────────────────
				// 在右侧画一个小圆，指针指示累计转角
				const gx = W - 108;
				const gy = 88;
				const gr = 42;

				ctx.beginPath();
				ctx.arc(gx, gy, gr, 0, Math.PI * 2);
				ctx.strokeStyle = "#e2e7ec";
				ctx.lineWidth = 1.4;
				ctx.stroke();

				// 完整一圈的参考
				ctx.beginPath();
				ctx.arc(gx, gy, gr, -Math.PI / 2, -Math.PI / 2 + (phi % (2 * Math.PI)));
				ctx.strokeStyle = GREEN;
				ctx.lineWidth = 3;
				ctx.stroke();

				ctx.beginPath();
				ctx.moveTo(gx, gy);
				ctx.lineTo(gx + gr * Math.cos(phi - Math.PI / 2),
					gy + gr * Math.sin(phi - Math.PI / 2));
				ctx.strokeStyle = GREEN;
				ctx.lineWidth = 2;
				ctx.stroke();

				ctx.fillStyle = "#7a828c";
				ctx.font = "10.5px 'Noto Sans CJK SC', sans-serif";
				ctx.textAlign = "center";
				ctx.textBaseline = "top";
				ctx.fillText("累计转角", gx, gy + gr + 6);

				// ── 文字 ────────────────────────────────────
				ctx.fillStyle = INK;
				ctx.font = "13px 'Noto Sans CJK SC', sans-serif";
				ctx.textAlign = "center";
				ctx.textBaseline = "top";
				ctx.fillText(`锥点，锥角 ${(360 / this.m).toFixed(0)}°`, cx, cy + R + 26);

				ctx.fillStyle = GREY;
				ctx.font = "11.5px 'Noto Sans CJK SC', sans-serif";
				ctx.fillText(
					`已走 ${this.t.toFixed(2)} / ${this.m} 圈　·　每圈转 ${((360 - 360 / this.m) % 360).toFixed(0)}°`,
					cx, cy + R + 48
				);

				ctx.fillStyle = "rgba(150,160,172,0.9)";
				ctx.font = "11px 'Noto Sans CJK SC', sans-serif";
				ctx.textAlign = "left";
				ctx.textBaseline = "top";
				ctx.fillText(`m = ${this.m}`, 24, 22);
			},
		},
	};
</script>

<style scoped>
	.cone-holonomy {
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
		max-width: 430px;
		padding: 8px 12px;
		background: rgba(255, 255, 255, 0.9);
		border-left: 3px solid #2f6db5;
		font-size: 11.5px;
		line-height: 1.55;
		color: #5a6068;
	}

	.disclaimer strong {
		color: #2f6db5;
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

	.verdict .v.green {
		color: #3a9e6e;
	}

	.actions {
		display: flex;
		gap: 6px;
		margin-bottom: 12px;
	}

	.actions button {
		flex: 1;
		font: inherit;
		font-size: 12px;
		cursor: pointer;
		padding: 7px 6px;
		border: 1px solid #d3d8de;
		background: #fff;
		color: #5a6068;
		border-radius: 4px;
		transition: all 0.12s;
	}

	.actions button:hover:not(:disabled) {
		background: #f2f6fa;
		border-color: #a9b8c8;
	}

	.actions button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	.actions button.primary {
		background: #2f6db5;
		border-color: #2f6db5;
		color: #fff;
		font-weight: 600;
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
		margin-top: 7px;
	}

	.readout dt:first-child {
		margin-top: 0;
	}

	.readout dd {
		margin: 3px 0 0;
	}

	.readout dd b {
		color: #2f6db5;
	}

	.readout dd.muted {
		color: #7a828c;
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
