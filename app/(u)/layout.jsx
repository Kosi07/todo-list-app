import Navigation from "@/components/Nav"
import {auth} from '@/lib/auth'
import { headers } from "next/headers"

const layout = async({children}) => {
  let user

  try{
    const session = await auth.api.getSession(
      {headers: await headers()}
    )

    user = session.user
  }
  catch(e){}

  return (
    <div className='flex flex-row'>
      <Navigation user={user} /> 
      {children}
    </div>
  )
}

export default layout