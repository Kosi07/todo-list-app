'use client'

import {signOut} from '@/lib/client-side-auth-client'
import { useRouter } from 'next/navigation';
const SignOutBtn = ({className}) => {
  const router = useRouter()
  
  return (
  <button
    onClick={() => {
      signOut();
      router.push('/sign-in');
    }}
    className={`h-14 w-30 mx-2 p-2
      flex items-center justify-center gap-2
      rounded-2xl border border-black
      bg-ink font-display font-semibold text-clay
      transition-all duration-200 ease-in-out
      hover:bg-[#F8E4DA] active:scale-[.99]
      ${className}`}
  >
    Sign Out
  </button>
  )
}

export default SignOutBtn