export const dynamic = 'force-dynamic'

import {db} from '@/app/api/tasks/route'
import { auth } from '@/lib/auth'
import { ObjectId } from 'mongodb'
import { headers } from 'next/headers'
import Notifications from '../../../components/Notifications'

const page = async() => {
  const session = await auth.api.getSession({
          headers: await headers()
  })

  const pipeline = [
    {$match: {userId: new ObjectId(session.user.id)}},

    //match the senderId with user, get their [name, handle, image]
    {$lookup: {
      from: 'user',
      localField: 'senderId',
      foreignField: '_id',
      pipeline: [
        {$project: {_id:0 , name:1, image: 1, handle:1}}
      ],
      as: 'senderDetails',
    }},

    //extract name, image and handle
    {$addFields: {
      senderName: {$arrayElemAt: ['$senderDetails.name', 0]},
      senderImage: {$arrayElemAt: ['$senderDetails.image', 0]},
      senderHandle: {$arrayElemAt: ['$senderDetails.handle', 0]},
      id: {$toString: '$_id'}
    }},

    //Delete senderDetails
    {$project: {senderDetails: 0, senderId: 0, userId: 0, _id: 0,}}
  ]

  const notifs = await db.collection('notifications').aggregate(pipeline).toArray() 
  console.log(notifs)

  const notifications = [...notifs]

  return (
    <Notifications notifications ={notifications}/>
  )
}

export default page