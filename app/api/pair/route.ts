import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { db } from "../tasks/route"
import { ObjectId } from "mongodb"

export async function POST(req: Request){
    const notifId = await req.json()

    const session = await auth.api.getSession({
        headers: await headers()
    })

    if(!session){
        return Response.json({error: 'Need to be signed'} ,{status: 401})
    }

    const result = await db.collection('notifications').findOne({_id: new ObjectId(notifId)}, {projection: {senderId: 1, _id: 0}})
    const senderId = result?.senderId

    const pair = await db.collection('pairs').findOne({
        $or: [
            {inviter: senderId, invitee: new ObjectId(session.user.id)},
            {inviter: new ObjectId(session.user.id), invitee: senderId}
        ]
    })

    if(pair){
      return Response.json({error: 'Pair already exists'}, {status: 400})
    }

    if(!pair){
        await db.collection('pairs').insertOne({inviter: new ObjectId(session.user.id), invitee: senderId, createdAt: new Date()})

        //Delete pair notif
        await db.collection('notifications').deleteOne({_id: new ObjectId(notifId)})
        
        //send senderId notif that his pair request was accepted
    }
    
    return Response.json({success: true}, {status: 200})
}