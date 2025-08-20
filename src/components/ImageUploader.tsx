"use client"

import {
  deleteUserImage,
  uploadUserImage,
  type ImageType,
} from "@/services/ImageUpload"
import { ImagePlusIcon, Loader2, XIcon } from "lucide-react"
import Image from "next/image"
import { useRef, useState, type ChangeEvent } from "react"
import { toast } from "sonner"

type ImageUploaderProps = {
  imageType: ImageType
  currentImageUrl?: string
  onImageUpdate?: (newUrl: string) => void
  className?: string
  size?: "sm" | "md" | "lg"
}

export default function ImageUploader({
  imageType,
  currentImageUrl,
  onImageUpdate,
  className = "",
  size = "md",
}: ImageUploaderProps) {
  const [loading, setLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState(currentImageUrl || "")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const sizeClasses = {
    sm: imageType === "avatar" ? "size-16" : "h-24",
    md: imageType === "avatar" ? "size-20" : "h-32",
    lg: imageType === "avatar" ? "size-32" : "h-48",
  }
  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (file) {
      handleUpload(file)
    }
  }
  const handleUpload = async (file: File) => {
    try {
      setLoading(true)

      const formData = new FormData()
      formData.append("image", file)

      const result = await uploadUserImage(formData, imageType)

      if ("error" in result) {
        toast.error(result.error.message)

        return
      }

      setImageUrl(result.url)
      onImageUpdate?.(result.url)
      toast.success(result.message)
    } catch (error) {
      console.error("Upload error:", error)
      toast.error("Erreur lors de l'upload")
    } finally {
      setLoading(false)
    }
  }
  const handleDelete = async () => {
    try {
      setLoading(true)

      const result = await deleteUserImage(imageType)

      if ("error" in result) {
        toast.error(result.error.message)

        return
      }

      setImageUrl("")
      onImageUpdate?.("")
      toast.success(result.message)
    } catch (error) {
      console.error("Delete error:", error)
      toast.error("Erreur lors de la suppression")
    } finally {
      setLoading(false)
    }
  }
  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  if (imageType === "avatar") {
    return (
      <div className={`relative ${sizeClasses[size]} ${className}`}>
        <div className="border-background bg-muted relative flex size-full items-center justify-center overflow-hidden rounded-full border-4 shadow-xs shadow-black/10">
          {imageUrl && imageUrl.trim() !== "" && (
            <Image
              src={imageUrl}
              className="size-full object-cover"
              width={80}
              height={80}
              alt="Photo de profil"
            />
          )}
          <button
            type="button"
            className="focus-visible:border-ring focus-visible:ring-ring/50 absolute flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-[color,box-shadow] outline-none hover:bg-black/80 focus-visible:ring-[3px] disabled:opacity-50"
            onClick={openFileDialog}
            disabled={loading}
            aria-label="Changer la photo de profil"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <ImagePlusIcon size={16} aria-hidden="true" />
            )}
          </button>

          {imageUrl && imageUrl.trim() !== "" && !loading && (
            <button
              type="button"
              className="focus-visible:border-ring focus-visible:ring-ring/50 absolute top-0 right-0 flex size-6 cursor-pointer items-center justify-center rounded-full bg-red-500 text-white transition-[color,box-shadow] outline-none hover:bg-red-600 focus-visible:ring-[3px]"
              onClick={handleDelete}
              aria-label="Supprimer la photo de profil"
            >
              <XIcon size={12} aria-hidden="true" />
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="sr-only"
          aria-label="Télécharger une photo de profil"
        />
      </div>
    )
  }

  // Banner uploader
  return (
    <div className={`${sizeClasses[size]} ${className}`}>
      <div className="bg-muted relative flex size-full items-center justify-center overflow-hidden">
        {imageUrl && imageUrl.trim() !== "" && (
          <Image
            className="size-full object-cover"
            src={imageUrl}
            alt="Image de bannière"
            width={512}
            height={96}
          />
        )}
        <div className="absolute inset-0 flex items-center justify-center gap-2">
          <button
            type="button"
            className="focus-visible:border-ring focus-visible:ring-ring/50 z-50 flex size-10 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-[color,box-shadow] outline-none hover:bg-black/80 focus-visible:ring-[3px] disabled:opacity-50"
            onClick={openFileDialog}
            disabled={loading}
            aria-label={
              imageUrl
                ? "Changer l'image de bannière"
                : "Télécharger une image de bannière"
            }
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <ImagePlusIcon size={16} aria-hidden="true" />
            )}
          </button>
          {imageUrl && imageUrl.trim() !== "" && !loading && (
            <button
              type="button"
              className="focus-visible:border-ring focus-visible:ring-ring/50 z-50 flex size-10 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-[color,box-shadow] outline-none hover:bg-black/80 focus-visible:ring-[3px]"
              onClick={handleDelete}
              aria-label="Supprimer l'image de bannière"
            >
              <XIcon size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="sr-only"
        aria-label="Télécharger une image de bannière"
      />
    </div>
  )
}
