<template>
	<div class="baby-room" @pointerleave="leaveRoom">
		<div class="stage" ref="stage" @pointerdown.capture="pressControl" @pointermove="moveControl" @pointerleave="leaveStage" @pointerup.capture="releaseControl"
			@pointercancel="cancelControl" @lostpointercapture="cancelControl">
			<canvas ref="canvas"></canvas>
		</div>

		<div class="panel-actions" @keydown.esc="closePanel">
			<button v-if="powered" class="drum-off power" title="乐手鼓关机" aria-label="乐手鼓关机" @click="togglePower">
				<svg width="19" height="19" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round">
					<path d="M8 1.5V8M4.3 3.9a5.9 5.9 0 1 0 7.4 0" />
				</svg>
			</button>
			<button ref="panelButton" class="panel-toggle" :aria-expanded="String(panelOpen)" aria-controls="room-panel"
				:title="panelOpen ? '收起控制面板' : '展开控制面板'" @click="togglePanel">
				<svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
					<path d="M2 6h4m4 0h8M2 14h9m4 0h3" /><circle cx="8" cy="6" r="2" /><circle cx="13" cy="14" r="2" />
				</svg>
				控制
				<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
					<path :d="panelOpen ? 'M2 8l4-4 4 4' : 'M2 4l4 4 4-4'" />
				</svg>
			</button>
		</div>

		<div id="room-panel" :class="{panel: panelOpen}" @keydown.esc="closePanel">
			<template v-if="panelOpen">
				<section v-for="group of presetGroups" :key="group.title" class="toolbar">
					<h3>{{group.title}}</h3>
					<button v-for="p of group.items" :key="p.name" :class="{active: preset === p.name}" @click="setPreset(p.name)">{{p.label}}</button>
				</section>
				<section v-if="views.length" class="angles">
					<h3>参考图机位</h3>
					<button v-for="(v, i) of views" :key="v.label" :class="{active: angle === i + 1}" @click="setAngle(i + 1)">{{i + 1}} {{v.label}}</button>
				</section>
			</template>
			<section v-if="panelOpen && (!studioModel || studioModel === 'bed')" class="bed-tools">
				<h3>婴儿床</h3>
				<button :aria-pressed="String(railOpen)" @click="toggleRail">{{railOpen ? "合上护栏" : "打开护栏"}}</button>
			</section>
			<section v-if="panelOpen ? hasChair : hud" class="chair-tools" :class="{floating: !panelOpen}"
				:style="!panelOpen && hud ? {left: hud.x + 'px', top: hud.y + 'px'} : {}" aria-label="摇椅控制"
				@pointerenter="keepHud" @pointerleave="leaveHud">
				<h3 v-if="panelOpen">摇椅控制</h3>
				<button class="power" :class="{active: rocking}" :aria-pressed="rocking" @click="toggleRocking">
					<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round">
						<path d="M8 1.5V8M4.3 3.9a5.9 5.9 0 1 0 7.4 0" />
					</svg>
					摇椅 · {{rocking ? "关机" : "开机"}}
				</button>
				<label class="recline">靠背
					<input type="range" :min="back.min" :max="back.max" v-model.number="recline" @input="adjustBack" />
					<output>{{recline}}°</output>
				</label>
				<button @click="foldBar">{{!attached ? "装上拱架" : folded ? "竖起拱架" : "放下拱架"}}</button>
			</section>
			<section v-if="panelOpen && (!studioModel || studioModel === 'peanut-desk')" class="desk-tools">
				<h3>花生桌</h3>
				<label class="desk-extension">
					<input type="checkbox" v-model="desk.extended" @change="adjustDesk" /> 装上延长段
				</label>
				<output>桌高约 {{deskCm}} cm</output>
				<label class="recline">脚套档位
					<input type="range" min="0" :max="lastNotch" v-model.number="desk.notch" @input="adjustDesk" />
					<output>{{desk.notch + 1}} / {{lastNotch + 1}}</output>
				</label>
				<button v-if="physicsReady" class="place-drum" @click="placeDrum">放乐手鼓上桌</button>
			</section>
			<section v-if="panelOpen && (!studioModel || studioModel === 'ekeyboard')" class="keyboard-tools">
				<h3>电子琴</h3>
				<label class="desk-extension"><input type="checkbox" v-model="keyboard.legs" @change="adjustKeyboard" /> 装上琴腿</label>
				<label class="desk-extension"><input type="checkbox" v-model="keyboard.stand" @change="adjustKeyboard" /> 装上谱架</label>
			</section>
			<section v-if="panelOpen" class="tools">
				<h3>工具</h3>
				<button class="copy" title="复制位置、目标、视角与滚转参数" @click="copyCamera">复制机位</button>
				<button v-if="physicsReady" @click="resetModels">物件复位</button>
				<a v-if="!studioModel && viewsForPreset" class="studio-link" :href="`#/baby-room?studio=1&view=${preset}`" target="_blank" rel="noopener">独立展示 · 参考机位 ↗</a>
			</section>
		</div>
		<div class="toast" v-if="toast" role="status">{{toast}}</div>

		<div v-if="preset === 'peekaboo-bear' || studioModel === 'peekaboo-bear'" class="hint">可拖动耳朵和毯子 · 轻触左脚（正面右侧刺绣脚掌）开始或停止躲猫猫</div>
		<div v-else-if="preset === 'bed' || studioModel === 'bed'" class="hint">轻触活动护栏或插槽开合 · 拖动床架移动</div>
		<div v-else-if="preset === 'ekeyboard' || studioModel === 'ekeyboard'" class="hint">轻触琴键、彩色乐器和蓝色按钮 · 控制面板可拆装琴腿和谱架</div>
		<div v-else-if="preset === 'peanut-desk' || studioModel === 'peanut-desk'" class="hint">展开控制面板可拆装延长段、调节脚套高度</div>
		<div v-else-if="preset === 'mat' && !studioModel" class="hint">提起外沿向内翻折 · 拉起中缝拱起垫面</div>
		<div v-else-if="showChair && !studioModel" class="hint">悬停或轻触右上方电源面板显示控制 · 拖动座椅或挂件</div>
		<div v-else-if="(preset === 'kub-drum' || studioModel === 'kub-drum') && !powered" class="hint">轻触鼓圈上的电源键开机</div>
		<div v-else-if="physicsReady" class="hint">拖动物件施力 · 松手抛出 · 拖动空白旋转视角</div>
		<div v-else-if="!views.length" class="hint">拖动旋转 · 滚轮缩放 · 右键平移</div>
	</div>
