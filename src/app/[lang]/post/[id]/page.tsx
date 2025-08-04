import Comment, { type Comments } from "@/models/Comment"
import { Content } from "@/models/Content"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Calendar,
  MessageCircle,
  ArrowLeft,
  Share2,
  Bookmark,
} from "lucide-react"
import type { NextPage } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import type { Lang } from "@/types/i18n"
import { getDictionary } from "@/lib/dictionaries"

interface PostTestProps {
  params: Promise<{ id: string; lang: Lang }>
}

const PostPage: NextPage<PostTestProps> = async ({ params }) => {
  const { id, lang } = await params

  const dict = await getDictionary(lang)

  console.log(dict)

  const post = await Content.findById(id).populate({
    path: "commentsOverflow",
    model: Comment,
  })

  if (!post) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header avec navigation */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Retour
            </Button>
          </Link>
          <div className="flex-1" />
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="w-4 h-4" />
            Partager
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Bookmark className="w-4 h-4" />
            Sauvegarder
          </Button>
        </div>

        {/* Contenu principal */}
        <Card className="shadow-lg border-border">
          <CardHeader className="space-y-4">
            {/* Métadonnées */}
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="text-xs">
                {post.type}
              </Badge>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar className="w-4 h-4" />
                {new Date(post.createdAt).toLocaleDateString("fr-FR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>

            {/* Titre et description */}
            <div className="space-y-3">
              <CardTitle className="text-3xl font-bold text-foreground leading-tight">
                {post.title}
              </CardTitle>
              {post.description && (
                <p className="text-muted-foreground text-lg leading-relaxed">
                  {post.description}
                </p>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-8">
            {/* Contenu média */}
            {post.url && (
              <div className="relative aspect-video overflow-hidden rounded-xl border bg-muted">
                {post.type === "image" && post.url && (
                  <Image
                    src={post.url}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform hover:scale-105"
                    unoptimized={true}
                  />
                )}
                {post.type === "video" && (
                  <iframe
                    src={post.url}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    title={post.title}
                  />
                )}
                {post.type === "pdf" && (
                  <iframe
                    src={post.url}
                    className="w-full h-full"
                    title={post.title}
                  />
                )}
              </div>
            )}

            {/* Section commentaires récents */}
            {post.commentsSubset && post.commentsSubset.length > 0 && (
              <div className="space-y-4">
                <Separator />
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-muted-foreground" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Commentaires récents
                  </h2>
                </div>

                <div className="space-y-4">
                  {post.commentsSubset.map((comment: Comments) => (
                    <Card
                      key={comment._id?.toString?.() || Math.random()}
                      className="border-muted bg-muted/20"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {comment.author?.toString?.().charAt(0) || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-foreground text-sm">
                                {comment.author?.toString?.() ||
                                  "Utilisateur anonyme"}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {new Date(comment.createdAt).toLocaleDateString(
                                  "fr-FR",
                                )}
                              </span>
                            </div>
                            <p className="text-muted-foreground text-sm leading-relaxed">
                              {comment.text}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Section commentaires supplémentaires */}
            {post.commentsOverflow && post.commentsOverflow.length > 0 && (
              <div className="space-y-4">
                <Separator />
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-muted-foreground" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Tous les commentaires (
                    {post.commentsOverflow.length +
                      (post.commentsSubset?.length || 0)}
                    )
                  </h2>
                </div>

                <div className="space-y-4 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
                  {post.commentsOverflow.map((comment: Comments) => (
                    <Card
                      key={
                        comment._id?.toString?.() ||
                        comment.toString?.() ||
                        Math.random()
                      }
                      className="border-muted bg-muted/20"
                    >
                      <CardContent className="p-4">
                        {typeof comment === "object" && comment.text ? (
                          <div className="flex items-start gap-3">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                {comment.author?.toString?.().charAt(0) || "?"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-foreground text-sm">
                                  {comment.author?.toString?.() ||
                                    "Utilisateur anonyme"}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(
                                    comment.createdAt,
                                  ).toLocaleDateString("fr-FR")}
                                </span>
                              </div>
                              <p className="text-muted-foreground text-sm leading-relaxed">
                                {comment.text}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground italic">
                            Commentaire indisponible
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default PostPage
