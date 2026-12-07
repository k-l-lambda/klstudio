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
			// ?view=top opens a camera preset directly
			const view = this.$route.query.view;
			if (typeof view === "string" && CAMERA_PRESETS.some(p => p.name === view))
				this.setPreset(view);

			this.observer = new ResizeObserver(() => this.room?.resize(stage.clientWidth, stage.clientHeight));
			this.observer.observe(stage);
			this.room.resize(stage.clientWidth, stage.clientHeight);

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