</template>

<script lang="ts">
	import {defineComponent, markRaw} from "vue";
	import {RoomScene, CAMERA_PRESETS, BEAR_POSITION, BED_POSITION, DESK_POSITION, DRUM_POSITION, MAT_POSITION, CHAIR_POSITION, SLIPPER_POSITION, type RoomControl} from "../babyRoom/roomScene";
	import {PeekabooBear} from "../babyRoom/models/peekabooBear";
	import {BEAR} from "../babyRoom/bearMotion";
	import {BEAR_VIEWS} from "../babyRoom/bearViews";
	import {createBabyBed} from "../babyRoom/models/babyBed";
	import {BED_VIEWS} from "../babyRoom/bedViews";
	import {EKeyboard} from "../babyRoom/models/eKeyboard";
	import {DEFAULT_KEYBOARD} from "../babyRoom/keyboardDimensions";
	import {KEYBOARD_VIEWS} from "../babyRoom/keyboardViews";
	import {PeanutDesk} from "../babyRoom/models/peanutDesk";
	import {DEFAULT_DESK, DESK, deskHeight, validDesk} from "../babyRoom/deskDimensions";
	import {DESK_VIEWS} from "../babyRoom/deskViews";
	import {createPlayMat, poseMat} from "../babyRoom/models/playMat";
	import {MAT_VIEWS} from "../babyRoom/matViews";
	import {createTigerSofa} from "../babyRoom/models/tigerSofa";
	import {createKubDrum} from "../babyRoom/models/kubDrum";
	import {RockingChair} from "../babyRoom/models/rockingChair";
	import {BACK} from "../babyRoom/chairDimensions";
	import {ROCKER_VIEWS} from "../babyRoom/rockerViews";
	import {KUB_DRUM_VIEWS} from "../babyRoom/kubDrumViews";
	import {createCockSlipper} from "../babyRoom/models/cockSlipper";
	import {COCK_SLIPPER_VIEWS} from "../babyRoom/cockSlipperViews";
	import {readRoom, writeRoom, SAVE_INTERVAL} from "../babyRoom/roomState";


	const models = {
		[BEAR]: {create: (refresh: () => void) => new PeekabooBear(refresh), views: BEAR_VIEWS},
		bed: {create: createBabyBed, views: BED_VIEWS},
		ekeyboard: {create: (refresh: () => void) => new EKeyboard(refresh), views: KEYBOARD_VIEWS},
		"peanut-desk": {create: () => new PeanutDesk(), views: DESK_VIEWS},
		mat: {create: createPlayMat, views: MAT_VIEWS},
		sofa: {create: createTigerSofa, views: []},
		"kub-drum": {create: createKubDrum, views: KUB_DRUM_VIEWS},
		"rocking-chair": {create: () => new RockingChair(), views: ROCKER_VIEWS},
		"cock-slipper": {create: createCockSlipper, views: COCK_SLIPPER_VIEWS},
	};
	type Model = keyof typeof models;

	export default defineComponent({
		name: "baby-room",

		data () {
			return {
				presets: CAMERA_PRESETS.filter(p => p.name !== "play" || this.$route.query.studio !== "1"),
				physicsReady: false,
				saveTimer: 0,
				saveFailed: false,
				panelOpen: false,
				powered: false,
				press: null as {id: number, x: number, y: number, hit: RoomControl} | null,
				hud: null as {x: number, y: number} | null,
				hideTimer: 0,
				preset: "door",
				studioModel: "",
				rocking: false,
				back: BACK,
				recline: BACK.neutral,
				folded: false,
				attached: true,
				angle: 0,
				matFold: 0,
				railOpen: false,
				keyboard: {...DEFAULT_KEYBOARD},
				desk: {...DEFAULT_DESK},
				lastNotch: DESK.last,
				room: null as RoomScene | null,
				observer: null as ResizeObserver | null,
				toast: "",
				toastTimer: 0,
			};
		},

		computed: {
			presetGroups () {
				return [
					{title: "场景机位", items: this.presets.filter(p => !p.model)},
					{title: this.studioModel ? "切换物件" : "物件特写", items: this.presets.filter(p => p.model)},
				];
			},

			views () {
				return models[this.studioModel as Model]?.views ?? [];
			},

			viewsForPreset (): boolean {
				return !!models[this.preset as Model]?.views.length;
			},

			deskCm (): number {
				return Math.round(deskHeight(this.desk) * 100);
			},

			hasChair (): boolean {
				return !this.studioModel || this.studioModel === "rocking-chair";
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
				this.studioModel = typeof query.model === "string" && Object.hasOwn(models, query.model) ? query.model : "sofa";
			}
			else {
				this.room.addModel(new PeekabooBear(() => this.room?.requestRender()), {position: BEAR_POSITION, rotationY: -0.14});
				this.room.addModel(createBabyBed(), {position: BED_POSITION, rotationY: Math.PI / 2});
				this.room.addModel(new PeanutDesk(), {position: DESK_POSITION, rotationY: -0.18});
				this.room.addKeyboard(new EKeyboard(() => this.room?.requestRender()));
				this.room.addModel(createTigerSofa(), {position: [-1.15, 0, -0.95], rotationY: 0.55});
				const mat = createPlayMat();
				mat.position.set(...MAT_POSITION);
				mat.updateMatrixWorld();
				for (const panel of [...mat.children])
					this.room.addModel(panel, {position: mat.localToWorld(panel.position.clone()).toArray()});
				this.room.addModel(createKubDrum(), {position: DRUM_POSITION, rotationY: 0.1});
				this.room.addModel(new RockingChair(), {position: CHAIR_POSITION, rotationY: -0.14});
				// Use the studio arrangement only for the initial placement. Each
				// shoe becomes a top-level draggable model with its own saved pose.
				const pair = createCockSlipper();
				pair.position.set(...SLIPPER_POSITION);
				pair.rotation.y = -0.34;
				pair.updateMatrixWorld();
				for (const shoe of [...pair.children]) {
					const position = pair.localToWorld(shoe.position.clone());
					this.room.addModel(shoe, {position: position.toArray(), rotationY: pair.rotation.y});
				}
				const saved = readRoom();
				if (saved) {
					if (saved.bed) {
						this.room.bed!.motion.restore(saved.bed);
						this.room.bed!.sync();
						this.railOpen = saved.bed.open;
					}
					if (saved.keyboard) {
						this.keyboard = saved.keyboard;
						this.room.adjustKeyboard(this.keyboard);
					}
					if (saved.desk) {
						this.desk = saved.desk;
						this.room.adjustDesk(this.desk);
					}
					this.powered = saved.drum.powered;
					this.room.setDrumPower(this.powered, saved.drum.lightPhase);
					if (query.fold === undefined && query.swing === undefined) {
						this.room.chair!.restore(saved.chair);
						this.recline = saved.chair.recline;
						this.folded = saved.chair.folded;
						this.attached = saved.chair.attached;
						this.rocking = saved.chair.powered;
					}
				}
				this.room.enablePhysics(saved).then(() => {
					if (!this.room)
						return;
					this.physicsReady = true;
					this.saveTimer = window.setInterval(this.saveRoom, SAVE_INTERVAL);
					window.addEventListener("pagehide", this.saveRoom);
					document.addEventListener("visibilitychange", this.saveWhenHidden);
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
			if (this.room.chair && (query.fold !== undefined || query.swing !== undefined)) {
				this.folded = query.fold === "1";
				this.attached = query.fold !== "off";
				const swing = Number(query.swing);
				this.room.chair.pose(Math.abs(swing) <= 14 ? swing : 0, this.folded, this.attached);
			}
			if (this.room.desk && typeof query.notch === "string" && (query.ext === "0" || query.ext === "1")) {
				const setting = {extended: query.ext === "1", notch: Number(query.notch)};
				if (validDesk(setting)) {
					this.desk = setting;
					this.adjustDesk();
				}
			}
			if (this.room.bed && (query.gate === "0" || query.gate === "1")) {
				this.railOpen = query.gate === "1";
				this.room.bed.motion.pose(this.railOpen);
				this.room.bed.sync();
			}
			if (this.room.keyboard && (query.legs !== undefined || query.stand !== undefined)) {
				if (query.legs === "1" || query.legs === "0")
					this.keyboard.legs = query.legs === "1";
				if (query.stand === "1" || query.stand === "0")
					this.keyboard.stand = query.stand === "1";
				this.adjustKeyboard();
			}
			if (this.studioModel === BEAR && query.covered === "1")
				this.room.bear?.reset(true);
			if (this.studioModel === "mat" && query.matFold === "1")
				this.poseStudioMat(MAT_VIEWS[0].fold);
			if (typeof query.cam === "string") {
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
			window.addEventListener("blur", this.hideHud);
			this.room.controls.addEventListener("start", this.clearAngle);
			this.room.controls.addEventListener("change", this.hideHud);
			this.observer = new ResizeObserver(() => {
				this.hideHud();
				this.room?.resize(stage.clientWidth, stage.clientHeight);
				if (this.angle)
					this.setAngle(this.angle);
			});
			this.observer.observe(stage);

			// for debugging in the console
			(window as any).babyRoom = this.room;
		},

		beforeUnmount () {
			this.saveRoom();
			clearInterval(this.saveTimer);
			window.removeEventListener("pagehide", this.saveRoom);
			document.removeEventListener("visibilitychange", this.saveWhenHidden);
			clearTimeout(this.toastTimer);
			this.observer?.disconnect();
			window.removeEventListener("blur", this.cancelControl);
			window.removeEventListener("blur", this.hideHud);
			clearTimeout(this.hideTimer);
			this.room?.controls.removeEventListener("start", this.clearAngle);
			this.room?.controls.removeEventListener("change", this.hideHud);
			this.room?.dispose();
			this.room = null;
			if ((window as any).babyRoom)
				delete (window as any).babyRoom;
		},

		methods: {
			saveWhenHidden (): void {
				if (document.hidden)
					this.saveRoom();
			},

			saveRoom (): void {
				if (!this.physicsReady || this.studioModel)
					return;
				const state = this.room?.snapshot();
				if (state) {
					const ok = writeRoom(state);
					if (!ok && !this.saveFailed)
						this.showToast("无法在本机保存物件状态");
					this.saveFailed = !ok;
				}
			},

			togglePanel (): void {
				this.hideHud();
				this.panelOpen = !this.panelOpen;
			},

			closePanel (): void {
				this.panelOpen = false;
				(this.$refs.panelButton as HTMLButtonElement).focus();
			},

			keepHud (): void {
				clearTimeout(this.hideTimer);
				this.hideTimer = 0;
			},

			hideHud (): void {
				this.keepHud();
				this.hud = null;
				this.room?.hoverPower(null);
			},

			leaveHud (event: PointerEvent): void {
				if (event.pointerType !== "touch" && this.hud && !this.hideTimer) {
					this.hideTimer = window.setTimeout(() => {
						this.hud = null;
						this.hideTimer = 0;
					}, 230);
				}
			},

			leaveStage (event: PointerEvent): void {
				this.room?.hoverPower(null);
				this.leaveHud(event);
			},

			leaveRoom (event: PointerEvent): void {
				if (event.pointerType !== "touch")
					this.hideHud();
			},

			updateHud (event: PointerEvent, hit: RoomControl | null): void {
				if (this.panelOpen)
					return;
				if (hit?.kind !== "chair-panel" && hit?.kind !== "chair-power") {
					if (event.pointerType === "touch")
						this.hideHud();
					else
						this.leaveHud(event);
					return;
				}
				const bounds = this.room?.panelBounds();
				if (!bounds)
					return;
				this.keepHud();
				const rect = (this.$refs.stage as HTMLElement).getBoundingClientRect();
				const half = Math.min(215, rect.width / 2);
				const cx = Math.max(half, Math.min(rect.width - half, (bounds.min.x + bounds.max.x) / 2));
				const gap = rect.width < 480 ? 54 : 30;
				const cy = bounds.max.y + 2 * gap > rect.height ? bounds.min.y - gap : bounds.max.y + gap;
				if (this.hud?.x !== cx || this.hud?.y !== cy)
					this.hud = {x: cx, y: cy};
			},

			pressControl (event: PointerEvent): void {
				if (!event.isPrimary || event.button !== 0 || !this.room?.controls.enabled)
					return;
				this.panelOpen = false;
				const hit = this.room.controlFor(this.room.pressHit(event));
				this.updateHud(event, hit);
				if (!hit)
					return;
				// Wait for a tap; allow physics grabs and studio orbit on a drag.
				if (hit.kind === "bed-rail" || hit.kind === "bear-foot") {
					this.press = {id: event.pointerId, x: event.clientX, y: event.clientY, hit};
					return;
				}
				if (hit.kind === "blanket" || hit.kind === "bear-ear") {
					this.clearAngle();
					if (hit.kind === "blanket")
						this.room.bear?.blanket.hold(hit.uv, hit.point);
					else
						this.room.bear?.ears[hit.index].hold(hit.point, hit.plane.normal);
					this.room.requestRender();
				}
				if (hit.kind === "keyboard") {
					const message = this.room.keyboard?.play(hit.key);
					if (message)
						this.showToast(message);
					this.room.requestRender();
				}
				if (hit.kind === "swing") {
					this.clearAngle();
					this.room.chair?.grab();
				}
				if (hit.kind === "toy")
					this.room.chair?.holdToy(hit.index, true);
				// Claim the gesture before OrbitControls or the rigid body grab.
				event.stopPropagation();
				(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
				this.press = {id: event.pointerId, x: event.clientX, y: event.clientY, hit};
				this.room.controls.enabled = false;
			},

			moveControl (event: PointerEvent): void {
				const start = this.press;
				if (!start) {
					if (event.pointerType !== "touch" && !event.buttons && this.room) {
						const hit = this.room.pickControl(event.clientX, event.clientY, true);
						this.updateHud(event, hit);
						this.room.hoverPower(hit);
					}
					return;
				}
				if (start.id !== event.pointerId)
					return;
				const hit = start.hit;
				if ((hit.kind === "bed-rail" || hit.kind === "bear-foot") && Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 9)
					this.press = null;
				if (hit.kind === "swing")
					this.room?.chair?.drag(hit.angle + (event.clientX - start.x) * hit.axis.x + (event.clientY - start.y) * hit.axis.y);
				else if (hit.kind === "blanket" || hit.kind === "bear-ear")
					this.room?.dragBearCloth(event, hit.plane);
				else if (hit.kind === "toy")
					this.room?.dragToy(event, hit);
				this.room?.requestRender();
			},

			cancelControl (event: PointerEvent | Event): void {
				if (!this.press || ("pointerId" in event && this.press.id !== event.pointerId))
					return;
				const hit = this.press.hit;
				if (hit.kind === "bear-ear")
					this.room?.bear?.ears[hit.index].release();
				if (hit.kind === "blanket")
					this.room?.bear?.blanket.release();
				if (hit.kind === "keyboard")
					this.room?.keyboard?.release(hit.key);
				if (hit.kind === "swing")
					this.room?.chair?.release();
				else if (hit.kind === "toy")
					this.room?.chair?.holdToy(hit.index, false);
				this.press = null;
				if (this.room) {
					this.room.controls.enabled = true;
					this.room.requestRender();
				}
			},

			releaseControl (event: PointerEvent): void {
				const press = this.press;
				if (press?.id !== event.pointerId)
					return;
				this.cancelControl(event);
				if (Math.hypot(event.clientX - press.x, event.clientY - press.y) >= 9)
					return;
				if (press.hit.kind === "bear-foot") {
					this.clearAngle();
					this.room?.bear?.toggle();
					this.room?.requestRender();
				}
				else if (press.hit.kind === "bed-rail")
					this.toggleRail();
				else if (press.hit.kind === "drum-power")
					this.togglePower();
				else if (press.hit.kind === "chair-power")
					this.toggleRocking();
			},

			toggleRail (): void {
				if (!this.room?.bed)
					return;
				this.railOpen = !this.railOpen;
				this.room.bed.motion.open = this.railOpen;
				this.room.requestRender();
			},

			togglePower (): void {
				this.powered = !this.powered;
				this.room?.setDrumPower(this.powered);
			},

			placeDrum (): void {
				if (!this.room?.placeDrumOnDesk()) {
					this.showToast("请先放平花生桌并清空桌面右侧");
					return;
				}
				this.setPreset("peanut-desk");
				this.closePanel();
			},

			adjustKeyboard (): void {
				this.clearAngle();
				this.room?.adjustKeyboard(this.keyboard);
			},

			adjustDesk (): void {
				this.clearAngle();
				this.room?.adjustDesk(this.desk);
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
				this.desk = {...DEFAULT_DESK};
				this.keyboard = {...DEFAULT_KEYBOARD};
				this.railOpen = false;
				this.room?.resetModels();
				this.setPreset("play");
				this.saveRoom();
			},

			clearAngle (): void {
				this.angle = 0;
			},

			poseStudioMat (angle: number): void {
				this.matFold = angle;
				poseMat(this.room!.models.children[0], angle);
			},

			setAngle (angle: number): void {
				const view = this.views[angle - 1];
				if (!view || !this.room)
					return;
				this.angle = angle;
				this.hideHud();
				this.preset = this.studioModel;
				if (this.room.bear) {
					this.room.bear.reset(!!BEAR_VIEWS[angle - 1].covered);
					this.room.requestRender();
				}
				if (this.studioModel === "ekeyboard") {
					const {legs, stand} = KEYBOARD_VIEWS[angle - 1];
					this.keyboard = {legs, stand};
					this.room.adjustKeyboard(this.keyboard);
				}
				if (this.studioModel === "peanut-desk") {
					const {extended, notch} = DESK_VIEWS[angle - 1];
					this.desk = {extended, notch};
					this.room.adjustDesk(this.desk);
				}
				if (this.studioModel === "mat")
					this.poseStudioMat(MAT_VIEWS[angle - 1].fold);
				if (this.room.chair) {
					this.rocking = false;
					const pose = ROCKER_VIEWS[angle - 1];
					this.folded = !!pose.folded;
					this.attached = pose.attached !== false;
					this.recline = pose.recline;
					this.room.chair.setRecline(this.recline);
					this.room.chair.pose(pose.swing, this.folded, this.attached);
					this.room.requestRender();
				}
				// Preserve the reference's horizontal framing on narrower displays.
				const scale = Math.max(1, view.aspect / this.room.camera.aspect);
				const fov = Math.atan(Math.tan(view.fov * Math.PI / 360) * scale) * 360 / Math.PI;
				this.room.setCamera(view.position, view.target, fov, view.roll);
			},

			setPreset (name: string): void {
				this.clearAngle();
				this.toast = "";
				this.hideHud();
				this.preset = name;
				if (this.room && this.studioModel) {
					const model = this.presets.find(p => p.name === name)?.model ? name : this.studioModel;
					if (model !== this.studioModel || !this.room.models.children.length) {
						this.powered = this.rocking = this.folded = false;
						this.attached = true;
						this.recline = BACK.neutral;
						this.room.clearModels();
						this.railOpen = false;
						this.matFold = 0;
						this.desk = {...DEFAULT_DESK};
						// The mat references use diffuse light; keep contact AO but omit
						// the hard window shadow across the raised fold in the studio.
						this.keyboard = {...DEFAULT_KEYBOARD};
						this.room.addModel(models[model as Model].create(() => this.room?.requestRender()), {shadows: model !== "mat"});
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
					covered: this.studioModel === BEAR && this.room?.bear?.pose.lift > 0.5 ? "1" : undefined,
					gate: this.room?.bed ? String(Number(this.railOpen)) : undefined,
					legs: this.room?.keyboard ? String(Number(this.keyboard.legs)) : undefined,
					stand: this.room?.keyboard ? String(Number(this.keyboard.stand)) : undefined,
					matFold: this.matFold ? "1" : undefined,
					ext: this.room?.desk ? String(Number(this.desk.extended)) : undefined,
					notch: this.room?.desk ? String(this.desk.notch) : undefined,
					recline: this.room?.chair && this.recline !== BACK.neutral ? String(this.recline) : undefined,
					// An explicit upright pose overrides a folded chair in local storage.
					fold: !this.attached ? "off" : this.folded ? "1" : this.showChair ? "0" : undefined,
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

	.panel-actions, .panel, .chair-tools.floating {
		position: absolute;
		display: flex;
		color: #554638;
		font-size: 13px;
	}
	.panel-actions {
		top: 12px;
		right: 12px;
		gap: 8px;
	}
	button, .studio-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 6px 10px;
		min-height: 32px;
		border: 1px solid #ded5ca;
		border-radius: 10px;
		background: #fffefa;
		color: inherit;
		font: inherit;
		cursor: pointer;
		text-decoration: none;
	}
	button:hover, .studio-link:hover { background: #f4eee6; }
	button:focus-visible, .studio-link:focus-visible { outline: 2px solid #367370; outline-offset: 2px; }
	button.active, .panel-toggle[aria-expanded="true"] { background: #806246; border-color: #806246; color: white; }
	.panel-actions button {
		height: 38px;
		border-radius: 19px;
		box-shadow: 0 2px 8px #3e30211a;
	}
	.panel-actions .drum-off, .chair-tools button.active { color: white; background: #166e70; border-color: #166e70; }
	.drum-off { width: 38px; padding: 0; }
	.power:hover { filter: brightness(1.09); box-shadow: 0 0 0 2px #559b9840; }
	.panel, .chair-tools.floating {
		border: 1px solid #c9b9a69c;
		background: rgba(255, 252, 246, 0.97);
		box-shadow: 0 5px 22px #412c1424;
	}
	.panel {
		top: 58px;
		right: 12px;
		width: min(294px, calc(100% - 24px));
		max-height: calc(100% - 76px);
		box-sizing: border-box;
		overflow-y: auto;
		overscroll-behavior: contain;
		border-radius: 17px;
		flex-direction: column;
		padding: 14px;
		gap: 13px;
	}
	.panel section, .chair-tools.floating {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}
	.panel section + section { border-top: 1px solid #e7ded3; padding-top: 11px; }
	.panel h3 { flex-basis: 100%; margin: 0 0 2px; font-size: 12px; font-weight: 600; color: #877360; }
	.panel button { flex: 1 0 auto; }
	.panel .angles button { flex: 0 0 calc((100% - 12px) / 3); padding-inline: 3px; }
	.studio-link { flex-basis: 100%; color: #276762; }
	.chair-tools.floating {
		transform: translate(-50%, -50%);
		justify-content: center;
		width: max-content;
		max-width: calc(100% - 28px);
		padding: 6px;
		border-radius: 20px;
	}
	.desk-tools { align-items: center; justify-content: space-between; }
	.desk-extension { display: flex; align-items: center; gap: 5px; padding: 4px; cursor: pointer; }
	.desk-extension input { accent-color: #557373; }
	.desk-tools output { white-space: nowrap; font-variant-numeric: tabular-nums; }
	.desk-tools .recline input { min-width: 40px; }
	.desk-tools .place-drum { order: 2; flex-basis: 100%; }
	.recline { display: flex; align-items: center; gap: 6px; padding: 5px 8px; }
	.recline input { margin: 0; width: 112px; accent-color: #557373; }
	.recline output { min-width: 32px; font-variant-numeric: tabular-nums; }
	.panel .recline { order: 1; flex-basis: 100%; }
	.panel .recline input { flex: 1; }
	@media (max-width: 450px) {
		.recline { order: 1; flex-basis: 100%; }
		.recline input { flex: 1; }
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
