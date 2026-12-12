import { ChevronUp, Heart, Play, SlidersHorizontal, X, Bookmark } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { getArtist, getFriend, getTrack } from '../api'
import { playFull, playPreview, preload } from '../audio'
import { brand } from '../brand'
import Inspector from '../components/Inspector'
import Logo from '../components/Logo'
import SwipeCard, { type CardHandle } from '../components/SwipeCard'
import { addSong } from '../integrations'
import { useLibrary } from '../store/library'
import { usePlayer } from '../store/player'
import { useTaste } from '../store/taste'
import { showToast } from '../store/toast'
import type { Reaction } from '../types'

export default function Discover({ onArtist }: { onArtist: (id: string) => void }) {
  const { feed, friendFeed, inspectorOn, react, restart, closeFriendFeed, toggleInspector } = useTaste()
  const ids = friendFeed?.ids ?? feed
  const friend = getFriend(friendFeed?.friendId ?? '')
  const save = useLibrary((s) => s.save)
  const started = usePlayer((s) => s.trackId !== null)
  const card = useRef<CardHandle>(null)
  const shownAt = useRef(Date.now())
  const track = getTrack(ids[0] ?? '')

  useEffect(() => {
    shownAt.current = Date.now()
    preload(ids.slice(1, 3).flatMap((id) => getTrack(id) ?? []))
  }, [ids])

  // A new seed can drop ids that an old persisted feed still holds.
  useEffect(() => {
    if (ids.length && !track) restart()
  }, [ids, track, restart])

  const onReact = (kind: Reaction) => {
    if (!track) return
    if (kind === 'save') {
      save(track.id)
      showToast({ text: 'Saved for later' })
    }
    if (kind === 'like') void addSong({ id: track.id, title: track.title, artist: getArtist(track.artistId).name })
    react(track, kind, Date.now() - shownAt.current < 3000)
    playHead()
  }

  const playHead = () => {
    const { feed, friendFeed } = useTaste.getState()
    const next = getTrack((friendFeed?.ids ?? feed)[0] ?? '')
    if (next) playPreview(next)
  }

  const leaveFriend = () => {
    closeFriendFeed()
    playHead()
  }

  useEffect(() => {
    if (!started || !track) return
    const onKey = (e: KeyboardEvent) => {
      // Keys belong to an open dialog, not to the card behind it.
      if (e.repeat || document.querySelector('[role=dialog]')) return
      if (e.key === 'ArrowRight') card.current?.fling('like')
      else if (e.key === 'ArrowLeft') card.current?.fling('dislike')
      else if (e.key === 'ArrowUp') onArtist(track.artistId)
      else if (e.key === 'ArrowDown') onReact('save')
      else if (e.key === 'Enter') playFull(track)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!track) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <p>{friend ? `That's all of ${friend.name}'s picks.` : "You're all caught up."}</p>
        <button onClick={friend ? leaveFriend : restart} className="rounded-full bg-brand px-5 py-2 font-medium text-black">{friend ? 'Back to your feed' : 'Start over'}</button>
      </div>
    )
  }

  const round = 'rounded-full bg-panel p-3 active:scale-95'
  return (
    <div className="mx-auto flex h-full w-full max-w-md flex-col gap-3 p-3">
      <div className="flex items-center justify-between">
        <Logo className="text-xl font-bold lg:invisible" />
        <button onClick={toggleInspector} className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs ${inspectorOn ? 'bg-brand text-black' : 'bg-panel'}`}>
          <SlidersHorizontal size={14} /> Algorithm Inspector
        </button>
      </div>
      {friend && (
        <div className="flex items-center justify-between rounded-full bg-panel py-1 pl-4 pr-1 text-sm">
          <span>Swiping <b style={{ color: friend.color }}>{friend.name}'s</b> picks</span>
          <button onClick={leaveFriend} className="rounded-full bg-white/10 px-3 py-1 text-xs">Exit</button>
        </div>
      )}
      {inspectorOn && <Inspector track={track} />}
      <div className="relative min-h-[220px] flex-1">
        <SwipeCard
          key={track.id}
          handle={card}
          track={track}
          onReact={onReact}
          onTap={() => playFull(track)}
          onUp={() => onArtist(track.artistId)}
        />
      </div>
      <div className="flex items-center justify-center gap-4">
        <button aria-label="Nope" className={`${round} text-rose-500`} onClick={() => card.current?.fling('dislike')}><X /></button>
        <button aria-label="Save for later" className={round} onClick={() => onReact('save')}><Bookmark /></button>
        <button aria-label="Play full song" className="rounded-full bg-brand p-3 text-black active:scale-95" onClick={() => playFull(track)}><Play /></button>
        <button aria-label="Artist profile" className={round} onClick={() => onArtist(track.artistId)}><ChevronUp /></button>
        <button aria-label="Like" className={`${round} text-accent`} onClick={() => card.current?.fling('like')}><Heart /></button>
      </div>
      {!started && (
        <button onClick={() => playPreview(track)} className="no-hover fixed inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-ink/95">
          <img src="/icons/mark.png" alt="" className="h-28 w-28" />
          <span className="text-brand text-4xl font-black">{brand.name}</span>
          <span className="text-white/60">{brand.tagline}</span>
          <span className="mt-4 rounded-full bg-brand px-8 py-3 font-semibold text-black">Start listening</span>
        </button>
      )}
    </div>
  )
}
