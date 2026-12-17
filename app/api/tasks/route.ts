import { auth } from "@/lib/auth"
import { success } from "better-auth"
import { error } from "console"
import { MongoClient, ObjectId } from "mongodb"
import { headers } from "next/headers"

export const client = new MongoClient(process.env.MONGODB_URI as string)
export const db = client.db('app')

export async function POST(req: Request){
    const session = await auth.api.getSession({
        headers: await headers()
    })

    try{
        if(!session){
            return Response.json(
                { error: 'Must be signed in to add tasks' }, 
                { status: 401 }
            )
        }

        const userId = new ObjectId(session.user.id)

        const {
            taskText,
            date,
            time,
            status
        } = await req.json()

        //Save task
        const result = await db.collection('tasks').insertOne({
            taskText,
            date,
            time,
            status,
            userId,
            createdAt: new Date(),
        })

        return Response.json(
            {
                success: true,
                id: result.insertedId,
            }
        )
    }
    catch(err){
        console.error('Error saving task', err)
        return Response.json(
            { error: 'Failed to add task' }, 
            { status: 500 }
        );
    }
}

export async function GET() {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    try{
        if(!session){
            return Response.json(
                { error: 'Must be signed in to view tasks' }, 
                { status: 401 }
            )
        }

        const urTasks = await db.collection('tasks').aggregate([
            {
                $match: {userId: new ObjectId(session.user.id)}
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
        
        return Response.json(urTasks)
    }
    catch(err){
        console.error('Error fetching tasks from MongoDB', err)

        return Response.json(
            { error: 'Failed to fetch tasks' },
            { status: 500 }
        )
    }
}

export async function PATCH(req: Request){
    const session = await auth.api.getSession({
        headers: await headers()
    })
    if(!session){
        return Response.json(
            { error: 'Not signed in' }, 
            { status: 401 }
        )
    }

    const request = await req.json()
    const {command, id, cloudinaryUrl, redo} = request

    //Update taskStatus
    if(command==='submit-proof'){

        if(cloudinaryUrl){

            const result = await db.collection('tasks').updateOne(
                {_id: new ObjectId(id)}, 
                { $set:{status: 'done', proof: cloudinaryUrl, submittedAt: new Date()} }
            )

            if(!result.acknowledged){
                return Response.json({status: 500})
            }else if(result.matchedCount === 0){
                return Response.json({status: 404})
            }

            return Response.json({success: true}, {status: 200})

        }else{
            return Response.json({error: 'Missing proof url'}, {status: 500})
        }
    }
    else if(command==='redo'){
        
        if(redo){
            const result = await db.collection('tasks')
                .updateOne({_id: new ObjectId(id)}, 
                    { $set:{status: 'pending', redo: redo , proof: null, submittedAt: null} }
            )

            if(!result.acknowledged){
                return Response.json({error: 'Redo command failed'}, {status: 500})
            }

            if(result.matchedCount === 0){
                return Response.json({error: 'No task found'}, {status: 404})
            }

            return Response.json({success: true})
        }else{
            return Response.json({error: 'No redo reason provided'}, {status: 400})
        }
    }
    else if(command==='approve'){

        const result = await db.collection('tasks').updateOne({_id: new ObjectId(id)}, {
            $set: {status: 'approved'}
        })

        if(!result.acknowledged){
            return Response.json({status: 500})
        }else if(result.matchedCount === 0){
            return Response.json({status: 404})
        }

        return Response.json({success: true}, {status: 200})
    }
    else{
        return Response.json(
            {error: 'Task was not updated in MongoDB'},
            {status: 403}
        )
    }
}

export async function DELETE(req: Request){
    const session = await auth.api.getSession({
        headers: await headers()
    })

    try{
        if(!session){
            return Response.json(
                { error: 'Not signed in' }, 
                { status: 401 }
            )
        }

        const {_id } = await req.json()

        //Delete task
        await db.collection('tasks')
                    .deleteOne({_id: new ObjectId(_id)})

        return Response.json(
            {
                success: true,
            }
        )
    }
    catch(err){
        console.error('Error deleting task', err)
        return Response.json(
            { error: 'Failed to delete task' }, 
            { status: 500 }
        );
    }
}