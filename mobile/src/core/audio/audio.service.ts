import { Audio } from 'expo-av';

class AudioService {
  private currentSound: Audio.Sound | null = null;
  private activeRecording: Audio.Recording | null = null;

  async configureAudioSession(): Promise<void> {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });
  }

  async playFromUrl(uri: string): Promise<void> {
    if (!uri) return;
    await this.stopPlayback();

    const { sound } = await Audio.Sound.createAsync(
      { uri },
      { shouldPlay: true },
    );
    this.currentSound = sound;

    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        void this.stopPlayback();
      }
    });
  }

  async stopPlayback(): Promise<void> {
    if (this.currentSound) {
      try {
        await this.currentSound.unloadAsync();
      } finally {
        this.currentSound = null;
      }
    }
  }

  async startRecording(): Promise<void> {
    const permission = await Audio.requestPermissionsAsync();
    if (!permission.granted) {
      throw new Error('Microphone permission was denied');
    }

    await this.configureAudioSession();
    const { recording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY,
    );
    this.activeRecording = recording;
  }

  async stopRecording(): Promise<string | null> {
    if (!this.activeRecording) return null;

    const recording = this.activeRecording;
    this.activeRecording = null;
    await recording.stopAndUnloadAsync();
    return recording.getURI();
  }
}

export const audioService = new AudioService();
