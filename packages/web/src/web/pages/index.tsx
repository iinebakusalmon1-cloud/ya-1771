import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { ArrowDown, ArrowUp, Bookmark, ChevronDown, ChevronUp, CircleHelp, Clapperboard, Compass, ExternalLink, Film, Heart, Link2, ListVideo, Maximize, Mountain, Pause, Play, Plus, Share2, Upload, Volume2, VolumeX, X } from 'lucide-react';
import { type Clip, feed, isYouTube, readIds, readYouTubeId, youtubeClip } from './shortwave-data';
import './shortwave.css';

const clock = (number: number) => `${Math.floor(number / 60)}:${String(Math.floor(number % 60)).padStart(2, '0')}`;

function RoundButton({ label, children, onClick, disabled, pressed }: { label: string; children: ReactNode; onClick: () => void; disabled?: boolean; pressed?: boolean }) {
  return <button className={`round ${pressed ? 'on' : ''}`} aria-label={label} title={label} onClick={onClick} disabled={disabled} aria-pressed={pressed}>{children}</button>;
}

export default function Index() {
  const [personal, setPersonal] = useState<Clip[]>([]);
  const [view, setView] = useState<'feed' | 'saved'>('feed');
  const [selected, setSelected] = useState(() => feed.find(clip => `#${clip.id}` === window.location.hash)?.id ?? feed[0].id);
  const [saved, setSaved] = useState(() => readIds('shortwave-saved'));
  const [liked, setLiked] = useState(() => readIds('shortwave-liked'));
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);
  const [modal, setModal] = useState<'add' | 'help' | null>(null);
  const [tab, setTab] = useState<'url' | 'file'>('url');
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const shareDialog = useRef<HTMLDialogElement>(null);
  const lastWheel = useRef(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const objects = useRef<string[]>([]);
  const suppressClick = useRef(0);
  const all = [...feed, ...personal];
  const clips = view === 'saved' ? all.filter(clip => saved.includes(clip.id)) : all;
  const index = Math.max(0, clips.findIndex(clip => clip.id === selected));
  const clip = clips[index];
  const clipId = clip?.id;
  const isEmbed = !!clip?.youtubeId;

  useEffect(() => { try { localStorage.setItem('shortwave-saved', JSON.stringify(saved.filter(id => feed.some(c => c.id === id)))); } catch { /* storage unavailable */ } }, [saved]);
  useEffect(() => { try { localStorage.setItem('shortwave-liked', JSON.stringify(liked.filter(id => feed.some(c => c.id === id)))); } catch { /* storage unavailable */ } }, [liked]);
  useEffect(() => () => { for (const url of objects.current) URL.revokeObjectURL(url); }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 2400);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    const player = video.current;
    setElapsed(0); setDuration(0); setFailed(false); setPlaying(false);
    if (player) void player.play().catch(() => {});
  }, [clipId]);
  useEffect(() => {
    if (modal && !dialog.current?.open) dialog.current?.showModal();
    if (!modal && dialog.current?.open) dialog.current.close();
  }, [modal]);
  useEffect(() => {
    if (shareUrl && !shareDialog.current?.open) shareDialog.current?.showModal();
    if (!shareUrl && shareDialog.current?.open) shareDialog.current.close();
  }, [shareUrl]);

  function change(step: number) {
    const next = clips[index + step];
    if (next) setSelected(next.id);
  }
  function togglePlay() {
    const player = video.current;
    if (!player || failed) return;
    if (player.paused) void player.play().catch(() => setNotice('動画を再生できませんでした'));
    else player.pause();
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (modal || shareUrl || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input,textarea,select,[contenteditable="true"]')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); change(e.key === 'ArrowDown' ? 1 : -1); }
      if (e.code === 'Space' && !target?.closest('button,a')) { e.preventDefault(); togglePlay(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function switchView(next: 'feed' | 'saved') {
    if (view === next) return;
    setView(next);
    if (next === 'saved' && !saved.includes(selected)) setSelected(all.find(item => saved.includes(item.id))?.id ?? feed[0].id);
  }
  function openAdd() { setError(''); setInput(''); setTab('url'); setModal('add'); }
  function addClip(src: string, title: string) {
    const id = `personal-${crypto.randomUUID()}`;
    setPersonal(old => [...old, { id, src, title, creator: '追加した動画', category: 'マイ動画', description: 'このセッションで追加した動画です。', tone: '#794f67' }]);
    setView('feed'); setSelected(id); setModal(null); setNotice('動画を追加しました');
  }
  function swipeEnd(x: number, y: number) {
    const start = touch.current;
    touch.current = null;
    if (start && Math.abs(start.y - y) > 40 && Math.abs(start.y - y) > Math.abs(start.x - x)) {
      suppressClick.current = performance.now() + 400;
      change(start.y > y ? 1 : -1);
    }
  }
  function addUrl(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const url = new URL(input.trim());
      if (isYouTube(url.hostname)) {
        const id = readYouTubeId(url);
        if (!id) { setError('YouTube Shortsの動画ページのURLを入力してください。'); return; }
        const item = youtubeClip(id, '追加したYouTube動画');
        if (!all.some(clip => clip.id === item.id)) setPersonal(old => [...old, item]);
        setView('feed'); setSelected(item.id); setModal(null); setNotice('YouTube動画を開きました');
        return;
      }
      if (url.protocol !== 'https:' || url.username || url.password) { setError('https:// から始まる動画の直接URLを入力してください。'); return; }
      let title = url.pathname.split('/').filter(Boolean).at(-1) ?? '追加した動画';
      try { title = decodeURIComponent(title); } catch { /* keep encoded file name */ }
      addClip(url.href, title.replace(/\.(mp4|webm|ogv|mov)$/i, '') || '追加した動画');
    } catch { setError('有効なURLを入力してください。'); }
  }
  function handleFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith('video/') && !/\.(mp4|webm|ogv|mov)$/i.test(file.name)) { setError('MP4やWebMなどの動画ファイルを選んでください。'); return; }
    const url = URL.createObjectURL(file);
    objects.current.push(url);
    addClip(url, file.name.replace(/\.[^.]+$/, ''));
  }
  async function share() {
    if (!clip) return;
    if (!clip.source && clip.src.startsWith('blob:')) { setNotice('端末内の動画ファイルは共有できません'); return; }
    const link = feed.some(item => item.id === clip.id) ? `${window.location.origin}${window.location.pathname}#${clip.id}` : clip.source ?? clip.src;
    try { await navigator.clipboard.writeText(link); setNotice('リンクをコピーしました'); }
    catch { setShareUrl(link); }
  }
  function fullscreen() {
    const el = frame.current;
    if (document.fullscreenElement) { void document.exitFullscreen().catch(() => setNotice('全画面を解除できませんでした')); return; }
    if (el?.requestFullscreen) void el.requestFullscreen().catch(() => setNotice('この環境では全画面表示を使えません'));
    else {
      const player = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
      if (player?.webkitEnterFullscreen) player.webkitEnterFullscreen();
      else setNotice('この環境では全画面表示を使えません');
    }
  }

  const others = clip ? [...clips.slice(index + 1), ...clips.slice(0, index)] : [];
  const isSaved = !!clip && saved.includes(clip.id);
  const isLiked = !!clip && liked.includes(clip.id);

  return <div className="sw-app" onWheel={e => {
    if (modal || shareUrl || Math.abs(e.deltaY) < 20 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const now = performance.now();
    if (now - lastWheel.current < 480) { lastWheel.current = now; return; }
    lastWheel.current = now; change(e.deltaY > 0 ? 1 : -1);
  }}>
    <aside className="sw-sidebar">
      <button className="brand" onClick={() => { switchView('feed'); setSelected(feed[0].id); }}><img src="/shortwave.svg" alt=""/><span>Short<span>wave</span><small>ショート動画プレーヤー</small></span></button>
      <div className="side-group"><p className="side-label">メニュー</p><nav aria-label="メインメニュー">
        <button className={`side-link ${view === 'feed' ? 'current' : ''}`} aria-current={view === 'feed' ? 'page' : undefined} onClick={() => switchView('feed')}><Compass size={19}/>おすすめ</button>
        <button className={`side-link ${view === 'saved' ? 'current' : ''}`} aria-current={view === 'saved' ? 'page' : undefined} onClick={() => switchView('saved')}><Bookmark size={18}/>保存済み {saved.length > 0 && <span className="nav-count">{saved.length}</span>}</button>
      </nav></div>
      <div className="side-bottom"><div className="side-rule"/><button className="side-link" onClick={() => setModal('help')}><CircleHelp size={18}/>使い方</button><span className="side-credit">Shortwave <span>/</span> ショート動画</span></div>
    </aside>
    <main className="sw-main">
      <header className="sw-header"><button className="mobile-brand" aria-label="おすすめに戻る" onClick={() => { switchView('feed'); setSelected(feed[0].id); }}><img src="/shortwave.svg" alt=""/><span>Short<span>wave</span></span></button><div className="heading"><h1>{view === 'feed' ? 'おすすめ' : '保存済み'}</h1><p>{view === 'feed' ? '縦スクロールで、次の動画へ。' : 'あとで見たい動画は、ここから。'}</p></div><button className="add-button" onClick={openAdd}><Plus size={19}/><span>動画を追加</span></button></header>
      {clip ? <div className={`workspace ${isEmbed ? 'youtube-workspace' : ''}`}>
        <section className="watch" aria-label="動画プレーヤー">
          <div className="player-row">
            {isEmbed ? <div className="youtube-column">
              <div className="youtube-frame">
                <iframe key={clip.youtubeId} title={`${clip.title} — YouTube`} src={`https://www.youtube.com/embed/${clip.youtubeId}?autoplay=1&mute=1&playsinline=1&hl=ja`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
              </div>
              <div className="youtube-meta" onTouchStart={e => { const p = e.touches[0]; if (p) touch.current = { x:p.clientX, y:p.clientY }; }} onTouchEnd={e => { const p = e.changedTouches[0]; if (p) swipeEnd(p.clientX, p.clientY); }}>
                <div><h2>{clip.title}</h2><p>{clip.creator}<span className="swipe-hint"> · ここを上下にスワイプ</span></p></div>
                <a className="youtube-link" href={clip.source} target="_blank" rel="noopener" onClick={e => { if (performance.now() < suppressClick.current) e.preventDefault(); }} aria-label="YouTubeで開く"><ExternalLink size={15}/><span>YouTubeで開く</span></a>
              </div>
            </div> : (
            <div className="frame" ref={frame} onTouchStart={e => { const p = e.touches[0]; touch.current = p ? { x:p.clientX, y:p.clientY } : null; }} onTouchEnd={e => {
              const p = e.changedTouches[0]; if (p) swipeEnd(p.clientX, p.clientY);
            }}>
              {/* eslint-disable-next-line jsx-a11y/media-has-caption -- Samples are silent; captions are not available for arbitrary user-supplied videos. */}
              <video aria-label={clip.title} key={clip.id} ref={video} src={clip.src} poster={clip.poster} muted={muted} autoPlay playsInline loop preload="metadata" onCanPlay={() => setFailed(false)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false); }} onLoadedMetadata={e => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)} onTimeUpdate={e => setElapsed(e.currentTarget.currentTime)}/>
              <button className="media-hit" aria-label={playing ? '一時停止' : '再生'} onClick={() => { if (performance.now() > suppressClick.current) togglePlay(); }} disabled={failed}>{!playing && !failed && <span><Play fill="currentColor" size={27}/></span>}</button>
              {failed && <div className="media-error"><Film size={27}/><strong>動画を再生できません</strong><p>直接URLやファイル形式をご確認ください。</p><button onClick={openAdd}>別の動画を追加</button></div>}
              <div className="player-top"><span className="format"><Clapperboard size={13}/> SHORTS</span><button className="sound" aria-label={clip.silent ? 'この動画には音声がありません' : muted ? 'ミュート解除' : 'ミュート'} title={clip.silent ? 'この動画には音声がありません' : muted ? 'ミュート解除' : 'ミュート'} onClick={() => clip.silent ? setNotice('この動画には音声がありません') : setMuted(!muted)}>{muted || clip.silent ? <VolumeX size={18}/> : <Volume2 size={18}/>}</button></div>
              <div className="player-info"><div className="creator"><span style={{ background: clip.tone }}><Mountain size={15}/></span>{clip.creator}{clip.source && <a href={clip.source} target="_blank" rel="noreferrer" title="動画の出典（Pexels）" aria-label="動画の出典（Pexels）"><ExternalLink size={13}/></a>}</div><h2>{clip.title}</h2><p>{clip.description}</p><span className="tag"># {clip.category}</span></div>
              <div className="transport"><button aria-label={playing ? '一時停止する' : '再生する'} onClick={togglePlay} disabled={failed}>{playing ? <Pause size={15} fill="currentColor"/> : <Play size={15} fill="currentColor"/>}</button><span>{clock(elapsed)} / {duration ? clock(duration) : clip.duration ?? '0:00'}</span><button className="fullscreen" aria-label="全画面表示" onClick={fullscreen}><Maximize size={16}/></button><input aria-label="再生位置" type="range" min="0" max={duration || 1} step="0.05" value={Math.min(elapsed, duration)} disabled={!duration || failed} style={{ '--progress': `${duration ? elapsed / duration * 100 : 0}%` } as React.CSSProperties} onChange={e => { if (video.current) { video.current.currentTime = Number(e.target.value); setElapsed(video.current.currentTime); } }}/></div>
            </div>
            )}
            <div className="actions"><div><RoundButton label={isLiked ? 'いいねを取り消す' : 'いいね'} pressed={isLiked} onClick={() => setLiked(old => old.includes(clip.id) ? old.filter(c => c !== clip.id) : [...old, clip.id])}><Heart size={22}/></RoundButton><span>いいね</span></div><div><RoundButton label={isSaved ? '保存を解除' : '保存'} pressed={isSaved} onClick={() => { setSaved(old => old.includes(clip.id) ? old.filter(c => c !== clip.id) : [...old, clip.id]); setNotice(isSaved ? '保存を解除しました' : '保存済みに追加しました'); }}><Bookmark size={21}/></RoundButton><span>保存</span></div><div><RoundButton label="共有" onClick={() => void share()}><Share2 size={20}/></RoundButton><span>共有</span></div><div className="step-buttons"><RoundButton label="前の動画" onClick={() => change(-1)} disabled={index === 0}><ChevronUp size={23}/></RoundButton><RoundButton label="次の動画" onClick={() => change(1)} disabled={index >= clips.length - 1}><ChevronDown size={23}/></RoundButton></div></div>
          </div>
          <div className="watch-footer"><span className="keys"><kbd><ArrowUp size={12}/></kbd><kbd><ArrowDown size={12}/></kbd><span>キーで動画を切り替え</span></span><span className="position">{String(index + 1).padStart(2, '0')} <span>/</span> {String(clips.length).padStart(2, '0')}</span></div>
        </section>
        <aside className="queue" aria-label="動画一覧"><div className="queue-heading"><span className="queue-icon"><ListVideo size={19}/></span><div><h2>{view === 'feed' ? '次に見る' : '保存リスト'}</h2><p>{view === 'feed' ? 'おすすめのショート動画' : '保存済みのショート動画'}</p></div></div>
          {others.length ? <div className="queue-list">{others.map(item => <button key={item.id} className="queue-item" onClick={() => setSelected(item.id)}><span className="thumbnail">{item.poster ? <img src={item.poster} alt=""/> : <Film size={19}/>}<span className="thumb-play"><Play size={13} fill="currentColor"/></span></span><span className="queue-copy"><strong>{item.title}</strong><small>{item.category}{item.duration ? ` · ${item.duration}` : ''}</small></span></button>)}</div> : <p className="queue-empty">ほかの動画はありません。</p>}
          <p className="queue-note"><span/>一部のサンプル映像：<a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">Pexels</a></p>
        </aside>
      </div> : <section className="empty"><Bookmark size={31}/><h2>保存した動画はありません</h2><p>動画の保存ボタンを押すと、ここに表示されます。</p><button className="add-button" onClick={() => switchView('feed')}>おすすめを見る</button></section>}
    </main>
    <nav className="bottom-nav" aria-label="モバイルメニュー"><button className={view === 'feed' ? 'current' : ''} onClick={() => switchView('feed')}><Compass size={20}/>おすすめ</button><button className={view === 'saved' ? 'current' : ''} onClick={() => switchView('saved')}><Bookmark size={19}/>保存済み</button><button onClick={() => setModal('help')}><CircleHelp size={20}/>使い方</button></nav>
    <dialog className="sw-modal" aria-label={modal === "add" ? "動画を追加" : "Shortwaveの使い方"} ref={dialog} onClose={() => setModal(null)}>
      <div className="modal-inner"><button className="modal-close" aria-label="閉じる" onClick={() => setModal(null)}><X size={21}/></button>
        {modal === 'add' ? <><span className="modal-icon"><Clapperboard size={24}/></span><h2>動画を追加</h2><p>YouTube ShortsのURL、動画の直接URL、端末内の動画ファイルを追加できます。</p><div className="modal-tabs"><button className={tab === 'url' ? 'active' : ''} onClick={() => { setTab('url'); setError(''); }}><Link2 size={16}/>URLで追加</button><button className={tab === 'file' ? 'active' : ''} onClick={() => { setTab('file'); setError(''); }}><Upload size={16}/>動画ファイル</button></div>
          {tab === 'url' ? <form onSubmit={addUrl}><label htmlFor="clip-url">動画のURL</label><input aria-label="動画のURL" id="clip-url" type="url" placeholder="https://www.youtube.com/shorts/…" value={input} onChange={e => { setInput(e.target.value); setError(''); }} required/><p className="modal-note">YouTubeの動画ページや、MP4などへの直接URLに対応しています。</p><button className="add-button" type="submit"><Play size={16}/>追加して再生</button></form> : <div className="file-pane"><label htmlFor="clip-file">動画ファイルを選択</label><input aria-label="動画ファイルを選択" id="clip-file" type="file" accept="video/*,.mp4,.webm,.ogv,.mov" onChange={e => handleFile(e.target.files?.[0])}/><p className="modal-note">ファイルはアップロードされず、このタブ内だけで再生されます。</p></div>}
          {error && <p className="input-error" role="alert">{error}</p>}</> : modal === 'help' ? <><span className="modal-icon"><CircleHelp size={24}/></span><h2>Shortwaveの使い方</h2><ul><li>上下ボタンで動画を切り替えます。PCはプレーヤーの外でスクロールや上下キー、スマホはYouTube動画の下にあるタイトル欄を上下にスワイプしても切り替えられます。</li><li>動画をタップすると再生・一時停止。保存したサンプルは同じブラウザの「保存済み」に残ります。</li><li>「動画を追加」から、利用許可のある直接URLや手元のファイルを再生できます。追加動画はこのタブ内だけで表示されます。</li></ul><p className="modal-note">YouTubeの埋め込みで再生できない動画は「YouTubeで開く」から視聴できます。</p></> : null}
      </div>
    </dialog>
    <dialog className="sw-modal" aria-label="動画を共有" ref={shareDialog} onClose={() => setShareUrl('')}><div className="modal-inner"><button className="modal-close" aria-label="閉じる" onClick={() => setShareUrl('')}><X size={21}/></button><h2>動画を共有</h2><p>リンクをコピーしてください。</p><input aria-label="共有リンク" readOnly value={shareUrl} onFocus={e => e.currentTarget.select()}/></div></dialog>
    {notice && <output className="toast">{notice}</output>}
  </div>;
}
