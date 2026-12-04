<template>
	<div class="twist-band">
		<div class="stage" ref="stage">
			<canvas ref="canvas"></canvas>

			<div class="disclaimer">
				<strong>模型示意</strong>
				纸带不是模曲面上的真实纤维束。这一页只断言一件事：绕一圈扭 k 次时，k 的奇偶决定带子有没有"另一面"。
			</div>

			<div class="hint">
				拖动旋转，滚轮缩放
			</div>
		</div>

		<aside class="panel">
			<h2>绕一圈，扭 k 次</h2>

			<p class="lead">
				把一条纸带的两端粘起来。直接粘，得到圆筒；一端扭半圈再粘，得到莫比乌斯带。区别只有一个：<em>扭了没有</em>。
			</p>

			<label class="scrub">
				<span class="scrub-label">k = {{ k }}</span>
				<input
					type="range"
					min="1"
					max="12"
					step="1"
					:value="k"
					:disabled="cut !== 'none'"
					@input="onKInput"
				/>
			</label>

			<div class="verdict" :class="{odd: k % 2 === 1, even: k % 2 === 0}">
				{{ k % 2 === 1 ? "一个面（不可定向）" : "两个面（可定向）" }}
			</div>

			<div class="actions">
				<button :disabled="playing || cut !== 'none'" @click="playLap">
					{{ playing ? "走圈中…" : "让点走一圈" }}
				</button>
				<button :disabled="cut !== 'none'" @click="doCut">沿中线剪一刀</button>
				<button v-if="cut !== 'none'" @click="reset">复原</button>
			</div>

			<dl class="readout">
				<dt>走一圈之后</dt>
				<dd>
					<span v-if="!lapDone" class="muted">—</span>
					<span v-else :class="k % 2 === 1 ? 'warn' : 'ok'">
						{{ k % 2 === 1 ? "落在另一侧（翻面）" : "回到同一侧" }}
					</span>
				</dd>

				<dt>起点 / 终点所在面</dt>
				<dd>
					<span class="swatch front"></span>正面
					<span class="arrow">→</span>
					<span class="swatch" :class="k % 2 === 1 ? 'back' : 'front'"></span>
					{{ k % 2 === 1 ? "背面" : "正面" }}
				</dd>

				<dt v-if="cut !== 'none'">剪开之后</dt>
				<dd v-if="cut !== 'none'">
					{{ cut === "one" ? "一条带子，长度加倍" : "两条带子，互不相连" }}
				</dd>
			</dl>

			<p class="aside">
				颜色是证据：带面两侧用深浅两色区分。k 为奇数时，同一侧的色带绕行一圈会接到另一侧去——这就是那个 (−1)^k。
			</p>
		</aside>
	</div>
</template>

