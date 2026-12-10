'use client'

import { Suspense } from "react";

const SignIn = () => {  
  return (
    <Suspense fallback={<div>Loading sign-in...</div>}>
      <SignIn />
    </Suspense>
  )
}

export default SignIn