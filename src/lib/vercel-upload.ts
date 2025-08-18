"use server"

import { put } from '@vercel/blob'

export async function uploadToVercel(file: File, folder: string = 'uploads') {
  try {
    const blob = await put(`${folder}/${Date.now()}-${file.name}`, file, {
      access: 'public',
    })
    
    return {
      success: true,
      url: blob.url,
    }
  } catch (error) {
    console.error('Upload error:', error)
    return {
      success: false,
      error: 'Failed to upload file',
    }
  }
}