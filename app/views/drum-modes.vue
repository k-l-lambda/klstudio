<template>
	<div class="drum-modes">
		<div class="stage" ref="stage">
			<canvas ref="canvas"></canvas>

			<div class="disclaimer">
				<strong>数值精确</strong>
				这是一面<b>平直圆鼓</b>（半径 1 的圆盘，边界固定）。频率取自 λ(m,n) = j(m,n)²——Bessel 零点平方，可以逐个核对。它演示的是 Kac 的问题本身，不是模曲面。模曲面的度量在三维里画不出来。
			</div>

			<div class="hint">点击盘面任意处敲击 · 单击某个模式单独试听</div>
		</div>

		<aside class="panel">
			<h2>听出一面鼓</h2>

			<p class="lead">
				鼓膜的每个驻波模式有它自己的频率。Kac 问的是：<em>只给你这些频率，能不能还原鼓的形状？</em>
			</p>

			<div class="actions">
				<button class="strike" @click="strike">敲一下</button>
				<button :disabled="!hasContext" @click="toggleMute">
					{{ muted ? "打开声音" : "静音" }}
				</button>
			</div>

			<label class="scrub">
				<span class="scrub-label">同时发声的模式数：{{ activeCount }}</span>
				<input
					type="range"
					min="1"
					:max="modes.length"
					step="1"
					:value="activeCount"
					@input="onCountInput"
				/>
			</label>

			<label class="scrub">
				<span class="scrub-label">衰减：{{ decay.toFixed(2) }} 秒</span>
				<input type="range" min="0.4" max="4" step="0.1" :value="decay" @input="onDecayInput" />
			</label>

			<div class="grid">
				<button
					v-for="(m, i) in modes"
					:key="i"
					class="mode"
					:class="{on: i < activeCount, playing: i === ringing}"
					:title="`(m,n)=(${m.m},${m.n})  J 零点 ${m.zero.toFixed(3)}`"
					@click="solo(i)"
				>
					<span class="idx">{{ i + 1 }}</span>
					<span class="bar" :style="{height: barHeight(m) + 'px'}"></span>
					<span class="hz">{{ m.ratio.toFixed(2) }}</span>
				</button>
			</div>

			<dl class="readout">
				<dt>谱的形状</dt>
				<dd>
					<span class="muted">离散（有间隙）</span>
					→ 每个频率都能单独听出来
				</dd>

				<dt>听得出什么</dt>
				<dd>
					最低频率 → 面积；<br />
					频率的<b>间隔分布</b> → 测地线长度
				</dd>

				<dt>听不出什么</dt>
				<dd class="warn">形状本身。等谱不等距的鼓存在（Gordon–Webb–Wolpert, 1992）</dd>
			</dl>

			<p class="aside">
				这里的"频率比"就是半径 1 的圆盘上 Dirichlet 问题的前 12 个特征值，全部按最低者归一化。注意相邻比值并不成交整数倍（1.00, 2.54, 4.56, 5.27…）——<b>圆鼓不是谐波列</b>，这正是它和一根弦的关键区别。
			</p>
		</aside>
	</div>
</template>

