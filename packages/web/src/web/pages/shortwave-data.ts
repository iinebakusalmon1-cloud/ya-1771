export type Clip = {
  id: string;
  title: string;
  creator: string;
  description: string;
  category: string;
  tone: string;
  src: string;
  poster?: string;
  duration?: string;
  source?: string;
  silent?: boolean;
  youtubeId?: string;
};

const sample = (clip: Omit<Clip, 'src' | 'poster' | 'silent'>): Clip => ({
  ...clip, src: `/videos/${clip.id}.mp4`, poster: `/images/${clip.id}.webp`, silent: true,
});

export const samples = [
  sample({ id: 'forest', title: '雲の海を、ひとりじめ。', creator: '自然の風景', description: '朝日が昇る森を、雲より少し高いところから。', category: '自然', tone: '#315f4b', duration: '0:11', source: 'https://www.pexels.com/video/aerial-view-of-forest-landscape-at-sunrise-32634790/' }),
  sample({ id: 'city', title: '夜の街を見下ろして', creator: '街の風景', description: '街灯が描く、夜の交差点。', category: '街', tone: '#835034', duration: '0:19', source: 'https://www.pexels.com/video/aerial-night-view-of-illuminated-city-streets-30065144/' }),
  sample({ id: 'cat', title: '気ままな猫のひとやすみ', creator: '動物の風景', description: 'ちょっと眠そうな表情に、ひと息。', category: '動物', tone: '#8e633d', duration: '0:12', source: 'https://www.pexels.com/video/cat-26693912/' }),
  sample({ id: 'planet', title: '赤い惑星に近づいて', creator: '宇宙の風景', description: '暗闇に浮かぶ、赤い惑星。', category: '宇宙', tone: '#814c47', duration: '0:15', source: 'https://www.pexels.com/video/856857/' }),
  sample({ id: 'mist', title: '霧がほどける山あい', creator: '自然の風景', description: '山の稜線を、ゆっくりと流れる霧。', category: '自然', tone: '#435b57', duration: '0:04', source: 'https://www.pexels.com/video/stunning-mountain-aerial-view-with-fog-38075752/' }),
];

const validVideoId = /^[A-Za-z0-9_-]{11}$/;
export const isYouTube = (host: string) => /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(host);

export function readYouTubeId(url: URL): string | null {
  if (url.protocol !== 'https:' || !isYouTube(url.hostname) || url.username || url.password) return null;
  const [path, id] = url.pathname.split('/').filter(Boolean);
  const candidate = /(^|\.)youtu\.be$/.test(url.hostname) ? path
    : ['shorts', 'embed', 'live'].includes(path ?? '') ? id
    : path === 'watch' ? url.searchParams.get('v') : null;
  return candidate && validVideoId.test(candidate) ? candidate : null;
}

export function youtubeClip(youtubeId: string, title: string, creator = 'YouTube', category = 'Shorts'): Clip {
  return {
    id: `yt-${youtubeId}`, youtubeId, title, creator, category, tone: '#9e273c',
    src: '', description: '', poster: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    source: `https://www.youtube.com/shorts/${youtubeId}`,
  };
}

export const feed = [
  youtubeClip('3H7MXBjx1t4', 'キツネの耳は、なぜこんなに大きい？', 'BBC Earth', '動物'),
  youtubeClip('ErMd-Y1H3Ac', '宇宙ステーションから見た赤いオーロラ', 'Al Jazeera English', '宇宙'),
  youtubeClip('1y13Z-NYPbo', 'おなかが空いたネコ科の動物たち', 'BBC', '動物'),
  youtubeClip('tLwYBc4OQY4', '見たことのないオーロラ', 'The Weather Channel', '自然'),
  ...samples,
];

export function readIds(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  } catch { return []; }
}
