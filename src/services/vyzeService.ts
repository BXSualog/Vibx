import { storageService } from './storageService';
import { audioService } from './audioService';
import { Song } from './audioService';

export class VyzeService {
  // Injectable callbacks set from VyzeScreen via PlayerContext
  onStop: (() => void) | null = null;
  onNext: (() => void) | null = null;
  onPrev: (() => void) | null = null;
  onLoop: (() => void) | null = null;
  onShuffle: (() => void) | null = null;
  onAddToQueue: ((song: Song) => void) | null = null;
  onPlayWithQueue: ((song: Song, queue: Song[]) => void) | null = null;

  /**
   * Processes a natural language command and executes the corresponding action.
   * @param command The spoken or typed command
   * @returns A response message indicating the action taken
   */
  async processCommand(command: string): Promise<string> {
    const lowerCmd = command.toLowerCase().trim();

    // Command: Stop / End / Pause
    if (
      lowerCmd === 'stop' ||
      lowerCmd === 'end' ||
      lowerCmd.includes('stop the') ||
      lowerCmd.includes('end the') ||
      lowerCmd.startsWith('stop ') ||
      lowerCmd.startsWith('end ')
    ) {
      if (this.onStop) {
        this.onStop();
        return 'Paused the music.';
      }
      await audioService.pause();
      return 'Paused the music.';
    }

    // Command: Next / Skip
    if (
      lowerCmd === 'next' ||
      lowerCmd === 'skip' ||
      lowerCmd.includes('next song') ||
      lowerCmd.includes('skip song') ||
      lowerCmd.startsWith('next ') ||
      lowerCmd.startsWith('skip ')
    ) {
      if (this.onNext) {
        this.onNext();
        return 'Skipping to the next song!';
      }
      return "I can't skip right now, sorry.";
    }

    // Command: Back / Again / Return (previous song)
    if (
      lowerCmd === 'back' ||
      lowerCmd === 'again' ||
      lowerCmd === 'return' ||
      lowerCmd.includes('go back') ||
      lowerCmd.includes('previous') ||
      lowerCmd.includes('play again') ||
      lowerCmd.startsWith('back ') ||
      lowerCmd.startsWith('return ')
    ) {
      if (this.onPrev) {
        this.onPrev();
        return 'Going back to the previous song!';
      }
      return "I can't go back right now, sorry.";
    }

    // Command: Loop (toggle repeat on current song)
    if (
      lowerCmd === 'loop' ||
      lowerCmd === 'repeat' ||
      lowerCmd.includes('loop this') ||
      lowerCmd.includes('repeat this') ||
      lowerCmd.includes('loop song') ||
      lowerCmd.includes('repeat song')
    ) {
      if (this.onLoop) {
        this.onLoop();
        return 'Looping the current song!';
      }
      return "I can't loop right now, sorry.";
    }

    // Command: Add / Queue (add a specific song to the end of the queue)
    if (lowerCmd.startsWith('add ') || lowerCmd.startsWith('queue ')) {
      const query = lowerCmd.replace(/^(add|queue)\s+/, '').trim();
      if (!query) return 'Add what song to the queue?';

      if (!this.onAddToQueue) return "I can't add to the queue right now, sorry.";

      const library = await storageService.loadLibrary();
      const match = library.find(
        (s) =>
          s.title.toLowerCase().includes(query) ||
          s.artist.toLowerCase().includes(query)
      );

      if (match) {
        this.onAddToQueue(match);
        return `Added "${match.title}" to your queue!`;
      } else {
        return `Couldn't find a song matching "${query}" in your library.`;
      }
    }

    // Command: Random / Randomize / Shuffle / Vibe / Surprise (Play random queue)
    if (
      lowerCmd === 'random' ||
      lowerCmd === 'randomize' ||
      lowerCmd === 'shuffle' ||
      lowerCmd === 'vibe' ||
      lowerCmd === 'vibes' ||
      lowerCmd.includes('randomize') ||
      lowerCmd.includes('random mode') ||
      lowerCmd.includes('shuffle mode') ||
      lowerCmd.includes('surprise')
    ) {
      if (this.onShuffle) {
        this.onShuffle(); // Also turn on shuffle for the queue
      }
      
      const library = await storageService.loadLibrary();
      if (library.length === 0) return 'Your library is empty. Try bringing some songs in first!';
      
      const shuffledQueue = [...library].sort(() => Math.random() - 0.5);
      const firstRandomSong = shuffledQueue[0];
      
      if (this.onPlayWithQueue) {
        this.onPlayWithQueue(firstRandomSong, shuffledQueue);
      } else {
        await audioService.loadSong(firstRandomSong);
      }
      
      return `Shuffling your library! Playing ${firstRandomSong.title}.`;
    }

    // Command: Play something specific
    if (lowerCmd.startsWith('play ')) {
      const query = lowerCmd.replace('play ', '').trim();
      if (!query) return 'Play what?';

      const library = await storageService.loadLibrary();
      
      const match = library.find(
        (s) =>
          s.title.toLowerCase().includes(query) ||
          s.artist.toLowerCase().includes(query)
      );

      if (match) {
        await audioService.loadSong(match);
        return `Playing ${match.title} by ${match.artist}`;
      } else {
        return `Song not found in your library.`;
      }
    }

    // Fallback
    return "I didn't quite catch that. Try asking me to play, skip, loop, or add a song!";
  }
}

export const vyzeService = new VyzeService();
