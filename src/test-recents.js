function normalizeRecentSong(value) {
  if (!value || typeof value !== 'object') return null;
  const raw = value;
  if (!raw.id || !raw.title) return null;
  return {
    id: String(raw.id),
    title: String(raw.title),
    uri: raw.uri ? String(raw.uri) : '',
    artist: raw.artist ? String(raw.artist) : 'Unknown',
  };
}

const MAX_RECENTS = 10;
function computeNewRecents(song, currentRecents) {
  const normalizedSong = normalizeRecentSong(song);
  if (!normalizedSong) return Array.isArray(currentRecents) ? currentRecents : [];
  
  const filtered = (Array.isArray(currentRecents) ? currentRecents : [])
    .filter((s) => s !== null && s.id !== normalizedSong.id);
    
  return [normalizedSong, ...filtered].slice(0, MAX_RECENTS);
}

// Simulate user click
const prevRecents = [
  { id: '1', title: 'S1', uri: 'a' },
  { id: '2', title: 'S2', uri: 'b' },
  { id: '3', title: 'S3', uri: 'c' }
];

const newRecents = computeNewRecents(prevRecents[1], prevRecents);
console.log(newRecents);
