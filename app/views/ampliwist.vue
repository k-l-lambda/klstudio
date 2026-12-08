<template>
	<div class="ampliwist">
		<div class="stage" ref="stage">
			<canvas
				ref="canvas"
				@pointerdown="onDown"
				@pointermove="onMove"
				@pointerup="onUp"
				@pointercancel="onUp"
			></canvas>

			<div class="disclaimer">
				<strong>数值精确</strong>
				背景色是 |cz+d|^-2 的场，蓝＝压缩、橙＝膨胀。同一个 dz 在 z 和 γz
				两处的长度比就是这场的读数，可以逐点核对。
			</div>

			<div class="hint">拖动蓝点 · 换一个 γ 看场怎么变</div>
		</div>

		<aside class="panel">
			<h2>一小段被搬走之后</h2>

			<p class="lead">
				dz 被 γ 送到 dz/(cz+d)²：长度乘 |cz+d|^-2，方向转 −2·arg(cz+d)。
				两件事都由同一个数 cz+d 决定——这就是"伸缩旋转"。
			</p>

			<div class="presets">
				<button
					v-for="p in presetList"
					:key="p.name"
					:class="{on: preset === p.name}"
					@click="setPreset(p.name)"
				>
					{{ p.label }}
				</button>
			</div>

			<div class="matrix">
				<span>γ = </span>
				<span class="bracket">
					<span class="m">{{ g.a }}&nbsp;&nbsp;{{ g.b }}</span>
					<span class="m">{{ g.c }}&nbsp;&nbsp;{{ g.d }}</span>
				</span>
				<span class="det">det = {{ g.a * g.d - g.b * g.c }}</span>
			</div>

			<div class="verdict">
				<div class="row">
					<span class="k">z</span>
					<span class="v">{{ zx.toFixed(3) }} + {{ zy.toFixed(3) }}i</span>
				</div>
				<div class="row">
					<span class="k">γz</span>
					<span class="v">{{ gzx.toFixed(3) }} + {{ gzy.toFixed(3) }}i</span>
				</div>
				<div class="row hl">
					<span class="k">|cz+d|</span>
					<span class="v">{{ absCd.toFixed(4) }}</span>
				</div>
				<div class="row hl">
					<span class="k">长度乘</span>
					<span class="v">{{ scale.toFixed(4) }}</span>
				</div>
				<div class="row hl">
					<span class="k">转过</span>
					<span class="v">{{ rotDeg.toFixed(1) }}°</span>
				</div>
			</div>

			<label class="scrub">
				<span class="scrub-label">权 k = {{ k }}（用来看抵消）</span>
				<input type="range" min="2" max="12" step="2" :value="k" @input="onK" />
			</label>

			<div class="cancel">
				<div class="line">
					<span class="k">微元 (dz)^(k/2) 的因子</span>
					<span class="v blue">{{ microFactor.toExponential(3) }}</span>
				</div>
				<div class="line">
					<span class="k">函数 f 的补偿</span>
					<span class="v orange">{{ funcFactor.toExponential(3) }}</span>
				</div>
				<div class="line product">
					<span class="k">乘积</span>
					<span class="v green">{{ (microFactor * funcFactor).toFixed(6) }}</span>
				</div>
			</div>

			<dl class="readout">
				<dt>这两个角</dt>
				<dd>
					蓝色的两条小段夹角 {{ angleDeg }}°，橙色的也是 {{ angleDeg }}°——
					<b>大小没变</b>。这就是保角。
				</dd>

				<dt>为什么叫伸缩旋转</dt>
				<dd class="muted">
					两条小段被<b>同一个</b>倍数缩放、被<b>同一个</b>角度旋转，
					所以整个"叉"是刚性地转过去放大的，没有剪切。
				</dd>
			</dl>

			<p class="aside">
				把 k 滑到不同值，乘积始终是 1——不是巧合，是构造：k/2 阶微元缩 |cz+d|^(-k)，
				权 k 的函数正好涨 |cz+d|^k。所以"权重"不是贴在函数上的标签，是<b>为了对上这笔账</b>而必须取的那个次数。
			</p>

			<p class="aside">
				选 T 试试：场是一片纯色，长度乘数恒等于 1，转过 0°。平移对 dz 什么都不做。
				这是"T 在双曲意义下是刚体运动"最直白的读法。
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

	// 画布上的复平面窗口（上半平面的一段）
	const XL = -2.7, XR = 2.7, YLO = 0.0, YHI = 3.2;

	// 拖拽允许的范围（保证 γz 也落在窗口里）
	const ZX_MIN = -1.3, ZX_MAX = 1.3;
	const ZY_MIN = 0.45, ZY_MAX = 2.6;

	const PRESETS = {
		S: {a: 0, b: -1, c: 1, d: 0, label: "S：反演"},
		P: {a: 3, b: 1, c: 2, d: 1, label: "一般 γ（c=2）"},
		T: {a: 1, b: 1, c: 0, d: 1, label: "T：平移"},
	};

	const SEG_LEN = 0.30;          // 小段在纸上的欧氏长度
	const ANG1 = 0.52;             // 第一条小段的方向（弧度）
	const ANG2 = 0.52 + Math.PI / 3;   // 第二条，夹角 60°

	export default {
		name: "Ampliwist",

		data () {
			return {
				preset: "S",
				zx: 0.7,
				zy: 0.9,
				k: 4,
				dragging: false,
			};
		},

		computed: {
			presetList () {
				return Object.entries(PRESETS).map(([name, p]) => ({
					name,
					label: p.label,
				}));
			},
			g () {
				return PRESETS[this.preset];
			},
			cd () {
				// c·z + d
				const {c, d} = this.g;
				return {
					re: c * this.zx + d,
					im: c * this.zy,
				};
			},
			absCd () {
				return Math.hypot(this.cd.re, this.cd.im);
			},
			scale () {
				return 1 / (this.absCd * this.absCd);
			},
			rotDeg () {
				return -2 * Math.atan2(this.cd.im, this.cd.re) * 180 / Math.PI;
			},
			gz () {
				// γz = (az+b)/(cz+d)
				const {a, b} = this.g;
				const numRe = a * this.zx + b;
				const numIm = a * this.zy;
				const den = this.absCd * this.absCd;
				return {
					re: (numRe * this.cd.re + numIm * this.cd.im) / den,
					im: (numIm * this.cd.re - numRe * this.cd.im) / den,
				};
			},
			gzx () {
				return this.gz.re;
			},
			gzy () {
				return this.gz.im;
			},
			microFactor () {
				// (dz)^{k/2} ↦ (dz)^{k/2}(cz+d)^{-k}
				return Math.pow(this.absCd, -this.k);
			},
			funcFactor () {
				return Math.pow(this.absCd, this.k);
			},
			angleDeg () {
				return 60;
			},
		},

		watch: {
			preset () {
				this.buildField();
				this.draw();
			},
			k () {
				this.draw();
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
			setPreset (name) {
				this.preset = name;
			},
			onK (e) {
				this.k = parseInt(e.target.value, 10);
			},

			initCanvas () {
				const canvas = this.$refs.canvas;

				this.ctx = canvas.getContext("2d");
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

					this.buildField();
					this.draw();
				};

				fit();
				this.observer = new ResizeObserver(fit);
				this.observer.observe(this.$refs.stage);
			},

			// ── 坐标变换 ────────────────────────────────────────
			// x、y 每单位用同样多像素。否则单位圆会画成椭圆、i 不在圆上，
			// 图上标称的夹角也不是真角度。
			metrics () {
				const canvas = this.$refs.canvas;
				const dpr = Math.min(window.devicePixelRatio || 1, 2);
				const W = canvas.width / dpr;
				const H = canvas.height / dpr;

				// 底部留 150px：刻度数字 + 轴下说明 + 左下角那段免责说明，
				// 三者各占一条，互不遮挡。原先只留 104px，说明白块会盖住 -2 那个
				// 刻度和轴下那行字。
				const L = 58, R = W - 26, T = 46, B = H - 150;
				const pw = Math.max(10, R - L);
				const ph = Math.max(10, B - T);

				const s = Math.min(pw / (XR - XL), ph / (YHI - YLO));
				const ox = L + (pw - (XR - XL) * s) / 2;
				const oy = B - (ph - (YHI - YLO) * s) / 2;

				return {
					W, H, s, ox, oy,
					plotL: ox,
					plotR: ox + (XR - XL) * s,
					plotT: oy - (YHI - YLO) * s,
					plotB: oy,
				};
			},
			xOf (x, m) {
				return m.ox + (x - XL) * m.s;
			},
			yOf (y, m) {
				return m.oy - (y - YLO) * m.s;
			},
			invX (px, m) {
				return XL + (px - m.ox) / m.s;
			},
			invY (py, m) {
				return YLO + (m.oy - py) / m.s;
			},

			// ── 背景：|cz+d|^{-2} 的场 ─────────────────────────
			buildField () {
				const canvas = this.$refs.canvas;

				if (!canvas || !canvas.width)
					return;

				const m = this.metrics();
				const dpr = Math.min(window.devicePixelRatio || 1, 2);
				const FW = Math.max(2, Math.ceil((m.plotR - m.plotL) / 3));
				const FH = Math.max(2, Math.ceil((m.plotB - m.plotT) / 3));

				const fc = document.createElement("canvas");
				fc.width = FW;
				fc.height = FH;

				const fx = fc.getContext("2d");
				const img = fx.createImageData(FW, FH);
				const {c, d} = this.g;

				for (let py = 0; py < FH; py++) {
					const y = YHI - (py / (FH - 1)) * (YHI - YLO);

					for (let px = 0; px < FW; px++) {
						const x = XL + (px / (FW - 1)) * (XR - XL);
						const re = c * x + d;
						const im = c * y;
						const mod2 = re * re + im * im;
						const v = 1 / Math.max(mod2, 1e-9);

						// log10(v) ∈ [-2, 2] 映射到 蓝 → 白 → 橙
						let t = (Math.log10(v) + 2) / 4;
						t = Math.max(0, Math.min(1, t));

						let r, g2, b;

						if (t < 0.5) {
							const u = t / 0.5;
							r = 212 + (250 - 212) * u;
							g2 = 226 + (250 - 226) * u;
							b = 244 + (252 - 244) * u;
						} else {
							const u = (t - 0.5) / 0.5;
							r = 250 + (253 - 250) * u;
							g2 = 250 + (228 - 250) * u;
							b = 252 + (197 - 252) * u;
						}

						const o = (py * FW + px) * 4;
						img.data[o] = r;
						img.data[o + 1] = g2;
						img.data[o + 2] = b;
						img.data[o + 3] = 255;
					}
				}

				fx.putImageData(img, 0, 0);

				this.field = fc;
				this.fieldDpr = dpr;
			},

			// ── 主绘制 ─────────────────────────────────────────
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

				// 场
				if (this.field)
					ctx.drawImage(this.field, m.plotL, m.plotT,
						m.plotR - m.plotL, m.plotB - m.plotT);

				const y0 = this.yOf(0, m);

				// 网格：横竖每单位一条
				ctx.strokeStyle = "rgba(150,160,172,0.22)";
				ctx.lineWidth = 1;

				for (let xx = -2; xx <= 2; xx++) {
					const px = this.xOf(xx, m);
					ctx.beginPath();
					ctx.moveTo(px, m.plotT);
					ctx.lineTo(px, y0);
					ctx.stroke();
				}

				for (let yy = 1; yy <= 3; yy++) {
					const py = this.yOf(yy, m);
					ctx.beginPath();
					ctx.moveTo(m.plotL, py);
					ctx.lineTo(m.plotR, py);
					ctx.stroke();
				}

				// ── 坐标轴与刻度 ────────────────────────────
				ctx.strokeStyle = "#8a949e";
				ctx.lineWidth = 1.3;

				// 横轴（实轴）
				ctx.beginPath();
				ctx.moveTo(m.plotL, y0);
				ctx.lineTo(m.plotR, y0);
				ctx.stroke();

				// 纵轴
				ctx.beginPath();
				ctx.moveTo(m.plotL, m.plotT);
				ctx.lineTo(m.plotL, y0);
				ctx.stroke();

				ctx.font = "11px 'Noto Sans CJK SC', sans-serif";
				ctx.fillStyle = "#5a6068";

				// 横轴刻度
				ctx.textAlign = "center";
				ctx.textBaseline = "top";

				for (let xx = -2; xx <= 2; xx++) {
					const px = this.xOf(xx, m);

					ctx.beginPath();
					ctx.moveTo(px, y0);
					ctx.lineTo(px, y0 + 5);
					ctx.strokeStyle = "#8a949e";
					ctx.lineWidth = 1.1;
					ctx.stroke();

					ctx.fillStyle = "#5a6068";
					ctx.fillText(String(xx), px, y0 + 9);
				}

				// 纵轴刻度
				ctx.textAlign = "right";
				ctx.textBaseline = "middle";

				for (let yy = 1; yy <= 3; yy++) {
					const py = this.yOf(yy, m);

					ctx.beginPath();
					ctx.moveTo(m.plotL - 5, py);
					ctx.lineTo(m.plotL, py);
					ctx.strokeStyle = "#8a949e";
					ctx.lineWidth = 1.1;
					ctx.stroke();

					ctx.fillStyle = "#5a6068";
					ctx.fillText(String(yy), m.plotL - 9, py);
				}

				// 轴名
				ctx.fillStyle = GREY;
				ctx.textAlign = "right";
				ctx.textBaseline = "top";
				ctx.fillText("x", m.plotR - 6, y0 + 9);

				ctx.textAlign = "left";
				ctx.textBaseline = "top";
				ctx.fillText("y", m.plotL + 4, m.plotT + 2);

				// ── 单位圆（双曲几何的参照物）──────────────
				const c0 = this.xOf(0, m);
				const r1 = this.xOf(1, m) - this.xOf(0, m);

				ctx.beginPath();
				ctx.arc(c0, y0, r1, Math.PI, 0);
				ctx.setLineDash([5, 4]);
				ctx.strokeStyle = "rgba(110,124,142,0.60)";
				ctx.lineWidth = 1.2;
				ctx.stroke();
				ctx.setLineDash([]);

				// 单位圆标注：放在弧的左上方（约 155° 处），
				// 避开 z 处的 ×倍数 读数和 γz 两个标签
				ctx.setLineDash([]);
				ctx.font = "10.5px 'Noto Sans CJK SC', sans-serif";
				ctx.fillStyle = "rgba(90,104,120,0.85)";
				ctx.textAlign = "right";
				ctx.textBaseline = "middle";
				ctx.fillText("单位圆 |z| = 1",
					c0 - r1 * 0.94, y0 - r1 * 0.34);

				// ── 两个点与它们的小段 ──────────────────────
				const zPx = this.xOf(this.zx, m);
				const zPy = this.yOf(this.zy, m);
				const gPx = this.xOf(this.gz.re, m);
				const gPy = this.yOf(this.gz.im, m);

				// 从 z 到 γz 的连线
				ctx.beginPath();
				ctx.moveTo(zPx, zPy);
				ctx.lineTo(gPx, gPy);
				ctx.strokeStyle = "rgba(120,132,148,0.45)";
				ctx.lineWidth = 1.1;
				ctx.setLineDash([3, 4]);
				ctx.stroke();
				ctx.setLineDash([]);

				// 两条小段
				const unitX = m.plotR - m.plotL;
				const unitY = m.plotB - m.plotT;
				const sx = unitX / (XR - XL);
				const sy = unitY / (YHI - YLO);

				const drawVee = (px, py, len, ang1, ang2, color) => {
					for (const a of [ang1, ang2]) {
						ctx.beginPath();
						ctx.moveTo(px, py);
						ctx.lineTo(px + len * sx * Math.cos(a),
							py - len * sy * Math.sin(a));
						ctx.strokeStyle = color;
						ctx.lineWidth = 2.6;
						ctx.lineCap = "round";
						ctx.stroke();
					}
				};

				const rot = -2 * Math.atan2(this.cd.im, this.cd.re);
				const imgLen = SEG_LEN * this.scale;

				// 橙色：像
				if (imgLen * sx > 3)
					drawVee(gPx, gPy, imgLen, ANG1 + rot, ANG2 + rot, ORANGE);
				else {
					ctx.beginPath();
					ctx.arc(gPx, gPy, 5, 0, Math.PI * 2);
					ctx.strokeStyle = ORANGE;
					ctx.lineWidth = 1.6;
					ctx.stroke();
				}

				// 蓝色：原像
				drawVee(zPx, zPy, SEG_LEN, ANG1, ANG2, BLUE);

				// 夹角弧
				const arcR = 22;
				ctx.beginPath();
				ctx.arc(zPx, zPy, arcR, -ANG2, -ANG1);
				ctx.strokeStyle = INK;
				ctx.lineWidth = 1.1;
				ctx.stroke();

				if (imgLen * sx > 12) {
					ctx.beginPath();
					ctx.arc(gPx, gPy, arcR, -(ANG2 + rot), -(ANG1 + rot));
					ctx.strokeStyle = ORANGE;
					ctx.lineWidth = 1.1;
					ctx.stroke();
				}

				// 点
				ctx.beginPath();
				ctx.arc(zPx, zPy, 5.5, 0, Math.PI * 2);
				ctx.fillStyle = BLUE;
				ctx.fill();

				ctx.beginPath();
				ctx.arc(gPx, gPy, 5.5, 0, Math.PI * 2);
				ctx.fillStyle = ORANGE;
				ctx.fill();

				// 标签
				ctx.font = "13px 'Noto Sans CJK SC', sans-serif";
				ctx.fillStyle = BLUE;
				ctx.textAlign = "left";
				ctx.textBaseline = "bottom";
				ctx.fillText("z", zPx + 8, zPy - 6);

				ctx.fillStyle = ORANGE;
				ctx.fillText("γz", gPx + 8, gPy - 6);

				// 长度读数
				ctx.font = "11.5px 'Noto Sans CJK SC', sans-serif";
				ctx.fillStyle = "#5a6068";
				ctx.textBaseline = "top";
				ctx.fillText(`×${this.scale.toFixed(3)}`, zPx + 10, zPy + 14);

				if (imgLen * sx <= 3)
					ctx.fillText(`（像缩到 ${(imgLen * 100).toFixed(1)}% 不可见）`,
						gPx + 10, gPy + 16);

				// 底部说明
				ctx.fillStyle = GREY;
				ctx.font = "10.5px 'Noto Sans CJK SC', sans-serif";
				ctx.textAlign = "center";
				ctx.textBaseline = "top";
				ctx.fillText("上半平面：横轴是实轴 y = 0，纵轴是高度 y",
					(m.plotL + m.plotR) / 2, y0 + 30);

				// 场读数标尺
				ctx.textAlign = "right";
				ctx.textBaseline = "top";
				ctx.fillStyle = "#b4bcc5";
				ctx.fillText("背景 = |cz+d|^-2（蓝 压缩 / 橙 膨胀）", m.plotR, m.plotT - 30);
			},

			// ── 拖拽 ───────────────────────────────────────────
			onDown (e) {
				this.dragging = true;

				if (e.target.setPointerCapture)
					e.target.setPointerCapture(e.pointerId);

				this.onMove(e);
			},
			onMove (e) {
				if (!this.dragging)
					return;

				const canvas = this.$refs.canvas;
				const rect = canvas.getBoundingClientRect();
				const m = this.metrics();

				const px = e.clientX - rect.left;
				const py = e.clientY - rect.top;

				let x = this.invX(px, m);
				let y = this.invY(py, m);

				x = Math.max(ZX_MIN, Math.min(ZX_MAX, x));
				y = Math.max(ZY_MIN, Math.min(ZY_MAX, y));

				this.zx = x;
				this.zy = y;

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
	.ampliwist {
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
		max-width: 400px;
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

	.presets {
		display: flex;
		gap: 6px;
		margin-bottom: 12px;
	}

	.presets button {
		flex: 1;
		font: inherit;
		font-size: 11.5px;
		cursor: pointer;
		padding: 6px 4px;
		border: 1px solid #d3d8de;
		background: #fff;
		color: #5a6068;
		border-radius: 4px;
		transition: all 0.12s;
	}

	.presets button:hover {
		border-color: #a9b8c8;
		background: #f2f6fa;
	}

	.presets button.on {
		background: #2f6db5;
		border-color: #2f6db5;
		color: #fff;
		font-weight: 600;
	}

	.matrix {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 8px 12px;
		margin-bottom: 12px;
		background: #f7f9fb;
		border-radius: 4px;
		font-variant-numeric: tabular-nums;
	}

	.bracket {
		display: inline-flex;
		flex-direction: column;
		padding: 2px 8px;
		border-left: 1.5px solid #8a949e;
		border-right: 1.5px solid #8a949e;
		border-radius: 2px;
		font-weight: 600;
	}

	.bracket .m {
		line-height: 1.35;
	}

	.det {
		margin-left: auto;
		color: #9aa0a6;
		font-size: 11px;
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

	.cancel {
		padding: 10px 12px;
		margin-bottom: 12px;
		border: 1px solid #e2e7ec;
		border-radius: 4px;
		font-variant-numeric: tabular-nums;
	}

	.cancel .line {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		padding: 2px 0;
		font-size: 12px;
	}

	.cancel .line .k {
		color: #7a828c;
	}

	.cancel .line .v {
		font-weight: 600;
	}

	.cancel .v.blue {
		color: #2f6db5;
	}

	.cancel .v.orange {
		color: #e08a1e;
	}

	.cancel .v.green {
		color: #3a9e6e;
	}

	.cancel .product {
		margin-top: 5px;
		padding-top: 6px;
		border-top: 1px dashed #dfe4ea;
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

	.readout dd.muted b {
		color: #5a6068;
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
