<template>
	<div class="modular-surface">
		<div class="stage" ref="stage">
			<canvas ref="canvas"></canvas>

			<div class="disclaimer">
				<strong>示意</strong>
				三维空间装不下曲率处处 −1 的完整曲面（希尔伯特定理）。这里的形状必然被扭曲：它讲得清哪条边粘到哪条边，不能用来量长度和角度。
			</div>

			<div class="cusp-note" v-show="t > 1.6">
				顶端是截断 —— 真正的尖点在无穷远
			</div>

			<div class="legend">
				<span class="swatch t"></span>T: 左右两条竖边互换
				<span class="swatch s"></span>S: 底弧对折，i 不动
				<span class="dot i"></span>i（锥角 π）
				<span class="dot r"></span>ρ（锥角 2π/3）
			</div>
		</div>

		<aside class="panel">
			<h2>把 F 的三条边粘起来</h2>

			<p class="lead">
				基本域 <em>F</em> = { |x| ≤ ½, |z| ≥ 1 } 有三条边。左右两条被 T 互换，底部圆弧被 S 对折。粘完之后没有边界，也没有洞。
			</p>

			<div class="stages">
				<button
					v-for="(label, i) of STAGE_LABELS"
					:key="i"
					:class="{active: step === i, done: step > i}"
					@click="goTo(i)"
				>{{ label }}</button>
			</div>

			<label class="scrub">
				<input type="range" min="0" max="3" step="0.005" :value="t" @input="onScrub">
			</label>

			<table class="ledger">
				<caption>面积账本（拓扑侧）</caption>
				<tbody>
					<tr v-for="row of LEDGER" :key="row[0]">
						<th>{{ row[0] }}</th>
						<td>{{ row[1] }}</td>
					</tr>
				</tbody>
			</table>

			<p class="check">
				直接积分同一块区域，得 <em>π</em>/3 ≈ 1.0472；拓扑侧得 <em>−2πχ</em> = <em>π</em>/3。两条路撞在一起。
			</p>

			<p class="aside">
				顺带一个可以手算的数：底弧在曲面上的像是从 i 到 ρ 的测地线段，长为 ln √3 ≈ 0.5493。
			</p>
		</aside>
	</div>
</template>