<script>
	import * as THREE from "three";
	import {OrbitControls} from "three/examples/jsm/controls/OrbitControls";

	const R = 1.0;          // 底圆半径
	const W = 0.17;         // 半宽
	const N_U = 220;
	const TAU = Math.PI * 2;

	const BLUE = 0x2f6db5;
	const LIGHT = 0xdbe6f3;
	const ORANGE = 0xe08a1e;

	// 带面参数化：u 绕行、v 横跨，φ = k·u/2 是扭转角
	function bandPoint (u, v, k, radius) {
		const phi = k * u / 2;
		const rr = radius + v * Math.cos(phi);

		return new THREE.Vector3(rr * Math.cos(u), v * Math.sin(phi), rr * Math.sin(u));
	}


	export default {
		name: "TwistBand",

		data () {
			return {
				k: 1,
				playing: false,
				lapDone: false,
				cut: "none",       // none | one | two
			};
		},

		mounted () {
			this.initScene();
			this.initialFromQuery();
			this.buildBand();
			this.buildMarkers();

			if (this.pendingCut)
				this.doCut();

			this.observeResize();
		},

		beforeDestroy () {
			cancelAnimationFrame(this.lapFrame);
			if (this.observer)
				this.observer.disconnect();

			if (this.controls)
				this.controls.dispose();

			if (this.renderer)
				this.renderer.dispose();

		},

		methods: {
			// 深链：?k=3 直接打开某个扭数，?cut=1 直接看剪开的结果
			initialFromQuery () {
				const q = new URLSearchParams(window.location.search);
				const kk = parseInt(q.get("k"), 10);

				if (Number.isFinite(kk))
					this.k = Math.min(12, Math.max(1, kk));

				this.pendingCut = q.get("cut") === "1";
			},


			// ── 场景 ────────────────────────────────────────────
			initScene () {
				const canvas = this.$refs.canvas;

				this.renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
				this.renderer.setClearColor(0xffffff, 0);
				this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

				this.scene = new THREE.Scene();

				this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
				this.camera.position.set(0.15, 1.75, 2.65);

				this.controls = new OrbitControls(this.camera, canvas);
				this.controls.target.set(0, 0, 0);
				this.controls.enableDamping = false;
				this.controls.minDistance = 1.8;
				this.controls.maxDistance = 9;
				this.controls.addEventListener("change", () => this.requestRender());

				this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9bb0, 0.72));

				const key = new THREE.DirectionalLight(0xffffff, 0.95);
				key.position.set(3, 6, 4);
				this.scene.add(key);

				const fill = new THREE.DirectionalLight(0xffffff, 0.30);
				fill.position.set(-4, -2, -3);
				this.scene.add(fill);

				this.root = new THREE.Group();
				this.scene.add(this.root);

				this.bandGroup = new THREE.Group();
				this.root.add(this.bandGroup);

			},


			// ── 带面 ────────────────────────────────────────────
			// 一条带用四排顶点：−w、0、0、+w。中间两排位置重合，颜色在那里硬切，
			// 正面蓝、背面浅蓝；单网格避免两半在折线处出现缝。
			makeBand (k, w, uFrom, uTo, radiusAt) {
				const nu = N_U;
				const rows = [-w, 0, 0, w];
				const positions = [];
				const colors = [];
				const indices = [];

				const cFront = new THREE.Color(BLUE);
				const cBack = new THREE.Color(LIGHT);
				const rowColor = [cBack, cBack, cFront, cFront];

				for (let i = 0; i <= nu; i++) {
					const u = uFrom + (uTo - uFrom) * i / nu;
					const radius = radiusAt(u);
					rows.forEach((v, j) => {
						const p = bandPoint(u, v, k, radius);
						positions.push(p.x, p.y, p.z);
						colors.push(rowColor[j].r, rowColor[j].g, rowColor[j].b);
					});
				}

				// 中间两排重合，j=1 那一圈是零面积四边形，跳过，否则法线会出 NaN
				for (let i = 0; i < nu; i++) {
					for (const j of [0, 2]) {
						const a = i * 4 + j;
						const b = a + 1;
						const c = a + 4;
						const d = c + 1;
						indices.push(a, c, b, b, c, d);
					}
				}

				const geo = new THREE.BufferGeometry();
				geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
				geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
				geo.setIndex(indices);
				geo.computeVertexNormals();

				const mat = new THREE.MeshStandardMaterial({
					vertexColors: true,
					side: THREE.DoubleSide,
					roughness: 0.72,
					metalness: 0.02,
				});

				return new THREE.Mesh(geo, mat);
			},


			makeEdge (k, w, uFrom, uTo, radiusAt, color) {
				const nu = N_U;
				const pts = [];

				for (let i = 0; i <= nu; i++) {
					const u = uFrom + (uTo - uFrom) * i / nu;
					pts.push(bandPoint(u, w, k, radiusAt(u)));
				}

				const geo = new THREE.BufferGeometry().setFromPoints(pts);
				const mat = new THREE.LineBasicMaterial({color});

				return new THREE.Line(geo, mat);
			},


			buildBand () {
				this.clearBand();

				const k = this.k;

				if (this.cut === "none") {
					const radiusAt = () => R;
					this.bandGroup.add(this.makeBand(k, W, 0, TAU, radiusAt));
					this.bandGroup.add(this.makeEdge(k, W, 0, TAU, radiusAt, 0x1f4f86));
					this.bandGroup.add(this.makeEdge(k, -W, 0, TAU, radiusAt, 0x1f4f86));
					return;
				}

				// 剪开：k 为奇数时两条半带绕成一条（长度加倍），偶数时各自成环
				if (this.cut === "two") {
					for (const dy of [0.13, -0.13]) {
						const radiusAt = () => R;
						const band = this.makeBand(k, W / 2, 0, TAU, radiusAt);
						const edge = this.makeEdge(k, W / 2, 0, TAU, radiusAt, 0x1f4f86);
						band.position.y = dy;
						edge.position.y = dy;
						this.bandGroup.add(band, edge);
					}
					return;
				}

				// 一条：绕两圈，半径缓缓外扩，避免与自身重叠
				const radiusAt = (u) => R + 0.20 * (u / (2 * TAU));
				this.bandGroup.add(this.makeBand(k, W / 2, 0, 2 * TAU, radiusAt));
				this.bandGroup.add(this.makeEdge(k, W / 2, 0, 2 * TAU, radiusAt, 0x1f4f86));

				if (this.camera)
					this.camera.position.set(0.15, 2.1, 3.1);

			},


			clearBand () {
				const kill = (obj) => {
					if (obj.geometry)
						obj.geometry.dispose();

					if (obj.material)
						obj.material.dispose();

				};

				while (this.bandGroup.children.length) {
					const child = this.bandGroup.children.pop();
					child.traverse(kill);
				}

			},


			// ── 会走的点 ────────────────────────────────────────
			buildMarkers () {
				const geo = new THREE.SphereGeometry(0.045, 20, 14);

				this.startDot = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({color: ORANGE}));
				this.moveDot = new THREE.Mesh(
					new THREE.SphereGeometry(0.055, 22, 16),
					new THREE.MeshStandardMaterial({color: ORANGE, emissive: ORANGE, emissiveIntensity: 0.25}),
				);

				this.root.add(this.startDot, this.moveDot);
				this.placeDots(0);
			},


			// u 处的点：v0 固定，落在带面的哪一侧由 cos(φ) 决定
			placeDots (u) {
				const v0 = 0.62 * W;
				const start = bandPoint(0, v0, this.k, R);
				const here = bandPoint(u, v0 * Math.cos(this.k * u / 2), this.k, R);

				this.startDot.position.copy(start);
				this.moveDot.position.copy(here);

				const front = Math.cos(this.k * u / 2) > 0;
				this.moveDot.material.color.setHex(front ? ORANGE : 0x8a5a12);
			},


			playLap () {
				if (this.playing)
					return;

				this.playing = true;
				this.lapDone = false;

				const t0 = performance.now();
				const dur = 3000;

				const tick = (now) => {
					const p = Math.min(1, (now - t0) / dur);
					const e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p);
					this.placeDots(e * TAU);
					this.requestRender();

					if (p < 1) {
						this.lapFrame = requestAnimationFrame(tick);
						return;
					}

					this.placeDots(0);
					this.playing = false;
					this.lapDone = true;
					this.requestRender();
				};

				this.lapFrame = requestAnimationFrame(tick);
			},


			// ── 控件 ────────────────────────────────────────────
			onKInput (e) {
				this.k = parseInt(e.target.value, 10) || 1;
				this.lapDone = false;
				this.buildBand();
				this.placeDots(0);
				this.requestRender();
			},


			doCut () {
				this.cut = this.k % 2 === 1 ? "one" : "two";
				this.lapDone = false;
				this.buildBand();
				this.placeDots(0);
				this.startDot.visible = false;
				this.moveDot.visible = false;
				this.requestRender();
			},


			reset () {
				this.cut = "none";
				this.lapDone = false;
				this.startDot.visible = true;
				this.moveDot.visible = true;
				this.buildBand();
				this.placeDots(0);
				this.requestRender();
			},


			// ── 渲染 ────────────────────────────────────────────
			requestRender () {
				if (this.renderPending)
					return;

				this.renderPending = true;
				requestAnimationFrame(() => {
					this.renderPending = false;
					if (this.renderer)
						this.renderer.render(this.scene, this.camera);

				});
			},


			observeResize () {
				const el = this.$refs.stage;

				this.observer = new ResizeObserver(() => this.resize(el));
				this.observer.observe(el);
				this.resize(el);
			},


			resize (el) {
				const width = Math.max(1, el.clientWidth);
				const height = Math.max(1, el.clientHeight);

				this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
				this.renderer.setSize(width, height, false);
				this.camera.aspect = width / height;
				this.camera.updateProjectionMatrix();
				this.requestRender();
			},
		},
	};
