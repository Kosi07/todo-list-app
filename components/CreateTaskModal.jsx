"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Plus,
} from "lucide-react"

const texts = [ 
  'Seize the day!',
  '',
  'What needs to be done?',
  'Buy bread and tea',
  'Wash dirty clothes',
  'Sweep my room 🧹',
  'Read page 103',
  'Do 5 pushups 💪',
  'Call Mom & Dad ❤️',
  'Save the world, duh!',
  '',
]

export default function CreateTaskModal({ onClose, className, setTasks }) {
  const [taskText, setTitle] = useState("")
  const [date, setDate] = useState("");
  const [time, setTime] = useState("18:00")

  const [displayedText, setDisplayedText] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [textArrayIndex, setTextArrayIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    if (!isActive) return;

    const currentText = texts[textArrayIndex];
    const speed = isDeleting ? 50 : 100;

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        // Typing forward
        if (currentIndex < currentText.length) {
          setDisplayedText(currentText.substring(0, currentIndex + 1));
          setCurrentIndex(prev => prev + 1);
        } else {
          // Finished typing, wait then start deleting
          setTimeout(() => setIsDeleting(true), 2000);
        }
      } 
      else {
        // Deleting backward
        if (currentIndex > 0) {
          setDisplayedText(currentText.substring(0, currentIndex - 1));
          setCurrentIndex(prev => prev - 1);
        } else {
          // Finished deleting, move to next text
          setIsDeleting(false);
          setTextArrayIndex((prev) => (prev + 1) % texts.length); //For an infinite loop
        }
      }
    }, speed);

    return () => clearTimeout(timeout);
  }, [currentIndex, isDeleting, textArrayIndex, isActive])

  const handleSubmit = async(e) => {
    e.preventDefault()

    onClose?.()

    if (!taskText.trim()) return;

    const response = await fetch('/api/tasks', { 
      method: 'POST',
      body: JSON.stringify({
        taskText: taskText.trim(),
        date,
        time,
        status: 'pending',
      })
    })

    if(response.ok){
      //refetch tasks and setTasks
      const data = await fetch('/api/tasks')
      const urTasks = await data.json()
      const tasks = urTasks.map(task => ({owner: 'you', ...task}))
      setTasks(prev=> [...prev.filter(t => t.owner!=='you'), ...tasks] )
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#e8e7df] bg-white px-3 py-3 text-[13px] text-[#35372f] outline-none transition placeholder:text-[#b3b2aa] focus:border-[#7b9b73]";

  const labelClass =
    "mb-2 block text-xs font-semibold text-[#42443d]";

  return (
    <div
      className={`${className? className : ''} flex items-end justify-center p-0 sm:items-center sm:p-5`}
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-task-taskText"
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-115 max-h-[92dvh] rounded-t-[22px] border border-[#e9e7df] bg-[#fffefa] shadow-2xl sm:rounded-[22px]"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#efeee9] px-5 py-5 sm:px-6 sm:py-6">
          <h2
              id="create-task-taskText"
              className="mt-2 text-[22px] font-semibold text-[#292b26]"
          >
              Create a new task
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-5 px-5 py-5 sm:px-6">
            {/* Task name */}
            <div>
              <label htmlFor="task-taskText" className={labelClass}>
                Task name
              </label>

              <input
                id="task-taskText"
                autoFocus
                required
                value={taskText}
                onFocus={()=>setIsActive(false)}
                onBlur={()=>setIsActive(true)}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={displayedText + (isActive? '|' : '')}
                className={inputClass}
              />
            </div>

            {/* Date and time */}
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label htmlFor="task-date" className={labelClass}>
                  Due date
                </label>

                <div className="flex h-11 items-center gap-2 rounded-xl border border-[#e8e7df] bg-white px-2.5 focus-within:border-[#7b9b73]">
                  <CalendarDays size={16} className="shrink-0 text-[#85857b]" />
                  <input
                    id="task-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full min-w-0 bg-transparent text-[11px] text-[#46483f] outline-none"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label htmlFor="task-time" className={labelClass}>
                  Due time
                </label>

                <div className="flex h-11 items-center gap-2 rounded-xl border border-[#e8e7df] bg-white px-2.5 focus-within:border-[#7b9b73]">
                  <Clock3 size={16} className="shrink-0 text-[#85857b]" />
                  <input
                    id="task-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full min-w-0 bg-transparent text-[12px] text-[#46483f] outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 flex justify-end gap-2 border-t border-[#efeee9] bg-[#faf9f5] px-5 py-4 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="h-10.5 rounded-xl border border-[#e6e5de] bg-white px-5 text-xs font-semibold text-[#686960] transition hover:bg-[#f5f4ef]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!taskText.trim()}
              className="flex h-10.5 items-center justify-center gap-2 rounded-xl border border-[#64875b] bg-[#64875b] px-5 text-xs font-semibold text-white transition hover:bg-[#527749] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={17} />
              Create task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
