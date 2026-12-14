import { auth } from "@/lib/auth"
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

        const email = session.user.email

        //Get Tasks
        const tasks = await db.collection('tasks')
                                .find({email: email}, 

                                    { 
                                        projection: { 
                                                        _id: 1,
                                                        taskText: 1,
                                                        taskStatus: 1
                                                    } 
                                    }
                                )
                                .toArray();
        
        return Response.json(tasks);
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
    const {command, id, imgFormData=null} = request

    //Update taskStatus
    if(command==='submit-proof-to-partner'){
        if(imgFormData){
            //save to cloudinary and return cloudinary url
            const response = await fetch('/api/uploadImg', {
                method: 'POST', 
                body: imgFormData
            })

            if(response.ok){
                const cloudinaryUrl = await response.json()

                const result = await db.collection('tasks').updateOne(
                    {_id: new ObjectId(id)}, 
                    { $set:{status: 'done', proof: cloudinaryUrl} }
                )

                if(!result.acknowledged){
                    return Response.json({status: 500})
                }
            }
        }
    }
    else if(command==='redo'){
        //
        await db.collection('tasks')
                    .updateOne({_id: new ObjectId(id)}, 
                        { $set:{taskStatus: 'in-progress'} }
                    )
    }
    else{
        return Response.json(
            {error: 'Task was not updated in MongoDB'},
            {status: 403}
        )
    }

    return Response.json(
        {
            success: true,
        }
    )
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