class AudioManager {
  private ctx: AudioContext | null = null;
  private melodyBuffers: (AudioBuffer | null)[] = new Array(20).fill(null);
  private isLoaded = false;
  
  // Fallback frequencies (Music Box style) if mp3s fail to load
  private fallbackNotes = [
    261.63, 329.63, 392.00, 523.25, // C4 E4 G4 C5
    440.00, 349.23, 440.00, 523.25, // A4 F4 A4 C5
    392.00, 293.66, 493.88, 587.33, // G4 D4 B4 D5
    523.25, 392.00, 329.63, 261.63, // C5 G4 E4 C4
    349.23, 392.00, 493.88, 523.25  // F4 G4 B4 C5
  ];

  init() {
    if (!this.ctx) {
      const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    
    // Start loading the segments if not done yet
    if (!this.isLoaded) {
        this.loadMelodySegments();
    }
  }

  // Ensure context is running (user interaction requirement)
  async ensureContext() {
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  // Load the 20 audio files
  async loadMelodySegments() {
    if (!this.ctx) return;
    this.isLoaded = true;

    // We fetch all 20 segments in parallel
    const promises = Array.from({ length: 20 }, async (_, i) => {
        const id = i + 1;
        try {
            // Directly construct path. 
            // Assuming audio files are served from /audio_files/ or ./audio_files/
            const url = `./audio_files/${id}.mp3`;

            const response = await fetch(url);
            if (!response.ok) {
                // If 404, we just fail silently for this note and will use fallback later
                return;
            }
            const arrayBuffer = await response.arrayBuffer();
            if (this.ctx) {
                const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
                this.melodyBuffers[i] = audioBuffer;
            }
        } catch (error) {
            console.warn(`Audio segment ${id} fallback enabled (load error).`);
        }
    });

    await Promise.all(promises);
    console.log("Audio loading attempt finished");
  }

  // --- Background Music Control ---
  // Background music has been removed per request.
  startBGM() {
    // No-op
  }

  stopBGM(fadeDuration = 1.5) {
    // No-op
  }

  // --- Sound Effects ---

  // Play a happy game sound (Mario coin style but softer)
  playJumpSound() {
    this.ensureContext();
    if (!this.ctx) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(400, this.ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  // Play a musical note when hitting a block (Feedback sound)
  playNote(index: number) {
    this.ensureContext();
    if (!this.ctx) return;

    // Pentatonic feedback scale
    const scale = [523.25, 587.33, 659.25, 783.99, 880.00]; 
    const freq = scale[index % scale.length]; 

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle'; // Softer, flute-like
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  // Play a victory fanfare
  playWinSound() {
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // C Major Arpeggio: C5, E5, G5, C6
    const notes = [523.25, 659.25, 783.99, 1046.50]; 
    
    notes.forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        
        osc.type = 'sine'; 
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        
        gain.gain.setValueAtTime(0.1, now + i * 0.1); 
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.6);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.6);
    });
  }

  // Play the sequence of collected audio segments (Hybrid: File -> Fallback)
  async playCollectedMelody(collectedIds: number[], onNotePlay?: (noteId: number) => void) {
    await this.ensureContext();
    if (!this.ctx) return;

    // Use current time + small buffer
    const startTime = this.ctx.currentTime + 0.1;
    let accumulatedTime = 0;

    // Iterate through all 20 potential segments
    for (let i = 0; i < 20; i++) {
        const blockId = i + 1;
        const buffer = this.melodyBuffers[i];
        
        // Determine Duration: Buffer duration OR Fallback fixed duration (0.4s)
        const duration = buffer ? buffer.duration : 0.4;
        const playTime = startTime + accumulatedTime;

        // Schedule Visual Callback
        // We use setTimeout to trigger UI updates roughly in sync with audio
        const delayMs = (playTime - this.ctx.currentTime) * 1000;
        if (delayMs >= 0 && onNotePlay) {
            setTimeout(() => {
                onNotePlay(blockId);
            }, delayMs);
        }

        // If collected, play sound
        if (collectedIds.includes(blockId)) {
            if (buffer) {
                // Play Audio File
                const source = this.ctx.createBufferSource();
                source.buffer = buffer;
                source.connect(this.ctx.destination);
                source.start(playTime);
            } else {
                // Play Fallback Synth
                this.playFallbackNote(this.fallbackNotes[i % this.fallbackNotes.length], playTime, duration);
            }
        }

        // Advance time regardless of whether we played it (to keep rhythm of missing notes)
        accumulatedTime += duration;
    }
    
    // Reset visual state after song finishes
    if (onNotePlay) {
        setTimeout(() => {
            onNotePlay(-1); // Signal end
        }, (startTime + accumulatedTime - this.ctx.currentTime) * 1000 + 500);
    }
  }

  private playFallbackNote(freq: number, time: number, duration: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    
    // Envelope
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.2, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(time);
    osc.stop(time + duration + 0.1);
  }
}

export const audioManager = new AudioManager();