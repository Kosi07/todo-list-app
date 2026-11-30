export const dynamic = "force-dynamic"

import {auth} from '@/lib/auth'
import { headers } from 'next/headers'
import InviteeWaiting from '../../../components/InviteeWaiting'
import {db} from '@/app/api/tasks/route'
import SignOutBtn from '../../../components/SignOutBtn'
import { redirect } from 'next/navigation'
import { ObjectId } from 'mongodb'

let notificationId

const page = async({params}) => {
  const {handle} = await params
  //If no session, sign in and return here
  //if handle exists in db, send pair request to handle{Tell user ur pair request has been sent}
  //else{This user does not exist}
  const session = await auth.api.getSession({
    headers: await headers()
  })

  if (!session) {
    redirect(`/sign-in?redirect=/invite/${handle}`)
  }

  const handleExists = await db.collection('user').findOne({handle}, {projection: {email: 0, emailVerified: 0}})

  const pair = await db.collection('pairs').findOne({
      $or: [
          {inviter: handleExists._id, invitee: new ObjectId(session.user.id)},
          {inviter: new ObjectId(session.user.id), invitee: handleExists._id}
      ]
  })

  const receiverId = handleExists._id
  const senderId = new ObjectId(session.user.id)
  if(handleExists){
    if(!pair){
      //store a notification in the db

      if(!handleExists._id.equals(new ObjectId(session.user.id))){      
        const existingNotification = await db.collection("notifications").findOne({
          userId: receiverId,
          senderId: senderId,
          type: 'PAIR_REQUEST',
          isRead: false
        });

        if (!existingNotification){
          const result = await db.collection('notifications').insertOne({
            userId: receiverId,
            senderId: senderId,
            type: 'PAIR_REQUEST',
            text: `@${session.user.handle} wants to pair with you`,
            isRead: false,
            createdAt: new Date()
          })

          if(result.acknowledged){
            notificationId = result.insertedId.toString()
          }
        }
        else{
          notificationId = existingNotification._id.toString()
        }
      }
    }
    else{
      alert('Person has already formed a pair')
    }
  }

  return (
    <main className='bg-paper'>
      {(new ObjectId(session.user.id) ).equals(handleExists._id)?
        <>
        <div>You can't pair with yourself</div>

        <SignOutBtn />
        </>
      :
        pair && handleExists?
        <div>@{handle} has already paired with someone</div>
      :
        handleExists?
          <div>
            <InviteeWaiting user={session.user} inviter={handleExists} pairExists={pair} notificationId={notificationId}/>
          </div>
        :
          <div>This user '@{handle}' does not exist</div>
      }
    </main>
  )
}

export default page