<script>
	import * as THREE from "three";
	import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";



	// ── 曲面参数 ──────────────────────────────────────────────
	// 顶点由 (x, s) 生成：x ∈ [-1/2, 1/2] 是 F 的横坐标，s ≥ 0 是相对底弧的高度。
	const N_U = 150;
	const N_V = 90;
	const S_TOP = 3.2;			// 尖点方向的截断高度（真正的尖点在无穷远）
	const FOLD_W = 0.30;			// 折边随高度松开的快慢
	const HORN_K = 1.05;			// 漏斗半径随高度收缩的速率
	const WRAP_GAIN = 1.35;			// 卷成筒后横截面放大，只为好看（示意）
	const WRAP_COMPRESS = 0.55;		// 同上，纵向压缩
	const MIN_WRAP = 0.0015;

	const SCENE_SCALE = 0.62;
	const CAMERA_RADIUS = 6.4;

	const COL_BLUE = "#2f6db5";
	const COL_ORANGE = "#e08a1e";
	const COL_RED = "#c8423b";
	const COL_GOLD = "#c99a2e";
	const COL_GREY = "#9aa0a6";
	const COL_FACE = "#7ea6d2";



	const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
	const smooth = v => {
		const x = clamp01(v);
		return x * x * (3 - 2 * x);
	};

	const rimY = x => Math.sqrt(Math.max(0, 1 - x * x));



	/**
	 * F 的坐标 → 三维位置。四个阶段共用这一个映射，只靠 t 的三段插值过渡，
	 * 所以粘合过程里每一点都是从 F 连续搬过去的，不是两套形状做淡入淡出。
	 *
	 *  t ∈ [0,1] 卷成筒：横截面从直线 (a→0) 弯成半径 1/(2πa) 的圆
	 *  t ∈ [1,2] 折底弧：x 与 −x 在 s=0 处重合（k=1），向上迅速松开
	 *  t ∈ [2,3] 拉出漏斗：横截面半径随 s 指数收缩，纵向压缩
	 */
	function surfacePoint (x, s, t, target) {
		const wrap = smooth(t);
		const fold = smooth(t - 1);
		const horn = smooth(t - 2);

		const a = MIN_WRAP + (1 - MIN_WRAP) * wrap;
		const alpha = 2 * Math.PI * a * x;
		const rr = 1 / (2 * Math.PI * a);

		let px = rr * Math.sin(alpha);
		const pz = rr * (1 - Math.cos(alpha));

		// 折：x 与 −x 合拢。k 在 s=0 处恰好为 1，向上按 FOLD_W 衰减。
		const k = fold * Math.exp(-s / FOLD_W);
		px = (1 - k) * px + k * Math.abs(px);

		// 留一圈小口：顶上不是尖点，是截断（真正的尖点在无穷远）
		const rho = Math.max(0.075, 1 - horn * (1 - Math.exp(-HORN_K * s)));

		// 卷成筒后横截面只剩纸面宽度的 1/π，细得看不清；这里放大横向、压低纵向。
		// 两个因子都随 wrap 平滑进入，平面阶段的 F 保持原比例。
		const gain = 1 + WRAP_GAIN * wrap;
		const py = (rimY(x) + s) * (1 - WRAP_COMPRESS * wrap);

		return target.set(px * rho * gain, py, pz * rho * gain);
	}



	export default {
		name: "ModularSurface",


		data () {
			return {
				t: 0,
				step: 0,
				STAGE_LABELS: ["平面上的 F", "卷成筒（T）", "折底弧（S）", "拉出漏斗（尖点）"],
				LEDGER: [
					["亏格 g", "0"],
					["尖点 n", "1"],
					["锥点 m₁（在 i）", "2 → 锥角 π"],
					["锥点 m₂（在 ρ）", "3 → 锥角 2π/3"],
					["χ = 2 − 2g − n − Σ(1 − 1/mᵢ)", "−1/6"],
					["Area = −2πχ", "π/3 ≈ 1.0472"],
				],
			};
		},


		mounted () {
			this.initScene();
			this.buildSurface();
			this.buildEdges();
			this.buildMarkers();

			this.updateGeometry(this.initialStage());
			this.observeResize();
		},


		beforeDestroy () {
			cancelAnimationFrame(this.tweenFrame);
			if (this.observer)
				this.observer.disconnect();

			if (this.controls)
				this.controls.dispose();

			if (this.renderer)
				this.renderer.dispose();

		},


		methods: {
			// ── 场景 ────────────────────────────────────────────
			initScene () {
				const canvas = this.$refs.canvas;

				this.renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
				this.renderer.setClearColor(0xffffff, 0);
				this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

				this.scene = new THREE.Scene();

				this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
				this.camera.position.set(-CAMERA_RADIUS * 0.30, CAMERA_RADIUS * 0.52, -CAMERA_RADIUS * 0.80);

				this.controls = new OrbitControls(this.camera, canvas);
				this.controls.target.set(0, 0, 0);
				this.controls.enableDamping = false;
				this.controls.minDistance = 2.6;
				this.controls.maxDistance = 18;
				this.controls.addEventListener("change", () => this.requestRender());

				const hemi = new THREE.HemisphereLight(0xffffff, 0x8a9bb0, 0.62);
				this.scene.add(hemi);

				const key = new THREE.DirectionalLight(0xffffff, 1.08);
				key.position.set(4, 7, 6);
				this.scene.add(key);

				const fill = new THREE.DirectionalLight(0xffffff, 0.34);
				fill.position.set(-5, 2, -4);
				this.scene.add(fill);

				this.root = new THREE.Group();
				this.root.scale.setScalar(SCENE_SCALE);
				this.scene.add(this.root);

				this.onCanvasPointer = () => canvas.focus();
			},


			buildSurface () {
				const count = (N_U + 1) * (N_V + 1);

				this.positions = new Float32Array(count * 3);
				this.gridX = new Float32Array(N_U + 1);
				this.gridS = new Float32Array(N_V + 1);

				for (let i = 0; i <= N_U; ++i)
					this.gridX[i] = -0.5 + i / N_U;

				for (let j = 0; j <= N_V; ++j) {
					// 靠近底弧密一点，折边的过渡才不会被网格吃掉
					this.gridS[j] = S_TOP * (j / N_V) ** 1.45;
				}

				const indices = [];
				for (let j = 0; j < N_V; ++j) {
					for (let i = 0; i < N_U; ++i) {
						const a = j * (N_U + 1) + i;
						const b = a + 1;
						const c = a + N_U + 1;
						const d = c + 1;
						indices.push(a, c, b, b, c, d);
					}
				}

				const geometry = new THREE.BufferGeometry();
				geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
				geometry.setIndex(indices);
				geometry.computeVertexNormals();

				const material = new THREE.MeshStandardMaterial({
					color: COL_FACE,
					roughness: 0.82,
					metalness: 0.02,
					side: THREE.DoubleSide,
					flatShading: false,
				});

				this.mesh = new THREE.Mesh(geometry, material);
				this.meshGeometry = geometry;
				this.root.add(this.mesh);
			},


			buildEdges () {
				this.edgeLines = [];

				const makeLine = (color, radius) => {
					const material = new THREE.MeshBasicMaterial({color});
					const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
					this.root.add(mesh);
					this.edgeLines.push({mesh, color, radius});
					return mesh;
				};

				// 左右竖边（T 配对）与底弧（S 配对）
				this.edgeLeft = makeLine(COL_BLUE, 0.008);
				this.edgeRight = makeLine(COL_BLUE, 0.008);
				this.edgeBottom = makeLine(COL_ORANGE, 0.010);
				this.edgeTop = makeLine(COL_GREY, 0.005);
			},


			buildMarkers () {
				this.markers = [];

				const makeMarker = (color, size) => {
					const mesh = new THREE.Mesh(
						new THREE.SphereGeometry(size, 16, 12),
						new THREE.MeshBasicMaterial({color, depthTest: false}),
					);
					mesh.renderOrder = 9;
					this.root.add(mesh);
					this.markers.push(mesh);
					return mesh;
				};

				// i 在 x=0；ρ 在 x=±1/2，卷成筒之前它们是两个不同的点
				this.markerI = makeMarker(COL_RED, 0.022);
				this.markerR1 = makeMarker(COL_GOLD, 0.020);
				this.markerR2 = makeMarker(COL_GOLD, 0.020);

				this.labelI = this.makeLabelSprite("i", COL_RED);
				this.labelR1 = this.makeLabelSprite("ρ", COL_GOLD);
				this.labelR2 = this.makeLabelSprite("ρ", COL_GOLD);
			},


			makeLabelSprite (text, color) {
				const size = 128;
				const canvas = document.createElement("canvas");
				canvas.width = canvas.height = size;

				const ctx = canvas.getContext("2d");
				ctx.font = "600 76px 'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', serif";
				ctx.textAlign = "center";
				ctx.textBaseline = "middle";
				ctx.fillStyle = color;
				ctx.fillText(text, size / 2, size / 2 + 6);

				const texture = new THREE.CanvasTexture(canvas);
				texture.minFilter = THREE.LinearFilter;

				const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
					map: texture,
					transparent: true,
					depthTest: false,
					depthWrite: false,
				}));
				sprite.renderOrder = 10;
				sprite.scale.setScalar(0.30);
				this.root.add(sprite);
				return sprite;
			},


			// ── 顶点更新 ────────────────────────────────────────
			updateGeometry (t) {
				this.t = t;

				const positions = this.positions;
				const x = this.gridX;
				const s = this.gridS;
				const p = new THREE.Vector3();

				let index = 0;
				for (let j = 0; j <= N_V; ++j) {
					for (let i = 0; i <= N_U; ++i) {
						surfacePoint(x[i], s[j], t, p);
						positions[index++] = p.x;
						positions[index++] = p.y;
						positions[index++] = p.z;
					}
				}

				this.meshGeometry.attributes.position.needsUpdate = true;
				this.meshGeometry.computeVertexNormals();
				this.meshGeometry.computeBoundingSphere();

				this.updateEdges(t);
				this.updateMarkers(t);
				this.centerRoot();

				this.step = Math.round(t);
				this.fitCamera();
				this.requestRender();
			},


			updateEdges (t) {
				const rim = [];
				for (let i = 0; i <= N_U; ++i)
					rim.push(surfacePoint(this.gridX[i], 0, t, new THREE.Vector3()));


				const left = [];
				const right = [];
				for (let j = 0; j <= N_V; ++j) {
					left.push(surfacePoint(-0.5, this.gridS[j], t, new THREE.Vector3()));
					right.push(surfacePoint(0.5, this.gridS[j], t, new THREE.Vector3()));
				}

				const top = [];
				for (let i = 0; i <= N_U; ++i)
					top.push(surfacePoint(this.gridX[i], S_TOP, t, new THREE.Vector3()));

				this.setTube(this.edgeLeft, left, 0.008);
				this.setTube(this.edgeRight, right, 0.008);
				this.setTube(this.edgeBottom, rim, 0.011);
				this.setTube(this.edgeTop, top, 0.005);
			},


			setTube (mesh, points, radius) {
				const curve = new THREE.CatmullRomCurve3(points);
				const geometry = new THREE.TubeGeometry(curve, Math.min(points.length * 2, 240), radius, 8, false);

				mesh.geometry.dispose();
				mesh.geometry = geometry;
			},


			updateMarkers (t) {
				const pI = surfacePoint(0, 0, t, new THREE.Vector3());
				const pR1 = surfacePoint(-0.5, 0, t, new THREE.Vector3());
				const pR2 = surfacePoint(0.5, 0, t, new THREE.Vector3());

				this.markerI.position.copy(pI);
				this.markerR1.position.copy(pR1);
				this.markerR2.position.copy(pR2);

				this.labelI.position.copy(pI).add(new THREE.Vector3(0, 0.10, 0));
				this.labelR1.position.copy(pR1).add(new THREE.Vector3(-0.02, -0.10, 0));
				this.labelR2.position.copy(pR2).add(new THREE.Vector3(0.02, -0.10, 0));

				// ρ 的两个副本卷到位之后重合，只留一个标签
				const merged = pR1.distanceTo(pR2) < 0.02;
				this.labelR2.visible = !merged;
			},


			centerRoot () {
				if (!this.meshGeometry.boundingSphere)
					return;


				const sphere = this.meshGeometry.boundingSphere;
				// root 带缩放，位移也得跟着缩放，否则曲面会偏出取景框
				const scale = this.root.scale.x;
				this.root.position.set(-sphere.center.x * scale, -sphere.center.y * scale, -sphere.center.z * scale);
			},


			fitCamera () {
				const sphere = this.meshGeometry && this.meshGeometry.boundingSphere;
				if (!sphere || !this.camera)
					return;

				const radius = Math.max(sphere.radius * this.root.scale.x, 0.25);
				const fov = this.camera.fov * Math.PI / 180;
				const vertical = radius / Math.sin(fov / 2);

				const horizontalFov = 2 * Math.atan(Math.tan(fov / 2) * (this.camera.aspect || 1));
				const horizontal = radius / Math.sin(horizontalFov / 2);

				const distance = Math.max(vertical, horizontal) * 1.12;
				const dir = this.camera.position.clone().sub(this.controls.target).normalize();

				this.camera.position.copy(this.controls.target).addScaledVector(dir, distance);
				this.controls.update();
			},


			initialStage () {
				const raw = parseFloat(new URLSearchParams(window.location.search).get("t"));
				return Number.isFinite(raw) ? Math.min(3, Math.max(0, raw)) : 0;
			},


			// ── 渲染 ────────────────────────────────────────────
			requestRender () {
				if (this.renderPending)
					return;


				this.renderPending = true;
				requestAnimationFrame(() => {
					this.renderPending = false;
					this.render();
				});
			},


			render () {
				if (!this.renderer)
					return;


				this.renderer.render(this.scene, this.camera);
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

				this.fitCamera();
				this.requestRender();
			},


			// ── 阶段控制 ────────────────────────────────────────
			onScrub (event) {
				cancelAnimationFrame(this.tweenFrame);
				this.updateGeometry(parseFloat(event.target.value));
			},


			goTo (target) {
				cancelAnimationFrame(this.tweenFrame);

				const start = this.t;
				const delta = target - start;
				if (Math.abs(delta) < 1e-4)
					return;


				const duration = 520 + Math.abs(delta) * 180;
				const t0 = performance.now();

				const tick = () => {
					const progress = clamp01((performance.now() - t0) / duration);
					this.updateGeometry(start + delta * smooth(progress));

					if (progress < 1)
						this.tweenFrame = requestAnimationFrame(tick);

				};

				this.tweenFrame = requestAnimationFrame(tick);
			},
		},
	};
