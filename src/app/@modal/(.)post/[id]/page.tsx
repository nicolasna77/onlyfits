import Comment, { Comments } from "@/models/Comment"
import { Content } from "@/models/Content"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { MessageCircle, X, Calendar } from "lucide-react"
import { NextPage } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import Image from "next/image"

type PostPageProps = {
  params: { id: string }
}

const PostPage: NextPage<PostPageProps> = async ({ params }) => {
  const { id } = await params

  // Fetch the post by id
  const post = await Content.findById(id).populate({
    path: "commentsOverflow",
    model: Comment,
  })
  // addComment("test", post._id, post.number_of_comments)

  if (!post) {
    notFound()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative max-w-2xl w-full mx-4 animate-in fade-in-0 slide-in-from-bottom-8 duration-300">
        <Card className="bg-background border-border shadow-2xl">
          <CardHeader className="relative pb-4">
            <Link href="/" className="absolute right-4 top-4 z-10">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 rounded-full hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </Button>
            </Link>

            <div className="pr-12">
              <div className="flex items-center gap-3 mb-3">
                <Badge variant="secondary" className="text-xs">
                  {post.type}
                </Badge>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  {new Date(post.createdAt).toLocaleDateString("fr-FR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </div>
              </div>

              <h1 className="text-2xl font-bold text-foreground mb-2 leading-tight">
                {post.title}
              </h1>

              {post.description && (
                <p className="text-muted-foreground text-base leading-relaxed">
                  {post.description}
                </p>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {post.url && (
              <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
                {post.type === "image" && (
                  <Image
                    width={1000}
                    height={1000}
                    src={post.url}
                    alt={post.title}
                    className="object-cover w-full h-full transition-transform hover:scale-105"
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
              </div>
            )}

            {post.commentsOverflow && post.commentsOverflow.length > 0 && (
              <>
                <Separator />
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-muted-foreground" />
                    <h2 className="text-lg font-semibold text-foreground">
                      Commentaires ({post.commentsOverflow.length})
                    </h2>
                  </div>

                  <div className="space-y-3 max-h-80 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
                    {post.commentsOverflow.map((comment: Comments) => (
                      <Card
                        key={
                          comment._id?.toString?.() ||
                          comment.toString?.() ||
                          Math.random()
                        }
                        className="border-muted bg-muted/30"
                      >
                        <CardContent className="p-4">
                          {typeof comment === "object" && comment.text ? (
                            <div className="space-y-2">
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
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default PostPage
