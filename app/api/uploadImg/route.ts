import { auth } from '@/lib/auth'
import {v2 as cloudinary} from 'cloudinary'
import { headers } from 'next/headers'
import { db } from '../tasks/route'
import { ObjectId } from 'mongodb'

// Configure Cloudinary with your credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

export async function POST(req: Request){
    try{
        const session = await auth.api.getSession({
            headers: await headers()
        })

        if(!session){
            return Response.json({staus: 401})
        }

        const formData = await req.formData()

        const taskId = formData.get('taskId') as string
        const data = await db.collection('tasks').findOne({_id: new ObjectId(taskId)}, {projection: {userId:1, _id:0}})
        const userId = data?.userId
        if(!userId.equals(new ObjectId(session.user.id))){
            return Response.json({status: 401})
        }
        
        //Get the image from the form data
        const file = formData.get('image') as File

        console.log(file, 'file from /api/uploadImg')

        //Convert the file to a format Cloudinary can use
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        //Upload to Cloudinary
        const result = await cloudinary.uploader.upload(
            `data:${file.type};base64,${buffer.toString('base64')}`,
            {folder: 'taskProofs'}
        )

        const cloudinaryUrl = result.url
        return Response.json(cloudinaryUrl)
    }catch(err){
        console.error(err)
        return Response.json({error: err}, {status: 500})
    }
}