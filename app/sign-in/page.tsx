'use client'

import { Suspense } from "react";
import SignIn from '@/components/SignIn'

const Page = () => {  
  return (
    <Suspense fallback={<div>Loading sign-in...</div>}>
      <SignIn />
    </Suspense>
  )
}

export default Page