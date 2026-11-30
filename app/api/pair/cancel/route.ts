import {db} from '@/app/api/tasks/route'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { ObjectId } from 'mongodb'

export async function POST(req: Request){
    const {notificationId} = await req.json()
    const session = await auth.api.getSession(
        {headers: await headers()}
    )

    if(session){
        const result = await db.collection('notifications').deleteOne({_id: new ObjectId(notificationId), senderId: new ObjectId(session.user.id)})
        
        return Response.json({success: true})
    }
    else{
        return Response.json({error: 'Must be signed in'}, {status: 401})
    }
}