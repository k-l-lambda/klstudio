<template>
	<div class="baby-room">
		<div class="stage" ref="stage" @pointerdown.capture="pressKey" @pointerup.capture="releaseKey"
			@pointercancel="cancelKey" @lostpointercapture="cancelKey">
			<canvas ref="canvas"></canvas>
		</div>

		<div class="toolbar">
			<button v-for="p of presets" :key="p.name"
				:class="{active: preset === p.name}"
				@click="setPreset(p.name)"
			>{{p.label}}</button>
			<button class="copy" title="复制当前机位链接（位置、目标、视角、滚转），打开即可复现" @click="copyCamera">复制机位</button>
		</div>

		<div v-if="studioModel === 'kub-drum'" class="angles" role="group" aria-label="参考图机位">
			<span>参考图</span>
			<button v-for="(v, i) of drumViews" :key="v.label" :class="{active: angle === i + 1}"
				@click="setAngle(i + 1)"
			>{{i + 1}} {{v.label}}</button>
		</div>
		<a v-else-if="preset === 'kub-drum'" class="studio-link" href="#/baby-room?studio=1&view=kub-drum" target="_blank" rel="noopener">独立展示 · 参考机位 ↗</a>

		<div class="toast" v-if="toast">{{toast}}</div>

		<div v-if="physicsReady || studioModel === 'kub-drum'" class="play-tools" :class="{studio: studioModel}">
			<button class="power" :aria-pressed="powered" :class="{active: powered}" @click="togglePower">
				<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round">
					<path d="M8 1.5V8M4.3 3.9a5.9 5.9 0 1 0 7.4 0" />
				</svg>
				{{studioModel ? '鼓面灯光' : '乐手鼓'}} · {{powered ? '关机' : '开机'}}
			</button>
			<button v-if="physicsReady" @click="resetModels">物件复位</button>
		</div>
		<div v-if="physicsReady" class="hint">拖动物件施力 · 松手抛出 · 拖动空白旋转视角</div>
		<div v-else-if="studioModel !== 'kub-drum'" class="hint">拖动旋转 · 滚轮缩放 · 右键平移</div>
	</div>
</template>

<script lang="ts">
	import {defineComponent, markRaw} from "vue";
	import {RoomScene, CAMERA_PRESETS, DRUM_POSITION} from "../babyRoom/roomScene";
	import {createTigerSofa} from "../babyRoom/models/tigerSofa";
	import {createKubDrum} from "../babyRoom/models/kubDrum";
	import {KUB_DRUM_VIEWS} from "../babyRoom/kubDrumViews";


	export default defineComponent({
		name: "baby-room",

		data () {
			return {
				presets: CAMERA_PRESETS.filter(p => p.name !== "play" || this.$route.query.studio !== "1"),
				physicsReady: false,
				powered: false,
				keyPress: null as {id: number, x: number, y: number} | null,
				preset: "door",
				studioModel: "",
				drumViews: KUB_DRUM_VIEWS,
				angle: 0,
				room: null as RoomScene | null,
				observer: null as ResizeObserver | null,
				toast: "",
				toastTimer: 0,
			};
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
				this.studioModel = query.model === "kub-drum" ? "kub-drum" : "sofa";
			}
			else {
				this.room.addModel(createTigerSofa(), {position: [-1.15, 0, -0.95], rotationY: 0.55});
				this.room.addModel(createKubDrum(), {position: DRUM_POSITION, rotationY: 0.1});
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
				const c = query.cam.split(",").map(Number);
				if (c.length >= 6 && c.every(Number.isFinite))
					this.room.setCamera([c[0], c[1], c[2]], [c[3], c[4], c[5]], c[6], c.length > 7 ? c[7] : 0);
			}
			else if (this.studioModel === "kub-drum" && typeof query.angle === "string")
				this.setAngle(Number(query.angle));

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
			this.room?.controls.removeEventListener("start", this.clearAngle);
			this.room?.dispose();
			this.room = null;
			if ((window as any).babyRoom)
				delete (window as any).babyRoom;
		},

		methods: {
			pressKey (event: PointerEvent): void {
				if (!event.isPrimary || event.button !== 0 || !this.room?.controls.enabled || !this.room.hitPowerKey(event))
					return;
				// Capture on the stage before the canvas can start dragging the toy.
				event.stopPropagation();
				(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
				this.keyPress = {id: event.pointerId, x: event.clientX, y: event.clientY};
				this.room.controls.enabled = false;
			},

			cancelKey (event: PointerEvent): void {
				if (this.keyPress?.id !== event.pointerId)
					return;
				this.keyPress = null;
				if (this.room)
					this.room.controls.enabled = true;
			},

			releaseKey (event: PointerEvent): void {
				const press = this.keyPress;
				if (press?.id !== event.pointerId)
					return;
				this.cancelKey(event);
				if (Math.hypot(event.clientX - press.x, event.clientY - press.y) < 9)
					this.togglePower();
			},

			togglePower (): void {
				this.powered = !this.powered;
				this.room?.setDrumPower(this.powered);
			},

			resetModels (): void {
				this.powered = false;
				this.room?.resetModels();
				this.setPreset("play");
			},

			clearAngle (): void {
				this.angle = 0;
			},

			setAngle (angle: number): void {
				const view = this.drumViews[angle - 1];
				if (!view || !this.room)
					return;
				this.angle = angle;
				this.preset = "kub-drum";
				// Preserve the reference's horizontal framing on narrower displays.
				const scale = Math.max(1, view.aspect / this.room.camera.aspect);
				const fov = Math.atan(Math.tan(view.fov * Math.PI / 360) * scale) * 360 / Math.PI;
				this.room.setCamera(view.position, view.target, fov, view.roll);
			},

			setPreset (name: string): void {
				this.clearAngle();
				this.preset = name;
				if (this.room && this.studioModel) {
					const model = name === "sofa" || name === "kub-drum" ? name : this.studioModel;
					if (model !== this.studioModel || !this.room.models.children.length) {
						this.powered = false;
						this.room.clearModels();
						this.room.addModel(model === "kub-drum" ? createKubDrum() : createTigerSofa());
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
				const query = {...this.$route.query, cam: values.join(","), view: undefined, angle: undefined,
					model: this.studioModel === "kub-drum" ? this.studioModel : undefined};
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

	.play-tools
	{
		position: absolute;
		left: 12px;
		bottom: 38px;
		display: flex;
		gap: 6px;
	}

	.play-tools.studio { bottom: 12px; }
	.play-tools .power { display: flex; align-items: center; gap: 5px; }
	.play-tools .power.active { color: white; background: #076b70; border-color: #076b70; }

	@media (max-width: 660px)
	{
		.play-tools.studio { bottom: 82px; }
		.play-tools button, a.studio-link { padding: 5px 7px; font-size: 12px; }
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

	.toolbar button, .angles button, .play-tools button, .studio-link
	{
		padding: 4px 12px;
		border: 1px solid #c9b9a6;
		border-radius: 14px;
		background: rgba(255, 255, 255, 0.85);
		color: #5a4a3a;
		font-size: 13px;
		cursor: pointer;
	}

	.toolbar button.active, .angles button.active
	{
		background: #8a6a4a;
		border-color: #8a6a4a;
		color: white;
	}

	.toolbar button.copy
	{
		margin-left: 6px;
	}

	@media (max-width: 520px)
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
		top: 48px;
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