</script>

<style scoped>
.modular-surface {
	display: flex;
	width: 100%;
	height: 100vh;
	background: #fbfcfd;
	color: #33363b;
	font-family: 'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
	overflow: hidden;
}

.stage {
	position: relative;
	flex: 1 1 auto;
	min-width: 0;
	height: 100%;
}

.stage canvas {
	display: block;
	width: 100%;
	height: 100%;
	cursor: grab;
}

.stage canvas:active {
	cursor: grabbing;
}

.disclaimer {
	position: absolute;
	left: 12px;
	right: 12px;
	bottom: 10px;
	padding: 6px 10px;
	font-size: 11.5px;
	line-height: 1.5;
	color: #55575c;
	background: rgba(255, 255, 255, .82);
	border-left: 3px solid #c8423b;
	border-radius: 2px;
	pointer-events: none;
}

.disclaimer strong {
	color: #c8423b;
	margin-right: 6px;
	letter-spacing: .1em;
}

.cusp-note {
	position: absolute;
	right: 12px;
	bottom: 52px;
	padding: 5px 9px;
	font-size: 11.5px;
	color: #6b7079;
	background: rgba(255, 255, 255, .82);
	border-right: 3px solid #9aa0a6;
	border-radius: 2px;
	pointer-events: none;
}