<script>
	// 平直圆鼓（半径 1 的圆盘，Dirichlet 边界）的特征值：
	// λ_{m,n} = j_{m,n}²，j_{m,n} 是 m 阶 Bessel 函数 J_m 的第 n 个正零点。
	// 下面 12 个值由 scipy.special.jn_zeros 精确算出后按 λ 排序。
	const MODE_ZEROS = [
		[0, 1, 2.404826], [1, 1, 3.831706], [2, 1, 5.135622],
		[0, 2, 5.520078], [3, 1, 6.380162], [1, 2, 7.015587],
		[4, 1, 7.588342], [2, 2, 8.417244], [0, 3, 8.653728],
		[5, 1, 8.771484], [3, 2, 9.761023], [1, 3, 10.173468],
	];

	const LAM0 = MODE_ZEROS[0][2] ** 2;
	const MODE_RATIOS = MODE_ZEROS.map(z => (z[2] ** 2) / LAM0);

	// 把比值映射到可听频率：最低音 A3 ≈ 220 Hz
	const BASE_HZ = 220;

	// 整数阶 Bessel 函数 J_m(x) 的级数展开。m ≤ 5、x ≤ 11 时十几项就收敛到双精度。
	function besselJ (m, x) {
		const half = x / 2;
		let term = 1;
		for (let i = 1; i <= m; i++)
			term *= half / i;          // (x/2)^m / m!

		let sum = term;
		let k = 0;

		while (Math.abs(term) > 1e-18 * Math.abs(sum) && k < 200) {
			k += 1;
			term *= -(half * half) / (k * (k + m));
			sum += term;
		}

		return sum;
	}

	const NOTE_NAMES = ["A", "A♯", "B", "C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯"];
	function hzToNote (hz) {
		const semis = Math.round(12 * Math.log2(hz / 440));
		const idx = ((semis % 12) + 12 + 9) % 12;
		const octave = 4 + Math.floor((semis + 9) / 12);

		return NOTE_NAMES[idx] + octave;
	}

	export default {
		name: "DrumModes",

		data () {
			return {
				modes: MODE_RATIOS.map((r, i) => ({
					ratio: r,
					hz: BASE_HZ * r,
					note: hzToNote(BASE_HZ * r),
					m: MODE_ZEROS[i][0],
					n: MODE_ZEROS[i][1],
					zero: MODE_ZEROS[i][2],
					index: i,
				})),
				activeCount: 6,
				currentMode: 0,
				decay: 1.6,
				muted: false,
				hasContext: false,
				ringing: -1,
			};
		},

		mounted () {
			this.initScene();
			this.observeResize();
		},

		beforeDestroy () {
			if (this.observer)
				this.observer.disconnect();

			if (this.controls)
				this.controls.dispose();

			if (this.renderer)
				this.renderer.dispose();

			if (this.audio)
				this.audio.close();
		},

		methods: {
			// ── 音频 ─────────────────────────────────────────────
			// AudioContext 必须在用户手势里创建，否则被浏览器挂起。
			ensureAudio () {
				if (this.audio)
					return true;

				const Ctx = window.AudioContext || window.webkitAudioContext;

				if (!Ctx)
					return false;

				this.audio = new Ctx();
				this.hasContext = true;

				return true;
			},

			strike () {
				if (!this.ensureAudio() || this.muted)
					return;

				if (this.audio.state === "suspended")
					this.audio.resume();

				const now = this.audio.currentTime;
				const dur = this.decay;

				this.modes.slice(0, this.activeCount).forEach((m, i) => {
					const osc = this.audio.createOscillator();
					const gain = this.audio.createGain();

					// 每个模式的初始音量略有差别，避免听起来像单音
					const amp = 0.16 / (1 + i * 0.34);

					osc.type = "sine";
					osc.frequency.value = m.hz;

					gain.gain.setValueAtTime(0.0001, now);
					gain.gain.exponentialRampToValueAtTime(amp, now + 0.012);
					gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

					osc.connect(gain).connect(this.audio.destination);
					osc.start(now);
					osc.stop(now + dur + 0.05);
				});

				this.$nextTick(() => this.animateStrike(dur));
			},

			solo (i) {
				// 单击某个模式：只发这一个音，用来听"频率是有间隙的"
				if (!this.ensureAudio() || this.muted)
					return;

				if (this.audio.state === "suspended")
					this.audio.resume();

				const now = this.audio.currentTime;
				const m = this.modes[i];
				const osc = this.audio.createOscillator();
				const gain = this.audio.createGain();

				osc.type = "sine";
				osc.frequency.value = m.hz;
				gain.gain.setValueAtTime(0.0001, now);
				gain.gain.exponentialRampToValueAtTime(0.15, now + 0.012);
				gain.gain.exponentialRampToValueAtTime(0.0001, now + this.decay);
				osc.connect(gain).connect(this.audio.destination);
				osc.start(now);
				osc.stop(now + this.decay + 0.05);

				this.ringing = i;
				this.currentMode = i;
				this.drawStatic(0, i);
				setTimeout(() => {
					if (this.ringing === i)
						this.ringing = -1;
				}, this.decay * 1000);
			},

			toggleMute () {
				this.muted = !this.muted;

				if (this.muted && this.audio)
					this.audio.suspend();
				else if (this.audio)
					this.audio.resume();
			},

			onCountInput (e) {
				this.activeCount = parseInt(e.target.value, 10);
			},
			onDecayInput (e) {
				this.decay = parseFloat(e.target.value);
			},
			barHeight (m) {
				return Math.max(6, Math.round(46 / m.ratio));
			},

			// ── 画面 ─────────────────────────────────────────────
			initScene () {
				const canvas = this.$refs.canvas;

				this.ctx = canvas.getContext("2d");
				this.drawStatic(0, this.currentMode);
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

					this.drawStatic(0, this.currentMode);
				};

				fit();
				this.observer = new ResizeObserver(fit);
				this.observer.observe(this.$refs.stage);
			},

			// 画平直圆鼓的第 idx 个模态：颜色 = 位移方向与大小
			drawStatic (pulse, activeIdx) {
				const canvas = this.$refs.canvas;
				const ctx = this.ctx;

				if (!ctx)
					return;

				const dpr = Math.min(window.devicePixelRatio || 1, 2);
				const W = canvas.width / dpr;
				const H = canvas.height / dpr;
				const cx = W / 2;
				const cy = H / 2;
				const Rmax = Math.min(W, H) * 0.40;

				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, W, H);
				ctx.fillStyle = "#fbfcfd";
				ctx.fillRect(0, 0, W, H);

				// 当前要画的模式（没有则画最低模态作为静态底图）
				const idx = Number.isFinite(activeIdx) ? activeIdx : 0;
				const [m, n, j] = MODE_ZEROS[idx];

				// 鼓面：把模态函数铺成颜色。
				// 圆盘上 Dirichlet 特征函数 ∝ J_m(j·r)·cos(mθ)，r∈[0,1]，边界处为零。
				// 用离屏 ImageData 逐像素算，分辨率按画布缩放。
				const size = Math.round(Rmax * 2);
				const off = document.createElement("canvas");
				off.width = size;
				off.height = size;
				const octx = off.getContext("2d");
				const img = octx.createImageData(size, size);

				// 预取 Bessel 函数值表（避免逐像素调库）
				const NB = 512;
				const bessel = new Float64Array(NB + 1);
				for (let i = 0; i <= NB; i++) {
					const x = j * i / NB;
					bessel[i] = Math.abs(besselJ(m, x));
				}

				let peak = 0;
				const vals = new Float32Array(size * size);
				for (let py = 0; py < size; py++) {
					const yy = (py / (size - 1)) * 2 - 1;
					for (let px = 0; px < size; px++) {
						const xx = (px / (size - 1)) * 2 - 1;
						const rr = Math.sqrt(xx * xx + yy * yy);
						const k = py * size + px;

						if (rr > 1) {
							vals[k] = NaN;          // 盘外
							continue;
						}

						const th = Math.atan2(yy, xx);
						const bi = Math.min(NB, Math.round(rr * NB));
						const v = bessel[bi] * Math.cos(m * th);

						vals[k] = v;
						if (Math.abs(v) > peak)
							peak = Math.abs(v);
					}
				}

				// 着色：正值蓝、负值橙，零处接近白。负模取绝对值归一。
				peak = peak || 1;
				for (let k = 0; k < vals.length; k++) {
					const v = vals[k];
					const o = k * 4;
					if (Number.isNaN(v)) {
						img.data[o + 3] = 0;
						continue;
					}

					const t = v / peak;                       // [-1, 1]
					const a = Math.min(1, Math.abs(t) * 1.5);

					if (t >= 0) {
						img.data[o] = Math.round(255 - (255 - 47) * a);
						img.data[o + 1] = Math.round(255 - (255 - 109) * a);
						img.data[o + 2] = Math.round(255 - (255 - 181) * a);
					} else {
						img.data[o] = Math.round(255 - (255 - 224) * a);
						img.data[o + 1] = Math.round(255 - (255 - 138) * a);
						img.data[o + 2] = Math.round(255 - (255 - 30) * a);
					}

					img.data[o + 3] = 255;
				}

				octx.putImageData(img, 0, 0);
				ctx.drawImage(off, cx - Rmax, cy - Rmax);

				// 边界圆：Dirichlet 条件，鼓边固定不动
				ctx.beginPath();
				ctx.arc(cx, cy, Rmax, 0, Math.PI * 2);
				ctx.strokeStyle = "#33363b";
				ctx.lineWidth = 1.8;
				ctx.stroke();

				// 敲击时叠加一圈涟漪
				if (pulse > 0) {
					ctx.beginPath();
					ctx.arc(cx, cy, Rmax * (1 - pulse) * 0.95 + 3, 0, Math.PI * 2);
					ctx.strokeStyle = `rgba(224,138,30,${(pulse * 0.85).toFixed(3)})`;
					ctx.lineWidth = 3;
					ctx.stroke();
				}

				ctx.fillStyle = "#33363b";
				ctx.font = "13px 'Noto Sans CJK SC', sans-serif";
				ctx.textAlign = "center";

				const ratio = (MODE_ZEROS[idx][2] ** 2 / LAM0);
				ctx.fillText(
					`模式 (m,n) = (${m},${n})　λ/λ₁ = ${ratio.toFixed(3)}`,
					cx, cy + Rmax + 26
				);

				ctx.fillStyle = "#9aa0a6";
				ctx.font = "11.5px 'Noto Sans CJK SC', sans-serif";
				ctx.fillText("边界固定 · 蓝 = 正向，橙 = 反向", cx, cy + Rmax + 44);
			},

			animateStrike (dur) {
				const t0 = performance.now();

				const step = () => {
					const t = (performance.now() - t0) / (dur * 1000);

					if (t >= 1) {
						this.drawStatic(0);

						return;
					}

					this.drawStatic(1 - t);
					requestAnimationFrame(step);
				};

				step();
			},
		},
	};
