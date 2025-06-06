import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Contents } from "@/models/Content"
import { Users } from "@/models/User"
import Image from "next/image"
import Link from "next/link"
import { FunctionComponent } from "react"

type ContentCardProps = {
  content: Contents & { creator: Users }
}

const ContentCard: FunctionComponent<ContentCardProps> = ({ content }) => {
  const isUserPage = content.creator.name === undefined

  return (
    <Card>
      {!isUserPage && (
        <CardHeader>
          <div className="flex items-center">
            <Link href={`/user/${content.creator._id}`}>
              <Image
                src={content.creator.profileImage || "/default-avatar.png"}
                alt={content.creator.name}
                width={40}
                height={40}
                className="rounded-full"
              />
            </Link>
            <div className="ml-3">
              <Link href={`/user/${content.creator._id}`}>
                <CardTitle>{content.creator.name}</CardTitle>
              </Link>
              <CardDescription>
                {new Date(content.createdAt).toLocaleDateString()}
              </CardDescription>
            </div>
          </div>
          <CardAction>
            <Link
              className="text-sm text-blue-600 hover:text-blue-800"
              href={`/user/${content.creator._id}`}
            >
              Follow
            </Link>
          </CardAction>
        </CardHeader>
      )}

      <CardContent>
        <h2 className="text-xl font-semibold mb-4">{content.title}</h2>
        {content.type === "image" && (
          <div className="relative h-96 mb-4">
            <Image
              src={content.url}
              alt={content.title}
              fill
              className="object-cover rounded-lg"
              unoptimized={true}
            />
          </div>
        )}
        {content.type === "video" && (
          <div className="relative h-96 mb-4">
            <iframe
              src={content.url}
              className="object-cover rounded-lg"
              // make the iframe take up the full height and width of the div
              style={{
                height: "100%",
                width: "100%",
              }}
            />
          </div>
        )}
        <p className="text-gray-700 mb-4">{content.description}</p>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <div className="flex items-center gap-4 text-gray-600 w-full">
          <Button variant="outline" className="flex items-center gap-1">
            <span>👍</span>
            <span>Like</span>
          </Button>

          <Button variant="outline" className="flex items-center gap-1">
            <span>💬</span>
            <span>Comment</span>
          </Button>

          <Button className="flex items-center gap-1">
            <span>🔖</span>
            <span>Save</span>
          </Button>
        </div>
      </CardFooter>
      <div className="flex flex-col gap-4 px-4 py-2">
        {content.commentsSubset.map((comment, index) => {
          return (
            <div
              key={index}
              className="bg-gray-50 rounded-lg p-4 shadow-sm flex flex-row justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-gray-200" />
                  <div className="text-sm font-medium text-gray-900">User</div>
                  <div className="text-xs text-gray-500">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <p className="text-gray-700">{comment.text}</p>
              </div>
              <div>{comment.likes.length} likes</div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

export default ContentCard
