'use client'

import { Check, Flame, X } from "lucide-react"
import { useEffect, useState } from "react"
import Toast from "./Toast";
import { useRouter } from "next/navigation";

function AnimatedChevron({notifId, notif, className}) {
  return (
    <div
      className={`p-2 mx-4 ${className}`}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Left arm */}
        <path
          d={notifId === notif.id ? "M12 12 L4 12" : "M12 12 L6 6"}
          className="transition-all duration-300 ease-in-out"
        />

        {/* Right arm */}
        <path
          d={notifId === notif.id ? "M12 12 L20 12" : "M12 12 L18 6"}
          className="transition-all duration-300 ease-in-out"
        />
      </svg>
    </div>
  );
}

function timeAgo(date) {
  const now = new Date();
  const past = new Date(date);

  const diffInSeconds = Math.floor((now - past) / 1000);

  if (diffInSeconds < 60) {
    return "Just now";
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);

  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""} ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);

  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInDays === 1) {
    return "Yesterday";
  }

  if (diffInDays < 7) {
    return `${diffInDays} days ago`;
  }

  const diffInWeeks = Math.floor(diffInDays / 7);

  if (diffInWeeks < 4) {
    return `${diffInWeeks} week${diffInWeeks > 1 ? "s" : ""} ago`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);

  if (diffInMonths < 12) {
    return `${diffInMonths} month${diffInMonths > 1 ? "s" : ""} ago`;
  }

  const diffInYears = Math.floor(diffInDays / 365);

  return `${diffInYears} year${diffInYears > 1 ? "s" : ""} ago`;
}

const Notifications = ({notifications}) => {
  const [notifId, setNotifId] = useState(null)
  const [openNotif, setOpenNotif] = useState(false)
  const [onReadAll, setOnReadAll] = useState()

  const [toast, setToast] = useState()
  const [toastKind, setToastKind] = useState()

  const router = useRouter()

  useEffect(()=>{
    if(!notifId){
      setOpenNotif(false)
      return
    }
        
    setOpenNotif(true)
    //fill the open div with data
  }, [notifId])

  function SpecificNotification({notif, setNotifId}){
    const type = notif.type

    return(
      <div className='flex flex-col gap-3 p-1 overflow-hidden'>
        <div className='flex justify-end'>
          <span 
            onClick={ ()=>setNotifId(null) }
            className='p-2 text-center rounded-full text-xs bg-black/10 hover:bg-black/5 hover:font-semibold hover:cursor-pointer duration-200'
          >
            X
          </span>
        </div>

        {type==='PAIR_REQUEST' &&
          <div>
            {/* get the senderName, senderImage and handle and */}
            <div className='flex justify-between px-2'>
              <div className='flex items-center gap-3 px-1 pt-1'>
                <img src={notif.senderImage} alt='' className="h-9 w-9 rounded-full object-cover ring-2 ring-purple-500" />
                <div>
                  <p className="text-sm font-semibold">{notif.senderName}</p>
                  <div className='text-xs text-muted'>@{notif.senderHandle}</div>
                </div>
              </div>

              <div className='flex gap-6 items-end'>
                <button onClick={ ()=>{acceptPairRequest(notif.id); setNotifId(null)} } className='flex'>Accept <Check className='text-green-600' /> </button>

                <button onClick={ async()=>{setNotifId(null); await fetch('/api/notifications', {method: 'DELETE', body: JSON.stringify(notif.id)}); router.refresh();} } className='flex'>Ignore <X className='text-red-400' /> </button>
              </div>
            </div>
          </div>
        }
      </div>
    )
  }

  const acceptPairRequest = async(notifId) => {
    const response = await fetch('/api/pair', {
      method: 'POST',
      body: JSON.stringify(notifId)
    })

    if(response.ok){
      setToast('Pair request accepted!')
      setToastKind('success')
    }
    else{
      setToast('Pair request failed')
      setToastKind('error')
    }
  }

  return (
    <div className='pt-6 px-5 sm:px-8 mt-10 mb-10 flex-1'>
      <header className='mt-1.5 font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl'>All your reminders, right here.</header>

      <div className='mt-8 sm:mt-12 flex items-end justify-between'>
        <div>
          <p className="text-sm text-muted">{notifications && `${notifications.length} unread` }</p>
        </div>
        {notifications.length > 0 && <button onClick={onReadAll} className="pb-1.5 text-sm font-semibold text-plum hover:underline">Mark all read</button>}
      </div>

        {notifications?
        <>
          <div className={`mt-5 mb-10 block ${openNotif? 'lg:flex':'lg:block'} gap-2 justify-between `}>
            <ul className=' mt-6 p-2 bg-white/40 rounded-4xl min-w-1/2 space-y-4'>
              {notifications.map((notif)=> 
                <li key={notif.id} >
                  <button onClick={()=>setNotifId(notif.id)}
                    className='w-full'
                  >
                    <div 
                      className={`flex w-full items-start gap-3.5 rounded-[1.4rem] border p-4 text-left transition hover:border-[#CFCABF] hover:bg-plum-soft border-line bg-card`}
                    >
                      {notif.senderImage? 
                        <img src={notif.senderImage} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                      : 
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-clay-soft text-clay"><Flame className="h-5 w-5" /></span>
                      }
                      <div className="min-w-0 flex-1">
                        <p className={`text-[15px] leading-snug font-semibold`}>{notif.text && notif.text}</p>
                        <p className="mt-1 text-xs text-muted">{notif.time? notif.time : timeAgo(notif.createdAt)}</p>
                      </div>

                      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-plum hidden lg:block" />

                      {/* For phone */}
                      <AnimatedChevron className='font-light w-5 h-5 lg:hidden' notifId={notifId} notif={notif} />

                    </div>
                  </button>

                  {/* For phone */}
                  <div 
                    className={`grid ${notif.id === notifId? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'} ${notif.id === notifId? 'pointer-events-auto opacity-100 translate-y-2': 'pointer-events-none opacity-0 translate-y-0'} duration-300 ease-out lg:hidden px-4 w-full`}
                  >
                    <SpecificNotification notif={notif} setNotifId={setNotifId} />
                  </div>
                </li>)
              }
            </ul>
            <div className='text-xs text-black/50 mt-6 mb-10 font-bold w-full text-center'>You're all caught up.</div>

            {/* For Desktop */}
            <div 
              onClick={()=>setNotifId(null)}
              className={`mt-6 p-2 ${openNotif? 'pointer-events-auto translate-x-0 opacity-100':'pointer-events-none translate-x-2 opacity-0'} hidden lg:block w-4/10 duration-400 ease-out`}
            >
              Specific notification {notifId}
            </div>
          </div>
        </>
        :
        <div className='text-black/50 font-bold w-full text-center'>Nothing to see here</div>
        }

        {toast && 
          <Toast toast={toast} setToast={setToast} iconColor={toastKind === 'success' && 'text-green-500'} icon={toastKind === 'error'? TriangleAlert : toastKind === "info" ? Info : Check} />
        }
    </div>
  )
}

export default Notifications