</script>

<style scoped>
	.drum-modes {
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
		cursor: crosshair;
	}

	.disclaimer {
		position: absolute;
		left: 14px;
		bottom: 12px;
		max-width: 430px;
		padding: 8px 12px;
		background: rgba(255, 255, 255, 0.86);
		border-left: 3px solid #c8423b;
		font-size: 11.5px;
		line-height: 1.55;
		color: #5a6068;
	}

	.disclaimer strong {
		color: #c8423b;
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
		margin: 0 0 14px;
		color: #5a6068;
	}

	.lead em {
		font-style: normal;
		color: #2f6db5;
		font-weight: 600;
	}

	.actions {
		display: flex;
		gap: 8px;
		margin-bottom: 14px;
	}

	button {
		font: inherit;
		cursor: pointer;
		border: 1px solid #d3d8de;
		background: #fff;
		color: #33363b;
		border-radius: 4px;
		padding: 7px 12px;
		transition: background 0.12s, border-color 0.12s;
	}

	button:hover:not(:disabled) {
		background: #f2f6fa;
		border-color: #a9b8c8;
	}

	button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	button.strike {
		flex: 1;
		background: #2f6db5;
		border-color: #2f6db5;
		color: #fff;
		font-weight: 600;
	}

	button.strike:hover {
		background: #285e９e;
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

	.grid {
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		gap: 4px;
		align-items: end;
		margin: 10px 0 14px;
	}

	.mode {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		gap: 3px;
		padding: 5px 2px;
		border: 1px solid #e2e7ec;
		border-radius: 3px;
		background: #f7f9fb;
		height: 78px;
	}

	.mode .idx {
		font-size: 9px;
		color: #b4bcc5;
	}

	.mode .bar {
		width: 9px;
		background: #d3d8de;
		border-radius: 1px;
		transition: background 0.15s;
	}

	.mode .hz {
		font-size: 8.5px;
		color: #9aa0a6;
	}

	.mode.on .bar {
		background: #2f6db5;
	}

	.mode.on .hz {
		color: #2f6db5;
	}

	.mode.playing {
		border-color: #e08a1e;
		background: #fdf5ea;
	}

	.mode.playing .bar {
		background: #e08a1e;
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
		margin-top: 7px;
	}

	.readout dt:first-child {
		margin-top: 0;
	}

	.readout dd {
		margin: 2px 0 0;
		color: #33363b;
	}

	.readout dd.warn {
		color: #c8423b;
	}

	.muted {
		color: #9aa0a6;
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
