import { ChevronUp, Heart, Pause, Play, SlidersHorizontal, X, Bookmark } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { getArtist, getFriend, getTrack, loadMore } from '../api'
import { play, playOrPause, preload } from '../audio'
import Inspector from '../components/Inspector'
import Logo from '../components/Logo'
import SwipeCard, { type CardHandle } from '../components/SwipeCard'
import { activeId, addSong } from '../integrations'
import { useConnections } from '../store/connections'
import { useLibrary } from '../store/library'
import { usePlayer } from '../store/player'
import { useTaste } from '../store/taste'
import { dismissToast } from '../store/toast'
import { commitPending, offerUndo } from '../store/undo'
import type { Reaction } from '../types'

const MORE_AT = 4

export default function Discover({ onArtist }: { onArtist: (id: string) => void }) {
  const { feed, friendFeed, inspectorOn, react, restart, closeFriendFeed, toggleInspector } = useTaste()
  const ids = friendFeed?.ids ?? feed
  const friend = getFriend(friendFeed?.friendId ?? '')
  const card = useRef<CardHandle>(null)
  const playing = usePlayer((s) => s.isPlaying && s.trackId === ids[0])
  const shownAt = useRef(Date.now())
  const track = getTrack(ids[0] ?? '')

  useEffect(() => {
    shownAt.current = Date.now()
    preload(ids.slice(1, 3).flatMap((id) => getTrack(id) ?? []))
  }, [ids])

  // No start screen: cue the first song. If the browser blocks autoplay,
  // audio.ts starts it on the first tap or key press.
  useEffect(() => {
    if (track && !usePlayer.getState().trackId) play(track)
  }, [track])

  // Fetch more before the feed runs out. The ten seeded songs are never reordered by this.
  useEffect(() => {
    if (!friendFeed && ids.length <= MORE_AT) void loadMore().then((more) => useTaste.getState().append(more))
  }, [friendFeed, ids.length])

  // A new seed can drop ids that an old persisted feed still holds.
  useEffect(() => {
    if (ids.length && !track) restart()
  }, [ids, track, restart])

  const onReact = (kind: Reaction) => {
    if (!track) return
    const { feed, friendFeed, genre, mood, artist } = useTaste.getState()
    const wasSaved = useLibrary.getState().saved.includes(track.id)
    if (kind === 'save') useLibrary.getState().save(track.id)
    react(track, kind, Date.now() - shownAt.current < 3000)
    playHead()

    const song = { id: track.id, title: track.title, artist: getArtist(track.artistId).name }
    const playlist = useConnections.getState().defaults[activeId()]
    dismissToast()
    offerUndo({
      label: kind === 'save' ? 'Saved for later' : kind === 'dislike' ? 'Skipped' : playlist ? `Adding to ${playlist.name}` : 'Liked',
      commit: kind === 'like' ? () => void addSong(song) : undefined,
      undo: () => {
        // Songs that loaded since the swipe stay at the end of the feed.
        const loaded = useTaste.getState().feed.filter((id) => !feed.includes(id))
        useTaste.setState({ feed: [...feed, ...loaded], friendFeed, genre, mood, artist })
        if (!wasSaved) useLibrary.getState().remove(track.id)
        play(track)
      },
    })
  }

  const playHead = () => {
    const { feed, friendFeed } = useTaste.getState()
    const next = getTrack((friendFeed?.ids ?? feed)[0] ?? '')
    if (next) play(next)
  }

  const leaveFriend = () => {
    commitPending() // undoing afterwards would reopen the friend's feed
    closeFriendFeed()
    playHead()
  }

  useEffect(() => {
    if (!track) return
    const onKey = (e: KeyboardEvent) => {
      // Keys belong to an open dialog, not to the card behind it.
      if (e.repeat || document.querySelector('[role=dialog]')) return
      // Enter on a focused button or tab presses it.
      if (e.key === 'Enter' && e.target instanceof Element && e.target.closest('button, a, input, summary')) return
      if (e.key === 'ArrowRight') card.current?.fling('like')
      else if (e.key === 'ArrowLeft') card.current?.fling('dislike')
      else if (e.key === 'ArrowUp') onArtist(track.artistId)
      else if (e.key === 'ArrowDown') onReact('save')
      else if (e.key === 'Enter') playOrPause(track)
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
        <button onClick={friend ? leaveFriend : restart} className="rounded-full bg-brand px-5 py-2 font-medium text-onaccent">{friend ? 'Back to your feed' : 'Start over'}</button>
      </div>
    )
  }

  const round = 'rounded-full bg-panel p-3 active:scale-95'
  return (
    <div className="mx-auto flex h-full w-full max-w-md flex-col gap-3 p-3">
      <div className="flex items-center justify-between">
        <Logo className="text-xl font-bold lg:invisible" />
        <button onClick={toggleInspector} className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs ${inspectorOn ? 'bg-brand text-onaccent' : 'bg-panel'}`}>
          <SlidersHorizontal size={14} /> Algorithm Inspector
        </button>
      </div>
      {friend && (
        <div className="flex items-center justify-between rounded-full bg-panel py-1 pl-4 pr-1 text-sm">
          <span>Swiping <b>{friend.name}'s</b> picks</span>
          <button onClick={leaveFriend} className="rounded-full bg-fg/10 px-3 py-1 text-xs">Exit</button>
        </div>
      )}
      {inspectorOn && <Inspector track={track} />}
      <div className="relative min-h-[220px] flex-1">
        <SwipeCard
          key={track.id}
          handle={card}
          track={track}
          onReact={onReact}
          onTap={() => playOrPause(track)}
          onUp={() => onArtist(track.artistId)}
        />
      </div>
      <div className="flex items-center justify-center gap-4">
        <button aria-label="Nope" className={`${round} text-danger`} onClick={() => card.current?.fling('dislike')}><X /></button>
        <button aria-label="Save for later" className={round} onClick={() => onReact('save')}><Bookmark /></button>
        <button aria-label={playing ? 'Pause song' : 'Play song'} className="rounded-full bg-brand p-3 text-onaccent active:scale-95" onClick={() => playOrPause(track)}>{playing ? <Pause /> : <Play />}</button>
        <button aria-label="Artist profile" className={round} onClick={() => onArtist(track.artistId)}><ChevronUp /></button>
        <button aria-label="Like" className={`${round} text-gold`} onClick={() => card.current?.fling('like')}><Heart /></button>
      </div>
    </div>
  )
}
