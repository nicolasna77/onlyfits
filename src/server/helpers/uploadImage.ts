const uploadImage = async (imageFile: File, folder: string) => {
  if (imageFile && imageFile.size > 0) {
    const { uploadToVercel } = await import("@/lib/vercel-upload")
    const result = await uploadToVercel(imageFile, folder)

    if (!result.success) {
      return
    }

    return result.url
  }
}

export default uploadImage
