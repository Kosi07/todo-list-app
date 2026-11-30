'use client'

import {signOut} from '@/lib/client-side-auth-client'
import { useRouter } from 'next/router';
const SignOutBtn = () => {
  return (
    <button onClick={()=>{signOut(); useRouter.push('/home')} }>Sign Out</button>
  )
}

export default SignOutBtn