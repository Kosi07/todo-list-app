import {v2 as cloudinary} from 'cloudinary'

// Configure Cloudinary with your credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

export async function POST(req: Request){
    try{
        //Get the image from the form data
        const formData = await req.formData()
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
        return Response.json({error: err}, {status: 500})
    }
}