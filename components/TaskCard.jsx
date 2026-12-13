import { Check, Clock, ImageIcon, RotateCcw, SmilePlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import timeAgo from "../lib/timeAgo";

const EMOJIS = ["🔥", "👏", "💪", "❤️", '👍', '❗', '‼️']

const formatDate = (date) => {
  //date = '2026-12-16'
  let formattedDate

  const future = new Date(date)

  const newFuture = future.setHours(0, 0, 0, 0)
  const today = new Date().setHours(0, 0, 0, 0)

  if(newFuture < today){
    formattedDate = timeAgo(date)
    return [formattedDate, date]
  }

  const difference = newFuture - today

  const diffInSecs = difference/1000
  if(diffInSecs <= 24 * 60 * 60){
    formattedDate = 'Today'
  }else if(diffInSecs <= 36 * 60 * 60){
    formattedDate = 'Tomorrow'
  }else if(diffInSecs <= 48 * 60 * 60){
    formattedDate = 'Next Tomorrow'
  }else {
    formattedDate = future.toDateString().split('2')[0]
  }
  return [formattedDate, date]
}

function Reactions({ task, viewerIsOwner, partnerName }) {
  const [open, setOpen] = useState(false)
  let prevEmoji = useRef(task.reaction || '')
  const [emoji, setEmoji] = useState(task.reaction || '')

  useEffect(()=>{
    const updateReaction = async() => {
      if(!emoji.trim() || emoji === prevEmoji.current) return

      const id = task.id
      const response = await fetch('/api/reaction', {
        method: 'PATCH',
        body: JSON.stringify({id, emoji})
      })

      if(!response.ok){
        //reverse ui
        setEmoji(prevEmoji.current)
      }else{
        prevEmoji.current = emoji
      }
    }

    updateReaction()
  }, [emoji])

  if (viewerIsOwner && !task.reaction) return null;

  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
      {emoji && 
        <span title={`${viewerIsOwner? partnerName : 'You'} reacted`}
          className={`flex h-7 items-center gap-1 rounded-full border px-2 text-sm ${!viewerIsOwner? "border-clay/30 bg-clay-soft" : "border-plum-line bg-plum-soft"}`}>
          <span aria-hidden>{emoji}</span>
          <span className="text-xs font-medium text-muted">{viewerIsOwner? partnerName: 'You'}</span>
        </span>
      }
      {!viewerIsOwner && (
        <div className="relative">
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Add reaction"
            className="grid h-7 w-7 place-items-center rounded-full border border-line bg-card text-muted hover:border-clay">
            <SmilePlus className="h-4 w-4" />
          </button>
          {open && (
            <div role="menu" className="absolute left-0 top-9 z-20 flex gap-1 rounded-full border border-line bg-card p-1.5 shadow-lg animate-sheet">
              {EMOJIS.map((e) => (
                <button key={e} role="menuitem" onClick={() => { setEmoji(e); setOpen(false); }}
                  className={`grid h-9 w-9 place-items-center rounded-full text-lg hover:bg-paper active:scale-90 ${e === emoji ? "bg-clay-soft" : ""}`}>
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Spinner({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-7 w-7 motion-safe:animate-spin text-plum ${className}`} fill="none" role="img" aria-label="Awaiting review">
      <circle cx="12" cy="12" r="9.5" stroke="#DDD5F2" strokeWidth="2.5" />
      <path d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function TaskCard({ task, viewerIsOwner, onToggle, onOpen, partnerName }) {
  const reviewer = partnerName
  const needsMyReview = task.status === "done" && !viewerIsOwner

  const base = "group flex items-center gap-4 rounded-[1.4rem] border p-4 pr-3.5 sm:p-5 sm:pr-4 transition-colors";
  const tone =
    task.status === "done" ? "border-plum-line bg-plum-soft"
    : task.status === "approved" ? "border-moss-line bg-moss-soft/60"
    : "border-line bg-card";

  const leading =
    task.status === "approved" ? (
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-moss text-white shadow-[0_4px_10px_-3px_rgba(75,138,96,.6)] animate-pop">
        <Check className="h-4 w-4" strokeWidth={3} />
      </span>
    ) : task.status === "done" ? (
      <Spinner className="shrink-0" />
    ) : viewerIsOwner ? (
      <button
        role="checkbox" aria-checked="false" aria-label={`Mark “${task.taskText}” done and add proof`}
        onClick={() => onToggle(task)}
        className="h-7 w-7 shrink-0 rounded-full border-2 border-[#B9B4AA] bg-card transition hover:border-clay hover:bg-clay-soft active:scale-90"
      />
    ) : (
      <span className="h-7 w-7 shrink-0 rounded-full border-2 border-dashed border-[#CFCABF]" aria-hidden />
    );

  const label =
    task.status === "done" ? (
      <>
        <p className="mt-1 text-sm font-semibold text-plum">
          {needsMyReview ? "Needs your review" : `Waiting for ${reviewer}’s approval`}
        </p>
        <p className="text-xs text-muted">
          Submitted {task.submittedAt ? timeAgo(task.submittedAt) : `${task.minsAgo} min ago`}
        </p>
      </>
    ) : task.status === "approved" ? (
      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-moss">
        <Check className="h-4 w-4" strokeWidth={2.5} /> Approved
      </p>
    ) : (
      <>
        {task.date && (
          <p className="mt-1 flex items-center gap-2 text-sm text-muted"><Clock className="h-4 w-4" /> <span>{formatDate(task.date)[0]}</span> {task.time}</p>
        )}
        {task.redo && (
          <p className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-clay">
            <RotateCcw className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{reviewer} asked for a redo{task.redo !== true ? `: “${task.redo}”` : ""}</span>
          </p>
        )}
        {!viewerIsOwner && <p className="mt-1 text-xs text-muted">Still to do</p>}
      </>
    );

  return (
    <li className={`${base} ${tone}`}>
      {leading}
      <div className="min-w-0 flex-1">
        <p className={`font-display text-[1.05rem] font-semibold leading-snug sm:text-lg ${task.status === "approved" ? "text-muted line-through decoration-[#B9B4AA]" : ""}`}>
          {task.taskText}
        </p>
        {label}
        <Reactions task={task} partnerName={partnerName} viewerIsOwner={viewerIsOwner} />
      </div>

      {task.proof ? (
        <button
          onClick={() => onOpen(task)}
          aria-label={`View proof for ${task.taskText}`}
          className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-black/5 shadow-sm transition active:scale-95 sm:h-16 sm:w-16"
        >
          <img src={task.proof} alt="" className="h-full w-full object-cover" />
          <span className="absolute bottom-1 right-1 grid h-5 w-5 place-items-center rounded-md bg-black/55 text-white backdrop-blur">
            <ImageIcon className="h-3 w-3" />
          </span>
        </button>
      ) : viewerIsOwner ? (
        <button onClick={() => onToggle(task)} className="shrink-0 rounded-full px-3 py-2 text-sm font-semibold text-clay hover:bg-clay-soft">
          Add proof
        </button>
      ) : null}
    </li>
  );
}