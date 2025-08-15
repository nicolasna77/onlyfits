"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { addContent } from "@/services/Content"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  AtSign,
  Globe,
  Hash,
  ImageIcon,
  Loader2,
  Lock,
  MapPin,
  Smile,
  Users,
  Video,
  X,
} from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Suspense, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

const formSchema = z.object({
  title: z
    .string()
    .min(3, "Le titre doit contenir au moins 3 caractères")
    .max(100, "Le titre ne peut pas dépasser 100 caractères"),
  description: z
    .string()
    .max(1000, "La description ne peut pas dépasser 1000 caractères")
    .optional(),
  type: z.enum(["text", "video", "image", "pdf"], {
    required_error: "Veuillez sélectionner un type de fichier",
  }),
  url: z
    .string()
    .url("Veuillez entrer une URL valide")
    .min(1, "L'URL est requise"),
  thumbnail: z
    .string()
    .url("Veuillez entrer une URL de miniature valide")
    .optional()
    .or(z.literal("")),
  isPublic: z.boolean(),
})

type FormValues = z.infer<typeof formSchema>

type CreatePostFormProps = {
  onSuccess?: () => void
}

function CreatePostFormContent({ onSuccess }: CreatePostFormProps) {
  const [loading, setLoading] = useState(false)
  const [showUrlDialog, setShowUrlDialog] = useState(false)
  const [urlInput, setUrlInput] = useState("")
  const [postContent, setPostContent] = useState("")
  const [selectedImages, setSelectedImages] = useState<string[]>([])
  const [audience, setAudience] = useState("public")
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const maxCharacters = 1000

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "image",
      url: "",
      thumbnail: "",
      isPublic: true,
    },
  })

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Simuler l'upload et générer une URL temporaire
      const tempUrl = URL.createObjectURL(file)
      form.setValue("url", tempUrl)

      // Ajouter à la grille d'images
      setSelectedImages([...selectedImages, tempUrl])

      // Détecter le type de fichier
      if (file.type.startsWith("image/")) {
        form.setValue("type", "image")
      } else if (file.type.startsWith("video/")) {
        form.setValue("type", "video")
      } else if (file.type === "application/pdf") {
        form.setValue("type", "pdf")
      } else {
        form.setValue("type", "text")
      }

      toast.success(`Fichier "${file.name}" ajouté`)
    }
  }

  const removeImage = (index: number) => {
    const newImages = selectedImages.filter((_, i) => i !== index)
    setSelectedImages(newImages)

    // Si c'était la dernière image, reset l'URL
    if (newImages.length === 0) {
      form.setValue("url", "")
    }
  }

  const handleUrlSubmit = () => {
    if (urlInput.trim()) {
      form.setValue("url", urlInput.trim())

      // Auto-détecter le type basé sur l'URL
      const url = urlInput.toLowerCase()
      if (
        url.includes("youtube.com") ||
        url.includes("youtu.be") ||
        url.includes("vimeo.com")
      ) {
        form.setValue("type", "video")
      } else if (url.match(/\.(jpg|jpeg|png|gif|webp)$/)) {
        form.setValue("type", "image")
        setSelectedImages([...selectedImages, urlInput.trim()])
      } else if (url.match(/\.pdf$/)) {
        form.setValue("type", "pdf")
      } else {
        form.setValue("type", "text")
      }

      setShowUrlDialog(false)
      setUrlInput("")
      toast.success("URL ajoutée avec succès")
    }
  }

  const getAudienceIcon = () => {
    switch (audience) {
      case "public":
        return <Globe className="h-4 w-4" />
      case "friends":
        return <Users className="h-4 w-4" />
      case "private":
        return <Lock className="h-4 w-4" />
      default:
        return <Globe className="h-4 w-4" />
    }
  }

  const getAudienceLabel = () => {
    switch (audience) {
      case "public":
        return "Public"
      case "friends":
        return "Amis"
      case "private":
        return "Privé"
      default:
        return "Public"
    }
  }

  async function onSubmit(data: FormValues) {
    console.log("🚀 Données du formulaire:", data)

    try {
      setLoading(true)

      // Validation côté client
      if (!data.title.trim()) {
        toast.error("Le titre est requis")
        return
      }
      if (!data.url.trim()) {
        toast.error("Du contenu (fichier ou URL) est requis")
        return
      }

      console.log("📤 Envoi vers addContent...")

      const result = await addContent({
        ...data,
        thumbnail: data.thumbnail || undefined,
        description: data.description || undefined,
      })

      console.log("📥 Réponse de addContent:", result)

      if (!result || ("error" in result && result.error)) {
        const errorMsg =
          result?.error?.message || "Une erreur inconnue est survenue"
        console.error("❌ Erreur du serveur:", result?.error)
        toast.error(errorMsg)
        return
      }

      console.log("✅ Succès!")
      toast.success("Contenu créé avec succès !")

      // Reset du formulaire
      form.reset()
      setPostContent("")
      setSelectedImages([])
      setAudience("public")

      onSuccess?.()
      router.refresh()
    } catch (error) {
      console.error("💥 Erreur catch:", error)
      toast.error("Une erreur est survenue lors de la création")
    } finally {
      setLoading(false)
    }
  }

  const hasContent =
    form.watch("title") || postContent || selectedImages.length > 0

  return (
    <Card className="w-full mx-auto rounded-3xl shadow-xl backdrop-blur-lg transition-all">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <Avatar className="w-11 h-11 ring-2 ring-primary/10">
            <AvatarImage src="/default-avatar.png" alt="Profil utilisateur" />
            <AvatarFallback className="bg-primary/5 text-primary font-medium">JD</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Select
              value={audience}
              onValueChange={(value) => {
                setAudience(value)
                form.setValue("isPublic", value === "public")
              }}
            >
              <SelectTrigger className="w-fit border-none shadow-none p-0 h-auto">
                <SelectValue>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {getAudienceIcon()}
                    {getAudienceLabel()}
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Public
                  </div>
                </SelectItem>
                <SelectItem value="friends">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Amis
                  </div>
                </SelectItem>
                <SelectItem value="private">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Privé
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            {/* Titre */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      placeholder="Donnez un titre à votre post..."
                      {...field}
                      disabled={loading}
                      className="border-none text-lg font-medium placeholder:text-muted-foreground focus-visible:ring-0"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <div className="space-y-2">
              <Textarea
                placeholder="Quoi de neuf ?"
                value={postContent}
                onChange={(e) => {
                  setPostContent(e.target.value)
                  form.setValue("description", e.target.value)
                }}
                className="min-h-[120px] border-none resize-none text-base placeholder:text-muted-foreground focus-visible:ring-0"
                maxLength={maxCharacters}
                disabled={loading}
              />

              {/* Images uploadées */}
              {selectedImages.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {selectedImages.map((image, index) => (
                    <div key={index} className="relative group">
                      <Image
                        width={100}
                        height={100}
                        src={image || "/placeholder.svg"}
                        alt={`Image ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeImage(index)}
                        disabled={loading}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Suggestions de hashtags */}
            <div className="flex flex-wrap gap-2">
              <Badge
                variant="secondary"
                className="cursor-pointer hover:bg-secondary/80"
                onClick={() => {
                  const newContent = postContent + " #tendance"
                  setPostContent(newContent)
                  form.setValue("description", newContent)
                }}
              >
                #tendance
              </Badge>
              <Badge
                variant="secondary"
                className="cursor-pointer hover:bg-secondary/80"
                onClick={() => {
                  const newContent = postContent + " #inspiration"
                  setPostContent(newContent)
                  form.setValue("description", newContent)
                }}
              >
                #inspiration
              </Badge>
              <Badge
                variant="secondary"
                className="cursor-pointer hover:bg-secondary/80"
                onClick={() => {
                  const newContent = postContent + " #quotidien"
                  setPostContent(newContent)
                  form.setValue("description", newContent)
                }}
              >
                #quotidien
              </Badge>
            </div>
          </CardContent>

          <CardFooter className="flex items-center justify-between pt-0">
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                title="Ajouter une image"
              >
                <ImageIcon className="h-4 w-4" />
              </Button>

              <Dialog open={showUrlDialog} onOpenChange={setShowUrlDialog}>
                <DialogTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={loading}
                    title="Ajouter une vidéo via URL"
                  >
                    <Video className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Ajouter une URL</DialogTitle>
                    <DialogDescription>
                      Entrez l&apos;URL de votre contenu (YouTube, Vimeo, image,
                      document, etc.)
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input
                      placeholder="https://youtube.com/watch?v=..."
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleUrlSubmit()
                        }
                      }}
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowUrlDialog(false)}
                      >
                        Annuler
                      </Button>
                      <Button
                        type="button"
                        onClick={handleUrlSubmit}
                        disabled={!urlInput.trim()}
                      >
                        Ajouter
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={loading}
                title="Ajouter des émojis"
              >
                <Smile className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={loading}
                title="Ajouter une localisation"
              >
                <MapPin className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={loading}
                title="Ajouter des hashtags"
              >
                <Hash className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={loading}
                title="Mentionner quelqu'un"
              >
                <AtSign className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`text-sm ${
                  postContent.length > maxCharacters * 0.9
                    ? "text-destructive"
                    : "text-muted-foreground"
                }`}
              >
                {postContent.length}/{maxCharacters}
              </span>
            </div>
            <div>
              <Button
                type="submit"
                disabled={
                  loading || !hasContent || postContent.length > maxCharacters
                }
                className="px-6"
              >
                {loading ? (
                  <Loader2 className="size-4 mr-2 animate-spin" />
                ) : null}
                Publier
              </Button>
            </div>
          </CardFooter>
        </form>
      </Form>

      {/* Input file caché */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*,.pdf"
        onChange={handleFileUpload}
        className="hidden"
      />
    </Card>
  )
}

export default function CreatePostForm({ onSuccess }: CreatePostFormProps) {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <CreatePostFormContent onSuccess={onSuccess} />
    </Suspense>
  )
}
