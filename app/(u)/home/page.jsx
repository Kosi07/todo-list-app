export const dynamic = 'force-dynamic'

import Main from '@/components/Main'
import {db} from '@/app/api/tasks/route'
import { ObjectId } from 'mongodb'
import {auth} from '@/lib/auth'
import { headers } from 'next/headers'
import UnpairedInvite from '@/components/UnpairedInvite'

const page = async() => {
  const session = await auth.api.getSession({
      headers: await headers()
  })

  const userId = session.user.id
  const name = session.user.name
  const profilePic = session.user.image
  const handle = session.user.handle

  let urInfo
  let otherInfo

  //fetch pair
  const pair = await db.collection('pairs').findOne({
    $or: [
      {inviter: new ObjectId(userId)},
      {invitee: new ObjectId(userId)}
    ]
  })

  if(pair){
    //find tasks with ur userId
    const urTasks = await db.collection('tasks').aggregate([
      {
        $match: {userId: new ObjectId(userId)}
      },

      {
        $addFields: {
          id: {$toString: '$_id'},
          userId: {$toString: '$userId'}
        }
      },

      {
        $project: {_id:0}
      },
    ]).toArray()

    //find other's info from user collection
    let otherId
    if( pair.inviter.equals(new ObjectId(userId)) ){
      otherId = pair.invitee
    }
    else if( pair.invitee.equals(new ObjectId(userId)) ){
      otherId = pair.inviter
    }

    const other = await db.collection('user').findOne({_id: otherId}, {projection: {name:1, image:1, handle:1, _id:0}})
  
    //find other's tasks with other's userId
    const otherTasks = await db.collection('tasks').aggregate([
      {
        $match:  {userId: otherId}
      },

      {
        $addFields: {
          id: {$toString: '$_id'},
          userId: {$toString: '$userId'},
        }
      },

      {
        $project: {_id:0}
      },
    ]).toArray()

    urInfo = {name: name, profilePic: profilePic, handle: handle, tasks: urTasks} 
    otherInfo = {name: other.name, profilePic: other.image, handle: other.handle, tasks: otherTasks}
  }

  return (
    <>
      {pair?
        <Main urInfo={urInfo} otherInfo={otherInfo} />
      :
        <UnpairedInvite name={name} handle={handle} profilePic={profilePic} />
      }
    </>
  )
}

export default page