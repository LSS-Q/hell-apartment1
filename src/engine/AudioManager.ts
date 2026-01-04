export class AudioManager {
    private ambientContext: AudioContext;
    private ambientOscillators: OscillatorNode[] = [];
    private ambientGain: GainNode | null = null;

    constructor() {
        this.ambientContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    // Generate a simple eerie drone using oscillators (Placeholder for real audio files)
    public startAmbience() {
        if (this.ambientContext.state === 'suspended') {
            this.ambientContext.resume();
        }

        if (this.ambientOscillators.length > 0) return;

        this.ambientGain = this.ambientContext.createGain();
        this.ambientGain.gain.value = 0.1;
        this.ambientGain.connect(this.ambientContext.destination);

        // Brown noise approximation or low drone
        const osc1 = this.ambientContext.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(50, this.ambientContext.currentTime);
        osc1.connect(this.ambientGain);
        osc1.start();

        const osc2 = this.ambientContext.createOscillator();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(55, this.ambientContext.currentTime);
        osc2.connect(this.ambientGain);
        osc2.start();

        // Modulate pitch slightly for uneasiness
        setInterval(() => {
            if (osc1) osc1.frequency.linearRampToValueAtTime(50 + Math.random() * 5, this.ambientContext.currentTime + 2);
        }, 5000);

        this.ambientOscillators.push(osc1, osc2);
    }

    public stopAmbience() {
        this.ambientOscillators.forEach(osc => osc.stop());
        this.ambientOscillators = [];
    }

    public playHeartbeat() {
        // Synthesize a heartbeat thud
        const t = this.ambientContext.currentTime;
        const oscillator = this.ambientContext.createOscillator();
        const gainNode = this.ambientContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.ambientContext.destination);

        oscillator.frequency.setValueAtTime(60, t);

        // Thump-thump envelope
        gainNode.gain.setValueAtTime(0, t);
        gainNode.gain.linearRampToValueAtTime(1, t + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

        oscillator.start(t);
        oscillator.stop(t + 0.6);
    }
}
