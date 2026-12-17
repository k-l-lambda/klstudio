<template>
	<div class="baby-room">
		<div class="stage" ref="stage" @pointerdown.capture="pressControl" @pointermove="dragSeat" @pointerup.capture="releaseControl"
			@pointercancel="cancelControl" @lostpointercapture="cancelControl">
			<canvas ref="canvas"></canvas>
		</div>

		<div class="toolbar">
			<button v-for="p of presets" :key="p.name"
				:class="{active: preset === p.name}"
				@click="setPreset(p.name)"
			>{{p.label}}</button>
			<button class="copy" title="复制当前机位链接（位置、目标、视角、滚转），打开即可复现" @click="copyCamera">复制机位</button>
		</div>

		<div v-if="views.length" class="angles" role="group" aria-label="参考图机位">
			<span>参考图</span>
			<button v-for="(v, i) of views" :key="v.label" :class="{active: angle === i + 1}"
				@click="setAngle(i + 1)"
			>{{i + 1}} {{v.label}}</button>
		</div>
		<a v-else-if="preset === 'kub-drum' || preset === 'rocking-chair'" class="studio-link" :href="`#/baby-room?studio=1&view=${preset}`" target="_blank" rel="noopener">独立展示 · 参考机位 ↗</a>

		<div v-if="showChair" class="chair-tools" :class="{studio: studioModel}">
			<label class="recline">靠背
				<input type="range" :min="back.min" :max="back.max" v-model.number="recline" @input="adjustBack" />
				<output>{{recline}}°</output>
			</label>
			<button :class="{active: rocking}" :aria-pressed="rocking" @click="toggleRocking">{{rocking ? "停止摇摆" : "开始摇摆"}}</button>
			<button @click="foldBar">{{!attached ? "装上拱架" : folded ? "竖起拱架" : "放下拱架"}}</button>
		</div>

		<div class="toast" v-if="toast">{{toast}}</div>

		<div v-if="(physicsReady && !showChair) || studioModel === 'kub-drum'" class="play-tools" :class="{studio: studioModel}">
			<button class="power" :aria-pressed="powered" :class="{active: powered}" @click="togglePower">
				<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round">
					<path d="M8 1.5V8M4.3 3.9a5.9 5.9 0 1 0 7.4 0" />
				</svg>
				{{studioModel ? '鼓面灯光' : '乐手鼓'}} · {{powered ? '关机' : '开机'}}
			</button>
			<button v-if="physicsReady" @click="resetModels">物件复位</button>
		</div>
		<div v-if="showChair && !studioModel" class="hint">拖动座椅摇摆 · 拖动空白旋转视角</div>
		<div v-else-if="physicsReady" class="hint">拖动物件施力 · 松手抛出 · 拖动空白旋转视角</div>
		<div v-else-if="!views.length" class="hint">拖动旋转 · 滚轮缩放 · 右键平移</div>
	</div>
</template>