.legend {
	position: absolute;
	left: 12px;
	top: 10px;
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 4px 12px;
	max-width: calc(100% - 24px);
	padding: 6px 10px;
	font-size: 11.5px;
	color: #55575c;
	background: rgba(255, 255, 255, .78);
	border-radius: 2px;
	pointer-events: none;
}

.swatch {
	display: inline-block;
	width: 14px;
	height: 3px;
	margin-right: 4px;
	border-radius: 2px;
	vertical-align: middle;
}

.swatch.t {
	background: #2f6db5;
}

.swatch.s {
	background: #e08a1e;
}

.dot {
	display: inline-block;
	width: 7px;
	height: 7px;
	margin-right: 4px;
	border-radius: 50%;
	vertical-align: middle;
}

.dot.i {
	background: #c8423b;
}

.dot.r {
	background: #c99a2e;
}

.panel {
	flex: 0 0 306px;
	box-sizing: border-box;
	padding: 16px 16px 20px;
	overflow-y: auto;
	background: #fff;
	border-left: 1px solid #e6e9ee;
}

.panel h2 {
	margin: 0 0 8px;
	font-size: 15px;
	font-weight: 600;
	letter-spacing: .02em;
}

.panel .lead {
	margin: 0 0 12px;
	font-size: 12.5px;
	line-height: 1.65;
	color: #55575c;
}

