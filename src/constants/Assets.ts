export const DEFAULT_ART = require('../../assets/default-art.png');

export const SONG_COVERS = [
  require('../assets/covers/songs/cover_1.png'),
  require('../assets/covers/songs/cover_2.png'),
  require('../assets/covers/songs/cover_3.png'),
  require('../assets/covers/songs/cover_4.png'),
  require('../assets/covers/songs/cover_5.png'),
  require('../assets/covers/songs/cover_6.png'),
  require('../assets/covers/songs/cover_7.png'),
  require('../assets/covers/songs/cover_8.png'),
  require('../assets/covers/songs/cover_9.png'),
  require('../assets/covers/songs/cover_10.png'),
];

export const PLAYLIST_COVERS = [
  require('../assets/covers/songs/cover_2.png'),
  require('../assets/covers/songs/cover_5.png'),
  require('../assets/covers/songs/cover_8.png'),
];

export const getSongArt = (song: { id: string, albumArt?: string | null }) => {
  if (song.albumArt) return { uri: song.albumArt };
  
  // Use id to pick a consistent random cover
  const charSum = song.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const index = Math.abs(charSum) % SONG_COVERS.length;
  return SONG_COVERS[index];
};

export const getPlaylistArt = (playlistId: string) => {
  const charSum = playlistId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const index = Math.abs(charSum) % PLAYLIST_COVERS.length;
  return PLAYLIST_COVERS[index];
};
