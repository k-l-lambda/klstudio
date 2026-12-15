<template>
	<div class="baby-room">
		<div class="stage" ref="stage">
			<canvas ref="canvas"></canvas>
		</div>

		<div class="toolbar">
			<button v-for="p of presets" :key="p.name"
				:class="{active: preset === p.name}"
				@click="setPreset(p.name)"
			>{{p.label}}</button>
			<button class="copy" title="复制当前机位链接（位置、目标、视角、滚转），打开即可复现" @click="copyCamera">复制机位</button>
		</div>

		<div class="toast" v-if="toast">{{toast}}</div>

		<div class="hint">拖动旋转 · 滚轮缩放 · 右键平移</div>
	</div>
</template>

<script lang="ts">
	import {defineComponent, markRaw} from "vue";
	import {RoomScene, CAMERA_PRESETS} from "../babyRoom/roomScene";
	import {createTigerSofa} from "../babyRoom/models/tigerSofa";


	export default defineComponent({
		name: "baby-room",

		data () {
			return {
				presets: CAMERA_PRESETS,
				preset: "door",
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
			if (studio)
				this.room.setStudio(true);

			const sofa = createTigerSofa();
			console.log("tiger-sofa", JSON.stringify(sofa.userData));
			this.room.addModel(sofa, studio ? {} : {position: [-1.15, 0, -0.95], rotationY: 0.55});

			// ?view=top opens a camera preset; ?cam=x,y,z,tx,ty,tz[,fov[,roll]] sets the camera exactly
			this.room.resize(stage.clientWidth, stage.clientHeight);
			const view = query.view ?? (studio ? "sofa" : "door");
			if (typeof view === "string" && CAMERA_PRESETS.some(p => p.name === view))
				this.setPreset(view);
			if (typeof query.cam === "string") {
				const c = query.cam.split(",").map(Number);
				if (c.length >= 6 && c.every(Number.isFinite))
					this.room.setCamera([c[0], c[1], c[2]], [c[3], c[4], c[5]], c[6], c.length > 7 ? c[7] : 0);
			}

			this.observer = new ResizeObserver(() => this.room?.resize(stage.clientWidth, stage.clientHeight));
			this.observer.observe(stage);

			// for debugging in the console
			(window as any).babyRoom = this.room;
		},

		beforeUnmount () {
			clearTimeout(this.toastTimer);
			this.observer?.disconnect();
			this.room?.dispose();
			this.room = null;
			if ((window as any).babyRoom)
				delete (window as any).babyRoom;
		},

		methods: {
			setPreset (name: string): void {
				this.preset = name;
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
				const query = {...this.$route.query, cam: values.join(",")};
				delete query.view;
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

	.toolbar
	{
		position: absolute;
		top: 12px;
		right: 12px;
		display: flex;
		gap: 6px;
	}

	.toolbar button
	{
		padding: 4px 12px;
		border: 1px solid #c9b9a6;
		border-radius: 14px;
		background: rgba(255, 255, 255, 0.85);
		color: #5a4a3a;
		font-size: 13px;
		cursor: pointer;
	}

	.toolbar button.active
	{
		background: #8a6a4a;
		border-color: #8a6a4a;
		color: white;
	}

	.toolbar button.copy
	{
		margin-left: 6px;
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