.stages {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 6px;
	margin-bottom: 10px;
}

.stages button {
	padding: 6px 4px;
	font-family: inherit;
	font-size: 11.5px;
	color: #55575c;
	background: #f4f6f9;
	border: 1px solid #e2e6ec;
	border-radius: 3px;
	cursor: pointer;
	transition: background .15s, color .15s, border-color .15s;
}

.stages button:hover {
	background: #eef3f9;
}

.stages button.done {
	color: #2f6db5;
	border-color: #cddcee;
}

.stages button.active {
	color: #fff;
	background: #2f6db5;
	border-color: #2f6db5;
}

.scrub {
	display: block;
	margin: 0 0 14px;
}

.scrub input {
	width: 100%;
	accent-color: #2f6db5;
}

.ledger {
	width: 100%;
	border-collapse: collapse;
	font-size: 11.5px;
	table-layout: fixed;
}

.ledger caption {
	padding-bottom: 6px;
	font-size: 11.5px;
	color: #9aa0a6;
	text-align: left;
	letter-spacing: .08em;
}

.ledger th,
.ledger td {
	padding: 4px 0;
	border-top: 1px solid #eef0f3;
	text-align: left;
	font-weight: 400;
	vertical-align: top;
}

.ledger th {
	width: 62%;
	color: #55575c;
	line-height: 1.45;
}

.ledger td {
	color: #33363b;
	font-variant-numeric: tabular-nums;
	text-align: right;
}

.check {
	margin: 12px 0 0;
	padding: 8px 10px;
	font-size: 12px;
	line-height: 1.6;
	color: #2f6db5;
	background: #eef3f9;
	border-radius: 3px;
}

.aside {
	margin: 10px 0 0;
	font-size: 11.5px;
	line-height: 1.6;
	color: #7a7f86;
}

.panel em {
	font-style: normal;
	color: #33363b;
	font-weight: 600;
}

@media (max-width: 720px) {
	.modular-surface {
		flex-direction: column;
		height: auto;
	}

	.stage {
		flex: 0 0 58vh;
		height: 58vh;
	}

	.panel {
		flex: 1 1 auto;
		border-left: none;
		border-top: 1px solid #e6e9ee;
	}
}
</style>
