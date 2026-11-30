import { ObjectId } from "mongodb"
import { db } from "../tasks/route"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

export async function DELETE(req: Request){
    const notifId = await req.json()

    const session = auth.api.getSession({
        headers: await headers()
    })

    if(!session){
        return
    }

    await db.collection('notifications').deleteOne({_id: new ObjectId(notifId)})
    return Response.json({}, {status: 200})
}