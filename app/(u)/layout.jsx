export const dynamic = 'force-dynamic'

import Navigation from "@/components/Nav"
import {auth} from '@/lib/auth'
import { headers } from "next/headers"
import {db} from '@/app/api/tasks/route'
import { ObjectId } from "mongodb"

let partner 

const layout = async({children}) => {
  let user
  let partnerId

  try{
    const session = await auth.api.getSession(
      {headers: await headers()}
    )

    user = session.user

    if(!partner){
      const pair = await db.collection('pairs').findOne({
        $or: [
          {inviter: new ObjectId(user.id)},
          {invitee: new ObjectId(user.id)},
        ]
      })

      if( pair.inviter.equals(new ObjectId(user.id)) ){
        partnerId = pair.invitee 
      }
      else if( pair.invitee.equals(new ObjectId(user.id)) ){
        partnerId = pair.inviter 
      }

      partner = await db.collection('user').findOne({_id: partnerId}, {projection: {name:1, image:1, handle:1, _id:0}})
    } 
  }
  catch(e){
    console.error('ERROR: ', e)
  }

  return (
    <div className='flex flex-row'>
      <Navigation user={user} partner={partner} /> 
      {children}
    </div>
  )
}

export default layout