<script lang="ts">
	import {defineComponent, markRaw} from "vue";
	import {RoomScene, CAMERA_PRESETS, DRUM_POSITION, CHAIR_POSITION} from "../babyRoom/roomScene";
	import {createTigerSofa} from "../babyRoom/models/tigerSofa";
	import {createKubDrum} from "../babyRoom/models/kubDrum";
	import {RockingChair} from "../babyRoom/models/rockingChair";
	import {BACK} from "../babyRoom/chairDimensions";
	import {ROCKER_VIEWS} from "../babyRoom/rockerViews";
	import {KUB_DRUM_VIEWS} from "../babyRoom/kubDrumViews";


	export default defineComponent({
		name: "baby-room",

		data () {
			return {
				presets: CAMERA_PRESETS.filter(p => p.name !== "play" || this.$route.query.studio !== "1"),
				physicsReady: false,
				powered: false,
				press: null as {id: number, x: number, y: number, angle: number, axis: {x: number, y: number} | null} | null,
				preset: "door",
				studioModel: "",
				rocking: false,
				back: BACK,
				recline: BACK.neutral,
				folded: false,
				attached: true,
				angle: 0,
				room: null as RoomScene | null,
				observer: null as ResizeObserver | null,
				toast: "",
				toastTimer: 0,
			};
		},

		computed: {
			views () {
				return this.studioModel === "rocking-chair" ? ROCKER_VIEWS : this.studioModel === "kub-drum" ? KUB_DRUM_VIEWS : [];
			},

			showChair (): boolean {
				return this.studioModel === "rocking-chair" || this.preset === "rocking-chair";
			},
		},

		mounted () {
			const canvas = this.$refs.canvas as HTMLCanvasElement;
			const stage = this.$refs.stage as HTMLElement;

			this.room = markRaw(new RoomScene(canvas));
			const query = this.$route.query;
			// ?studio=1: the models alone on a neutral studio floor, at the origin (for model review)
			const studio = query.studio === "1";
			if (studio) {
				this.room.setStudio(true);
				this.studioModel = query.model === "rocking-chair" || query.model === "kub-drum" ? query.model : "sofa";
			}
			else {
				this.room.addModel(createTigerSofa(), {position: [-1.15, 0, -0.95], rotationY: 0.55});
				this.room.addModel(createKubDrum(), {position: DRUM_POSITION, rotationY: 0.1});
				this.room.addModel(new RockingChair(), {position: CHAIR_POSITION, rotationY: -0.14});
				this.room.enablePhysics().then(() => {
					if (this.room)
						this.physicsReady = true;
				}).catch(error => {
					console.error("Baby Room physics", error);
					if (this.room)
						this.showToast("物理模拟加载失败，仍可浏览场景");
				});
			}

			// ?view=top opens a camera preset; ?cam=x,y,z,tx,ty,tz[,fov[,roll]] sets the camera exactly
			this.room.resize(stage.clientWidth, stage.clientHeight);
			const view = query.view;
			this.setPreset(typeof view === "string" && this.presets.some(p => p.name === view)
				? view : studio ? this.studioModel : "door");
			if (typeof query.cam === "string") {
				if (this.room.chair) {
					this.folded = query.fold === "1";
					this.attached = query.fold !== "off";
					const swing = Number(query.swing);
					this.room.chair.pose(Math.abs(swing) <= 14 ? swing : 0, this.folded, this.attached);
				}
				const c = query.cam.split(",").map(Number);
				if (c.length >= 6 && c.every(Number.isFinite))
					this.room.setCamera([c[0], c[1], c[2]], [c[3], c[4], c[5]], c[6], c.length > 7 ? c[7] : 0);
			}
			else if (this.views.length && typeof query.angle === "string")
				this.setAngle(Number(query.angle));

			if (this.room.chair && typeof query.recline === "string") {
				const degrees = Number(query.recline);
				if (degrees >= BACK.min && degrees <= BACK.max) {
					this.recline = degrees;
					this.adjustBack();
				}
			}

			window.addEventListener("blur", this.cancelControl);
			this.room.controls.addEventListener("start", this.clearAngle);
			this.observer = new ResizeObserver(() => {
				this.room?.resize(stage.clientWidth, stage.clientHeight);
				if (this.angle)
					this.setAngle(this.angle);
			});
			this.observer.observe(stage);

			// for debugging in the console
			(window as any).babyRoom = this.room;
		},

		beforeUnmount () {
			clearTimeout(this.toastTimer);
			this.observer?.disconnect();
			window.removeEventListener("blur", this.cancelControl);
			this.room?.controls.removeEventListener("start", this.clearAngle);
			this.room?.dispose();
			this.room = null;
			if ((window as any).babyRoom)
				delete (window as any).babyRoom;
		},

		methods: {
			pressControl (event: PointerEvent): void {
				if (!event.isPrimary || event.button !== 0 || !this.room?.controls.enabled)
					return;
				const hit = this.room.pickControl(event);
				if (!hit)
					return;
				if (hit !== "power") {
					this.clearAngle();
					this.room.chair?.grab();
				}
				// Claim the gesture before OrbitControls or the rigid body grab.
				event.stopPropagation();
				(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
				this.press = {
					id: event.pointerId, x: event.clientX, y: event.clientY,
					axis: hit === "power" ? null : hit, angle: this.room.chair?.pivot.rotation.x ?? 0,
				};
				this.room.controls.enabled = false;
			},

			dragSeat (event: PointerEvent): void {
				const start = this.press;
				if (!start?.axis || start.id !== event.pointerId)
					return;
				this.room?.chair?.drag(start.angle + (event.clientX - start.x) * start.axis.x + (event.clientY - start.y) * start.axis.y);
				this.room?.requestRender();
			},

			cancelControl (event: PointerEvent | Event): void {
				if (!this.press || ("pointerId" in event && this.press.id !== event.pointerId))
					return;
				if (this.press.axis) {
					this.room?.chair?.release();
					this.room?.requestRender();
				}
				this.press = null;
				if (this.room)
					this.room.controls.enabled = true;
			},

			releaseControl (event: PointerEvent): void {
				const press = this.press;
				if (press?.id !== event.pointerId)
					return;
				this.cancelControl(event);
				if (!press.axis && Math.hypot(event.clientX - press.x, event.clientY - press.y) < 9)
					this.togglePower();
			},

			togglePower (): void {
				this.powered = !this.powered;
				this.room?.setDrumPower(this.powered);
			},

			adjustBack (): void {
				this.clearAngle();
				this.room?.chair?.setRecline(this.recline);
				this.room?.requestRender();
			},

			toggleRocking (): void {
				this.clearAngle();
				this.rocking = !this.rocking;
				this.room?.chair?.setRunning(this.rocking);
				this.room?.requestRender();
			},

			foldBar (): void {
				this.clearAngle();
				this.folded = this.attached && !this.folded;
				this.attached = true;
				this.room?.chair?.fold(this.folded);
				this.room?.requestRender();
			},

			resetModels (): void {
				this.rocking = this.folded = false;
				this.attached = true;
				this.powered = false;
				this.recline = BACK.neutral;
				this.room?.resetModels();
				this.setPreset("play");
			},

			clearAngle (): void {
				this.angle = 0;
			},

			setAngle (angle: number): void {
				const view = this.views[angle - 1];
				if (!view || !this.room)
					return;
				this.angle = angle;
				this.preset = this.studioModel;
				if (this.room.chair) {
					this.rocking = false;
					const pose = ROCKER_VIEWS[angle - 1];
					this.folded = !!pose.folded;
					this.attached = pose.attached !== false;
					this.recline = pose.recline;
					this.room.chair.setRecline(this.recline);
					this.room.chair.pose(pose.swing, this.folded, this.attached);
				}
				// Preserve the reference's horizontal framing on narrower displays.
				const scale = Math.max(1, view.aspect / this.room.camera.aspect);
				const fov = Math.atan(Math.tan(view.fov * Math.PI / 360) * scale) * 360 / Math.PI;
				this.room.setCamera(view.position, view.target, fov, view.roll);
			},

			setPreset (name: string): void {
				this.clearAngle();
				this.toast = "";
				this.preset = name;
				if (this.room && this.studioModel) {
					const model = name === "sofa" || name === "kub-drum" || name === "rocking-chair" ? name : this.studioModel;
					if (model !== this.studioModel || !this.room.models.children.length) {
						this.powered = this.rocking = this.folded = false;
						this.attached = true;
						this.recline = BACK.neutral;
						this.room.clearModels();
						this.room.addModel(model === "rocking-chair" ? new RockingChair() : model === "kub-drum" ? createKubDrum() : createTigerSofa());
						this.studioModel = model;
					}
				}
				this.room?.setPreset(name);
			},

			// a link that reopens this exact view: the page's other query parameters (studio=1 …)
			// plus cam=x,y,z,tx,ty,tz,fov[,roll]
			cameraLink (): string {
				const {position, target, fov, roll} = this.room!.getCamera();
				const n = (x: number, d: number) => String(Number(x.toFixed(d)));
				const values = [...position, ...target].map(x => n(x, 4)).concat(n(fov, 3));
				if (roll)
					values.push(n(roll, 3));
				const query = {...this.$route.query, cam: values.join(","), view: !this.studioModel && this.showChair ? "rocking-chair" : undefined, angle: undefined,
					model: this.views.length ? this.studioModel : undefined,
					recline: this.room?.chair && this.recline !== BACK.neutral ? String(this.recline) : undefined,
					fold: !this.attached ? "off" : this.folded ? "1" : undefined,
					swing: this.room?.chair?.pivot.rotation.x ? n(this.room.chair.pivot.rotation.x * 180 / Math.PI, 3) : undefined};
				const href = this.$router.resolve({path: this.$route.path, query}).href;
				return location.origin + location.pathname + href;
			},

			async copyCamera (): Promise<void> {
				if (!this.room)
					return;
				const link = this.cameraLink();
				let ok = false;
				try {
					await navigator.clipboard.writeText(link);
					ok = true;
				}
				catch (e) {
					// no async clipboard (plain http on a LAN address): fall back to a selection copy
					const area = document.createElement("textarea");
					area.value = link;
					area.style.position = "fixed";
					area.style.opacity = "0";
					document.body.appendChild(area);
					area.select();
					ok = document.execCommand("copy");
					area.remove();
				}
				if (!ok)
					window.prompt("复制机位链接：", link);
				this.showToast(ok ? `已复制机位：${link.slice(link.indexOf("cam="))}` : "无法写入剪贴板，请手动复制");
			},

			showToast (text: string): void {
				this.toast = text;
				clearTimeout(this.toastTimer);
				this.toastTimer = window.setTimeout(() => (this.toast = ""), 2500);
			},
		},
	});
</script>

<style scoped>
	.baby-room
	{
		position: relative;
		width: 100%;
		height: 100vh;
		overflow: hidden;
		background: #f3eee7;
	}

	.stage, .stage canvas
	{
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
	}

	.stage canvas { touch-action: none; }

	.play-tools, .chair-tools
	{
		position: absolute;
		left: 12px;
		bottom: 38px;
		display: flex;
		gap: 6px;
	}

	.play-tools.studio { bottom: 12px; }
	.chair-tools { flex-wrap: wrap; align-items: center; }
	.chair-tools.studio { bottom: 12px; }
	.recline {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 5px 10px;
		border: 1px solid #c9b9a6;
		border-radius: 16px;
		background: rgba(255, 255, 255, 0.92);
		color: #5a4a3a;
		font-size: 13px;
	}
	.recline input { margin: 0; width: 112px; accent-color: #557373; }
	.recline output { min-width: 32px; font-variant-numeric: tabular-nums; }
	@media (max-width: 1070px) {
		.chair-tools.studio { bottom: 54px; }
	}
	@media (max-width: 660px) {
		.chair-tools { right: 12px; bottom: 76px; justify-content: center; }
		.recline input { width: 96px; }
	}

	.chair-tools button.active { color: white; background: #557373; border-color: #557373; }
	.play-tools .power { display: flex; align-items: center; gap: 5px; }
	.play-tools .power.active { color: white; background: #076b70; border-color: #076b70; }

	@media (max-width: 660px)
	{
		.play-tools.studio { bottom: 82px; }
		.chair-tools.studio { bottom: 90px; }
		.play-tools button, .chair-tools button, a.studio-link { padding: 5px 7px; font-size: 12px; }
	}

	@media (max-width: 370px)
	{
		.baby-room .studio-link { bottom: 78px; }
	}

	.toolbar
	{
		position: absolute;
		top: 12px;
		right: 12px;
		display: flex;
		gap: 6px;
	}

	.angles, .studio-link
	{
		position: absolute;
		bottom: 38px;
		right: 12px;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		flex-wrap: wrap;
		max-width: calc(100% - 24px);
		gap: 4px;
		color: #715d4b;
		font-size: 12px;
	}

	.angles { bottom: 12px; }
	.angles span { margin-right: 4px; }
	.studio-link { text-decoration: none; }

	.toolbar button, .angles button, .play-tools button, .chair-tools button, .studio-link
	{
		padding: 4px 12px;
		border: 1px solid #c9b9a6;
		border-radius: 14px;
		background: rgba(255, 255, 255, 0.85);
		color: #5a4a3a;
		font-size: 13px;
		cursor: pointer;
	}

	.toolbar button.active, .angles button.active, .chair-tools button.active
	{
		background: #8a6a4a;
		border-color: #8a6a4a;
		color: white;
	}

	.toolbar button.copy
	{
		margin-left: 6px;
	}

	@media (max-width: 700px)
	{
		.toolbar { gap: 3px; right: 6px; left: 42px; flex-wrap: wrap; justify-content: flex-end; }
		.toolbar button, .angles button { padding: 5px; font-size: 12px; }
		.angles span { display: none; }
		.angles { justify-content: center; }
		.toolbar button.copy { margin-left: 0; }
	}

	.toast
	{
		position: absolute;
		bottom: 120px;
		right: 12px;
		max-width: calc(100% - 24px);
		padding: 6px 12px;
		border-radius: 8px;
		background: rgba(60, 48, 38, 0.85);
		color: white;
		font-size: 12px;
		word-break: break-all;
		pointer-events: none;
	}

	.hint
	{
		position: absolute;
		bottom: 10px;
		right: 12px;
		font-size: 12px;
		color: #8a7a6a;
		pointer-events: none;
	}
</style>
