import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from './lib/auth'
import { headers } from 'next/headers'

export async function proxy(request: NextRequest) {
    const route = request.url.split('/')[3]
    let session
    console.log(route, 'from proxy.ts')

    try{
      session = await auth.api.getSession({
        headers: await headers()
      })
  }catch(e){}

    if(!session){
       return NextResponse.redirect(new URL(`/sign-in?redirect=/${route}`, request.url))
    }
}

export const config = {
  matcher: [
    // Exclude API routes, static files, image optimizations, and .png files
    '/((?!api|_next/static|_next/image|sign-in|invite).*)',
  ],
}