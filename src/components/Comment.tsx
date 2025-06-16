import { Button } from "@/components/ui/button"
import { FunctionComponent } from "react"

type CommentProps = {
  comment: {
    id: string
    text: string
    createdAt: string
    likes: string[]
    user: {
      id: string
    }
  }
}

const Comment: FunctionComponent<CommentProps> = ({ comment }) => {
  return (
    // add a like button
    <div className="bg-gray-50 rounded-lg p-4 shadow-sm flex flex-row justify-between">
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
      <div>
        <div>{comment.likes.length} likes</div>
        <div>
          <Button variant="outline" className="flex items-center gap-1">
            <span>👍</span>
            <span>Like</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

export default Comment