</script>

<style scoped>
	.twist-band {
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
		max-width: 420px;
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
		flex: 0 0 320px;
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
	}
	.scrub {
		display: block;
		margin: 6px 0 4px;
	}
	.scrub-label {
		display: block;
		margin-bottom: 2px;
		font-variant-numeric: tabular-nums;
	}
	.scrub input {
		width: 100%;
	}
	.verdict {
		margin: 2px 0 12px;
		font-weight: 600;
	}
	.verdict.odd {
		color: #e08a1e;
	}
	.verdict.even {
		color: #2f6db5;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-bottom: 14px;
	}
	.actions button {
		padding: 5px 10px;
		border: 1px solid #cfd6de;
		border-radius: 4px;
		background: #fff;
		color: #33363b;
		font-size: 12px;
		cursor: pointer;
	}
	.actions button:disabled {
		color: #b6bcc4;
		cursor: default;
	}
	.readout {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 4px 10px;
		margin: 0 0 14px;
	}
	.readout dt {
		color: #9aa0a6;
	}
	.readout dd {
		margin: 0;
	}
	.muted {
		color: #b6bcc4;
	}
	.warn {
		color: #e08a1e;
	}
	.ok {
		color: #2f6db5;
	}
	.swatch {
		display: inline-block;
		width: 10px;
		height: 10px;
		margin-right: 3px;
		border: 1px solid #cfd6de;
		vertical-align: -1px;
	}
	.swatch.front {
		background: #2f6db5;
	}
	.swatch.back {
		background: #dbe6f3;
	}
	.arrow {
		margin: 0 4px;
		color: #9aa0a6;
	}
	.aside {
		margin: 0;
		color: #7d848d;
		font-size: 11.5px;
	}
</style>
