import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "../tasks/route";
import { ObjectId } from "mongodb";

export async function PATCH(req: Request){
    const {id, emoji} = await req.json()
    const session = await auth.api.getSession({headers: await headers()})

    if(!session){
        return Response.json({status: 401})
    }

    const result = await db.collection('tasks').updateOne({_id: new ObjectId(id)}, 
        {
            $set: 
            {reaction: emoji}
        }
    )

    if (result.acknowledged){
        return Response.json({status: 200})
    }

    return Response.json({status: 500})
}