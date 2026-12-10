import laughUrl from "./clips/jo-jo-jo.mp3?url";
import { CHORDS, frequency, jingleBells, silentNight, volumeGain, type Song } from "./songs";

export type SoundEffect =
  | "click"
  | "throw"
  | "deliver"
  | "perfect"
  | "special"
  | "miss"
  | "burned"
  | "crash"
  | "collect"
  | "bell"
  | "heart"
  | "complete"
  | "fail"
  | "star";

export type Track = "menu" | "level";

interface Volumes {
  readonly music: number;
  readonly sfx: number;
}

interface ScheduledEvent {
  readonly at: number;
  readonly play: (time: number) => void;
}

interface Playback {
  readonly track: Track;
  readonly events: readonly ScheduledEvent[];
  readonly loopSeconds: number;
  start: number;
  index: number;
}

const MUSIC_LEVEL = 0.45;
const SFX_LEVEL = 0.8;
const LOOKAHEAD = 0.3;
const TICK_MS = 60;
const DUCKED = 0.35;

type Wave = OscillatorType;

const LAUGH_GAIN = 0.9;
const LAUGH_OVERLAP = 0.8;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private musicBus: GainNode | null = null;
  private duckBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private laugh: AudioBuffer | null = null;
  private laughLoading = false;
  private laughUntil = 0;
  private volumes: Volumes = { music: 7, sfx: 8 };
  private wanted: Track | null = null;
  private playback: Playback | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private bellsOn = false;

  unlock(): void {
    if (!this.ctx) {
      const Context = window.AudioContext as typeof AudioContext | undefined;
      if (!Context) return;
      this.ctx = new Context();
      this.musicBus = this.ctx.createGain();
      this.duckBus = this.ctx.createGain();
      this.sfxBus = this.ctx.createGain();
      this.musicBus.connect(this.duckBus).connect(this.ctx.destination);
      this.sfxBus.connect(this.ctx.destination);
      this.noise = this.makeNoise(this.ctx);
      this.loadLaugh(this.ctx);
      this.applyVolumes();
    }
    if (this.ctx.state === "suspended" && document.visibilityState === "visible") void this.ctx.resume();
    if (this.wanted && this.playback?.track !== this.wanted) this.startTrack(this.wanted);
  }

  setVolumes(volumes: Volumes): void {
    this.volumes = volumes;
    this.applyVolumes();
  }

  setHidden(hidden: boolean): void {
    if (!this.ctx) return;
    if (hidden) void this.ctx.suspend();
    else void this.ctx.resume();
  }

  duck(on: boolean): void {
    if (!this.ctx || !this.duckBus) return;
    this.duckBus.gain.setTargetAtTime(on ? DUCKED : 1, this.ctx.currentTime, 0.08);
  }

  sleighBells(on: boolean): void {
    this.bellsOn = on;
  }

  music(track: Track | null): void {
    this.wanted = track;
    if (this.playback?.track === track) return;
    this.stopTrack();
    if (track && this.ctx) this.startTrack(track);
  }

  play(effect: SoundEffect, variant = 0): void {
    const ctx = this.ctx;
    const out = this.sfxBus;
    if (!ctx || !out || ctx.state !== "running") return;
    const t = ctx.currentTime + 0.01;
    switch (effect) {
      case "click":
        this.tone(out, t, 880, 0.05, "sine", 0.25);
        break;
      case "throw":
        this.whoosh(out, t);
        break;
      case "deliver":
        this.bell(out, t, frequency("E6"), 0.35);
        this.hoHoHo(out, t + 0.18);
        break;
      case "perfect":
        this.bell(out, t, frequency("G6"), 0.35);
        this.bell(out, t + 0.12, frequency("C7"), 0.35);
        this.hoHoHo(out, t + 0.3);
        break;
      case "special":
        ["C6", "E6", "G6", "C7", "E7"].forEach((pitch, i) => {
          this.bell(out, t + i * 0.09, frequency(pitch), 0.3);
        });
        this.hoHoHo(out, t + 0.5);
        break;
      case "miss":
        this.thud(out, t);
        break;
      case "burned":
        this.hiss(out, t);
        break;
      case "crash":
        this.bonk(out, t);
        this.neigh(out, t + 0.15);
        break;
      case "collect":
        ["C7", "E7", "G7"].forEach((pitch, i) => {
          this.bell(out, t + i * 0.05, frequency(pitch), 0.12, 0.35);
        });
        break;
      case "bell":
        ["G5", "C6", "E6", "G6", "C7"].forEach((pitch, i) => {
          this.bell(out, t + i * 0.07, frequency(pitch), 0.3, 1.4);
        });
        break;
      case "heart":
        ["G4", "E4", "C4"].forEach((pitch, i) => {
          this.tone(out, t + i * 0.13, frequency(pitch), 0.2, "triangle", 0.3);
        });
        break;
      case "complete":
        ["C5", "E5", "G5"].forEach((pitch, i) => {
          this.tone(out, t + i * 0.12, frequency(pitch), 0.14, "square", 0.12);
        });
        for (const pitch of ["C5", "E5", "G5", "C6"])
          this.tone(out, t + 0.36, frequency(pitch), 0.8, "square", 0.08);
        this.bell(out, t + 0.36, frequency("C7"), 0.25, 1.6);
        break;
      case "fail":
        ["E4", "D4", "C4"].forEach((pitch, i) => {
          this.tone(out, t + i * 0.18, frequency(pitch), 0.3, "triangle", 0.25);
        });
        break;
      case "star":
        this.bell(out, t, frequency(["C6", "E6", "G6"][variant % 3] ?? "C6"), 0.32, 1.1);
        break;
    }
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.musicBus || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    this.musicBus.gain.setTargetAtTime(volumeGain(this.volumes.music) * MUSIC_LEVEL, now, 0.05);
    this.sfxBus.gain.setTargetAtTime(volumeGain(this.volumes.sfx) * SFX_LEVEL, now, 0.05);
  }

  private startTrack(track: Track): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.stopTrack();
    const song = track === "menu" ? silentNight : jingleBells;
    const events = track === "menu" ? this.menuEvents(song) : this.levelEvents(song);
    this.playback = {
      track,
      events,
      loopSeconds: song.chords.length * song.barUnits * song.unitSeconds,
      start: ctx.currentTime + 0.1,
      index: 0,
    };
    this.timer = setInterval(() => {
      this.schedule();
    }, TICK_MS);
    this.schedule();
  }

  private stopTrack(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.playback = null;
  }

  private schedule(): void {
    const ctx = this.ctx;
    const playback = this.playback;
    if (!ctx || !playback || ctx.state !== "running") return;
    const horizon = ctx.currentTime + LOOKAHEAD;
    if (playback.start + playback.loopSeconds < ctx.currentTime) {
      const behind = Math.floor((ctx.currentTime - playback.start) / playback.loopSeconds);
      playback.start += behind * playback.loopSeconds;
      playback.index = 0;
    }
    for (;;) {
      const event = playback.events[playback.index];
      if (!event) {
        playback.start += playback.loopSeconds;
        playback.index = 0;
        continue;
      }
      const time = playback.start + event.at;
      if (time > horizon) break;
      if (time >= ctx.currentTime - 0.02) event.play(time);
      playback.index += 1;
    }
  }

  private melodyEvents(
    song: Song,
    play: (time: number, freq: number, seconds: number) => void,
  ): ScheduledEvent[] {
    const events: ScheduledEvent[] = [];
    let units = 0;
    for (const [pitch, length] of song.melody) {
      const at = units * song.unitSeconds;
      const seconds = length * song.unitSeconds;
      if (pitch) {
        const freq = frequency(pitch);
        events.push({
          at,
          play: (time) => {
            play(time, freq, seconds);
          },
        });
      }
      units += length;
    }
    return events;
  }

  private menuEvents(song: Song): ScheduledEvent[] {
    const bus = (): AudioNode | null => this.musicBus;
    const events = this.melodyEvents(song, (time, freq, seconds) => {
      const out = bus();
      if (out) this.musicBox(out, time, freq, seconds);
    });
    const bar = song.barUnits * song.unitSeconds;
    song.chords.forEach((name, index) => {
      const chord = CHORDS[name];
      events.push({
        at: index * bar,
        play: (time) => {
          const out = bus();
          if (!out) return;
          for (const pitch of chord.notes) this.pad(out, time, frequency(pitch), bar);
          this.tone(out, time, frequency(chord.root), bar * 0.9, "sine", 0.18);
        },
      });
    });
    return events.sort((a, b) => a.at - b.at);
  }

  private levelEvents(song: Song): ScheduledEvent[] {
    const bus = (): AudioNode | null => this.musicBus;
    const events = this.melodyEvents(song, (time, freq, seconds) => {
      const out = bus();
      if (out) this.lead(out, time, freq, seconds);
    });
    const beat = song.beatUnits * song.unitSeconds;
    const beatsPerBar = song.barUnits / song.beatUnits;
    song.chords.forEach((name, barIndex) => {
      const chord = CHORDS[name];
      const root = frequency(chord.root);
      for (let b = 0; b < beatsPerBar; b += 1) {
        const at = (barIndex * beatsPerBar + b) * beat;
        const onBeat = b % 2 === 0;
        events.push({
          at,
          play: (time) => {
            const out = bus();
            if (!out) return;
            this.tone(out, time, onBeat ? root : root * 1.5, beat * 0.7, "triangle", 0.4);
            if (!onBeat)
              for (const pitch of chord.notes)
                this.tone(out, time, frequency(pitch), beat * 0.4, "triangle", 0.07);
          },
        });
        for (const half of [0, 0.5]) {
          events.push({
            at: at + half * beat,
            play: (time) => {
              if (this.bellsOn && this.sfxBus) this.jingle(this.sfxBus, time, half === 0 ? 0.16 : 0.09);
            },
          });
        }
      }
    });
    return events.sort((a, b) => a.at - b.at);
  }

  private envelope(time: number, peak: number, attack: number, decay: number): GainNode | null {
    const ctx = this.ctx;
    if (!ctx) return null;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), time + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + attack + decay);
    return gain;
  }

  private osc(
    type: Wave,
    freq: number,
    time: number,
    seconds: number,
    into: AudioNode,
  ): OscillatorNode | null {
    const ctx = this.ctx;
    if (!ctx) return null;
    const node = ctx.createOscillator();
    node.type = type;
    node.frequency.setValueAtTime(freq, time);
    node.connect(into);
    node.start(time);
    node.stop(time + seconds + 0.05);
    return node;
  }

  private tone(out: AudioNode, time: number, freq: number, seconds: number, type: Wave, peak: number): void {
    const gain = this.envelope(time, peak, 0.01, seconds);
    if (!gain) return;
    gain.connect(out);
    this.osc(type, freq, time, seconds + 0.02, gain);
  }

  private bell(out: AudioNode, time: number, freq: number, peak: number, decay = 0.9): void {
    for (const [ratio, level, length] of [
      [1, 1, decay],
      [2, 0.45, decay * 0.7],
      [2.76, 0.3, decay * 0.5],
      [5.4, 0.15, decay * 0.3],
    ] as const) {
      const gain = this.envelope(time, peak * level, 0.004, length);
      if (!gain) continue;
      gain.connect(out);
      this.osc("sine", freq * ratio, time, length, gain);
    }
  }

  private musicBox(out: AudioNode, time: number, freq: number, seconds: number): void {
    const decay = Math.min(1.8, seconds * 1.6 + 0.3);
    for (const [ratio, level] of [
      [1, 0.5],
      [2, 0.16],
      [3, 0.06],
    ] as const) {
      const gain = this.envelope(time, level, 0.006, decay);
      if (!gain) continue;
      gain.connect(out);
      this.osc("sine", freq * ratio, time, decay, gain);
    }
  }

  private pad(out: AudioNode, time: number, freq: number, seconds: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.05, time + 0.4);
    gain.gain.setValueAtTime(0.05, time + seconds - 0.3);
    gain.gain.linearRampToValueAtTime(0.0001, time + seconds + 0.2);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1100;
    filter.connect(gain).connect(out);
    for (const detune of [-6, 6]) {
      const node = this.osc("triangle", freq, time, seconds + 0.3, filter);
      node?.detune.setValueAtTime(detune, time);
    }
  }

  private lead(out: AudioNode, time: number, freq: number, seconds: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2600;
    const gain = this.envelope(time, 0.22, 0.01, Math.max(0.12, seconds * 0.85));
    if (!gain) return;
    filter.connect(gain).connect(out);
    this.osc("square", freq, time, seconds, filter);
    this.osc("triangle", freq * 2, time, seconds, filter);
  }

  private noiseSource(time: number, seconds: number, into: AudioNode): AudioBufferSourceNode | null {
    const ctx = this.ctx;
    if (!ctx || !this.noise) return null;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    source.connect(into);
    source.start(time, Math.random() * 0.5);
    source.stop(time + seconds + 0.05);
    return source;
  }

  private filtered(out: AudioNode, type: BiquadFilterType, freq: number, q: number): BiquadFilterNode | null {
    const ctx = this.ctx;
    if (!ctx) return null;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    filter.connect(out);
    return filter;
  }

  private jingle(out: AudioNode, time: number, peak: number): void {
    const gain = this.envelope(time, peak, 0.003, 0.09);
    if (!gain) return;
    gain.connect(out);
    const filter = this.filtered(gain, "highpass", 6500, 0.7);
    if (filter) this.noiseSource(time, 0.12, filter);
    this.osc("sine", 5200 + Math.random() * 600, time, 0.08, gain);
  }

  private whoosh(out: AudioNode, time: number): void {
    const gain = this.envelope(time, 0.5, 0.04, 0.25);
    const filter = this.filtered(out, "bandpass", 2200, 2);
    if (!gain || !filter) return;
    filter.frequency.setValueAtTime(2400, time);
    filter.frequency.exponentialRampToValueAtTime(500, time + 0.3);
    gain.connect(filter);
    this.noiseSource(time, 0.32, gain);
  }

  private thud(out: AudioNode, time: number): void {
    const gain = this.envelope(time, 0.7, 0.005, 0.18);
    const filter = this.filtered(out, "lowpass", 700, 1);
    if (!gain || !filter) return;
    gain.connect(filter);
    this.noiseSource(time, 0.2, gain);
    const body = this.envelope(time, 0.5, 0.005, 0.15);
    if (!body) return;
    body.connect(out);
    const osc = this.osc("sine", 160, time, 0.18, body);
    osc?.frequency.exponentialRampToValueAtTime(55, time + 0.15);
  }

  private hiss(out: AudioNode, time: number): void {
    const gain = this.envelope(time, 0.35, 0.02, 0.55);
    const filter = this.filtered(out, "highpass", 3500, 0.8);
    if (!gain || !filter) return;
    gain.connect(filter);
    this.noiseSource(time, 0.6, gain);
  }

  private bonk(out: AudioNode, time: number): void {
    const gain = this.envelope(time, 0.8, 0.004, 0.25);
    if (!gain) return;
    gain.connect(out);
    const osc = this.osc("sine", 320, time, 0.28, gain);
    osc?.frequency.exponentialRampToValueAtTime(70, time + 0.25);
    const click = this.envelope(time, 0.3, 0.002, 0.05);
    if (!click) return;
    click.connect(out);
    this.osc("square", 180, time, 0.06, click);
  }

  private neigh(out: AudioNode, time: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const gain = this.envelope(time, 0.18, 0.05, 0.55);
    const filter = this.filtered(out, "bandpass", 1300, 2.5);
    if (!gain || !filter) return;
    gain.connect(filter);
    const voice = this.osc("sawtooth", 650, time, 0.6, gain);
    if (!voice) return;
    voice.frequency.linearRampToValueAtTime(980, time + 0.15);
    voice.frequency.linearRampToValueAtTime(520, time + 0.6);
    const vibrato = ctx.createOscillator();
    const depth = ctx.createGain();
    vibrato.frequency.value = 17;
    depth.gain.value = 70;
    vibrato.connect(depth).connect(voice.frequency);
    vibrato.start(time);
    vibrato.stop(time + 0.65);
  }

  private loadLaugh(ctx: AudioContext): void {
    if (this.laugh || this.laughLoading) return;
    this.laughLoading = true;
    void fetch(laughUrl)
      .then((response) => {
        if (!response.ok) throw new Error(`Laugh request failed: ${String(response.status)}`);
        return response.arrayBuffer();
      })
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => {
        this.laugh = buffer;
      })
      .catch(() => undefined)
      .finally(() => {
        this.laughLoading = false;
      });
  }

  private hoHoHo(out: AudioNode, time: number): void {
    const ctx = this.ctx;
    const laugh = this.laugh;
    if (!ctx) return;
    if (!laugh) {
      this.loadLaugh(ctx);
      return;
    }
    if (time < this.laughUntil) return;
    const voice = ctx.createBufferSource();
    voice.buffer = laugh;
    const level = ctx.createGain();
    level.gain.value = LAUGH_GAIN;
    voice.connect(level).connect(out);
    voice.start(time);
    this.laughUntil = time + laugh.duration * LAUGH_OVERLAP;
  }

  private makeNoise(ctx: AudioContext): AudioBuffer {
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }
}

export const audio = new AudioEngine();
