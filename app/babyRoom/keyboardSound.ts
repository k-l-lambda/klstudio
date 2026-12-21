// Panel actions follow the legends on the front decal. Recording stores
// played notes in this session, never microphone input or recorded speech.
export const soundPads = ["学习转换", "敲鼓", "风琴", "萨克斯", "大提琴", "音琴", "竖琴"];
export const lessonPads = ["", "儿歌", "故事", "古诗", "英语", "交通常识", "乐曲"];
export const functionsTop = ["速度−", "速度+", "停止"];
export const functionsBottom = ["录音", "播放", "动物声音"];
export const centrePads = ["学习模式", "音量−", "演示", "音量+", "模式转换"];

// Two octaves, starting at F3. The printed score is in C major.
const scale = [7, 9, 11, 12, 14, 16, 18];
const star = "115566544332215544332554433211556654433221".split("").map(d => scale[Number(d) - 1]);
const voices: [OscillatorType, number, number, number][] = [
	["triangle", 0.012, 0.95, 0], ["sine", 0.003, 0.22, 0], ["sine", 0.045, 1, 2],
	["sawtooth", 0.038, 0.85, 2], ["triangle", 0.09, 1.3, 3], ["sine", 0.004, 0.7, 4.02], ["triangle", 0.005, 1.55, 2],
];
const lessons = ["", "小星星", "小鸟找到了星星，唱了一首歌。", "床前明月光，疑是地上霜。", "One, two, three!", "红灯停，绿灯行。", "音阶"];

export class KeyboardSound {
	private audio: AudioContext | null = null;
	private master: GainNode | null = null;
	private voice = 0;
	private volume = 6;
	private tempo = 120;
	private lesson = false;
	private recording = false;
	private sequence: number[] = [];
	private timer = 0;
	private readonly sources = new Set<OscillatorNode>();

	private start (): void {
		if (!this.audio && window.AudioContext) {
			this.audio = new AudioContext();
			this.master = this.audio.createGain();
			this.master.connect(this.audio.destination);
			this.master.gain.value = this.volume / 10;
		}
		if (this.audio?.state === "suspended")
			void this.audio.resume();
	}

	private tone (frequency: number, type: OscillatorType, attack: number, duration: number, level: number, end = frequency, delay = 0): void {
		if (!this.audio || !this.master)
			return;
		const audio = this.audio, t = audio.currentTime + delay;
		const oscillator = audio.createOscillator(), gain = audio.createGain();
		oscillator.type = type;
		oscillator.frequency.value = frequency;
		if (end !== frequency) {
			oscillator.frequency.setValueAtTime(frequency, t);
			oscillator.frequency.exponentialRampToValueAtTime(end, t + duration * 0.7);
		}
		gain.gain.setValueAtTime(0, t);
		gain.gain.linearRampToValueAtTime(level, t + attack);
		gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
		oscillator.connect(gain).connect(this.master);
		this.sources.add(oscillator);
		oscillator.onended = () => this.sources.delete(oscillator);
		oscillator.start(t);
		oscillator.stop(t + duration);
	}

	private drum (index: number): void {
		const hz = [150, 245, 330, 410, 630, 960][index];
		this.tone(hz, index < 3 ? "sine" : "triangle", 0.002, 0.27, 0.32, hz * 0.27);
		this.tone(hz * 3.1, "square", 0.001, 0.07, 0.055, hz);
	}

	private sound (note: number): void {
		if (note < 0 || this.voice === 1) {
			this.drum(note < 0 ? -note - 1 : note % 6);
			return;
		}
		const hz = 440 * 2 ** ((note - 16) / 12);
		const [type, attack, duration, harmonic] = voices[this.voice];
		this.tone(hz, type, attack, duration, 0.19);
		if (harmonic)
			this.tone(hz * harmonic, "sine", attack, duration * 0.65, 0.064);
	}

	private stop (): void {
		window.clearTimeout(this.timer);
		this.recording = false;
		for (const source of this.sources)
			source.stop();
		this.sources.clear();
	}

	private run (notes: number[]): void {
		this.stop();
		let i = 0;
		const next = () => {
			this.sound(notes[i++]);
			if (i < notes.length) {
				const beats = notes === star && i % 7 === 0 ? 2 : 1;
				this.timer = window.setTimeout(next, beats * 60000 / this.tempo);
			}
		};
		next();
	}

	press (input: number | string): string {
		this.start();
		if (typeof input === "number") {
			this.sound(input);
			if (this.recording) {
				this.sequence.push(input);
				this.recording = this.sequence.length < 24;
				return this.recording ? `录音 ${this.sequence.length} / 24` : "已录满 24 个音";
			}
			return input < 0 ? `打击鼓 ${-input}` : "";
		}
		const index = soundPads.indexOf(input);
		if (index > 0) {
			if (this.lesson) {
				this.voice = 0;
				this.run(index === 1 ? star : index === 6 ? scale : [7, 9, 11, 14 + index]);
				return `${lessonPads[index]} · ${lessons[index]}`;
			}
			this.voice = index;
			this.sound(7);
			return input;
		}
		switch (input) {
		case "学习转换":
		case "学习模式":
			this.lesson = !this.lesson;
			this.voice = 0;
			this.sound(this.lesson ? 16 : 7);
			return this.lesson ? "学习模式 · 选择上排图案" : "演奏模式 · 钢琴";
		case "模式转换":
			this.lesson = false;
			this.voice = (this.voice + 1) % voices.length;
			this.sound(7);
			return this.voice ? soundPads[this.voice] : "钢琴";
		case "音量−":
		case "音量+":
			this.volume = Math.max(0, Math.min(10, this.volume + (input === "音量+" ? 1 : -1)));
			if (this.master)
				this.master.gain.value = this.volume / 10;
			this.sound(7);
			return `音量 ${this.volume} / 10`;
		case "速度−":
		case "速度+":
			this.tempo = Math.max(60, Math.min(220, this.tempo + (input === "速度+" ? 10 : -10)));
			this.tone(750, "sine", 0.002, 0.12, 0.14);
			return `速度 ${this.tempo} BPM`;
		case "演示":
			this.voice = 0;
			this.run(star);
			return "演示 · 小星星";
		case "录音":
			if (this.recording) {
				this.recording = false;
				return `已录制 ${this.sequence.length} 个音`;
			}
			this.stop();
			this.sequence = [];
			this.recording = true;
			return "录音 · 请弹奏，最多 24 个音";
		case "播放":
			if (!this.sequence.length)
				return "请先录制一段琴音";
			this.run(this.sequence);
			return "播放录音";
		case "动物声音":
			this.tone(1530, "sine", 0.015, 0.17, 0.2, 2870);
			this.tone(2460, "sine", 0.015, 0.22, 0.16, 1200, 0.14);
			return "动物声音 · 小鸟";
		case "停止":
			this.stop();
			return "停止";
		default:
			return "";
		}
	}

	dispose (): void {
		this.stop();
		void this.audio?.close();
		this.audio = null;
		this.master = null;
	}
}
