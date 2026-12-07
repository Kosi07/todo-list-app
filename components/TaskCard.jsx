export default function TaskCard({ task, viewerIsOwner, onToggle, onOpen, onReact }) {
  const reviewer = PEOPLE[other(task.owner)];
  const needsMyReview = task.status === "pending" && !viewerIsOwner;

  const base = "group flex items-center gap-4 rounded-[1.4rem] border p-4 pr-3.5 sm:p-5 sm:pr-4 transition-colors";
  const tone =
    task.status === "pending" ? "border-plum-line bg-plum-soft"
    : task.status === "approved" ? "border-moss-line bg-moss-soft/60"
    : "border-line bg-card";

  const leading =
    task.status === "approved" ? (
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-moss text-white shadow-[0_4px_10px_-3px_rgba(75,138,96,.6)] animate-pop">
        <Check className="h-4 w-4" strokeWidth={3} />
      </span>
    ) : task.status === "pending" ? (
      <Spinner className="shrink-0" />
    ) : viewerIsOwner ? (
      <button
        role="checkbox" aria-checked="false" aria-label={`Mark “${task.title}” done and add proof`}
        onClick={() => onToggle(task)}
        className="h-7 w-7 shrink-0 rounded-full border-2 border-[#B9B4AA] bg-card transition hover:border-clay hover:bg-clay-soft active:scale-90"
      />
    ) : (
      <span className="h-7 w-7 shrink-0 rounded-full border-2 border-dashed border-[#CFCABF]" aria-hidden />
    );

  const label =
    task.status === "pending" ? (
      <>
        <p className="mt-1 text-sm font-semibold text-plum">
          {needsMyReview ? "Needs your review" : `Waiting for ${reviewer.name}’s approval`}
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
        {task.due && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><Clock className="h-4 w-4" /> {task.due}</p>
        )}
        {task.redo && (
          <p className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-clay">
            <RotateCcw className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{reviewer.name} asked for a redo{task.redo !== true ? `: “${task.redo}”` : ""}</span>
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
          {task.title}
        </p>
        {label}
        <Reactions task={task} viewerIsOwner={viewerIsOwner} onReact={onReact} />
      </div>

      {task.proof ? (
        <button
          onClick={() => onOpen(task)}
          aria-label={`View proof for ${task.title}`}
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