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
		</div>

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
