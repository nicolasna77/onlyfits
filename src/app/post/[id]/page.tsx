import Comment from "@/models/Comment"
import { Content } from "@/models/Content"
import { NextPage } from "next"
import { notFound } from "next/navigation"

interface PostTestProps {
  params: { id: string }
}

const PostPage: NextPage<PostTestProps> = async ({ params }) => {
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
    <div>
      <div>
        <h1>{post.title}</h1>
        <p>{post.description}</p>
      </div>
      <div>
        {post.commentsSubset && post.commentsSubset.length > 0 && (
          <div>
            <h2>Recent Comments</h2>
            <ul>
              {post.commentsSubset.map((comment: any) => (
                <li key={comment._id?.toString?.() || Math.random()}>
                  <strong>{comment.author?.toString?.() || "Unknown"}:</strong>{" "}
                  {comment.text}
                </li>
              ))}
            </ul>
          </div>
        )}
        {post.commentsOverflow && post.commentsOverflow.length > 0 && (
          <div>
            <h2>More Comments</h2>
            <ul>
              {post.commentsOverflow.map((comment: any) => (
                <li
                  key={
                    comment._id?.toString?.() ||
                    comment.toString?.() ||
                    Math.random()
                  }
                >
                  {/* If populated, comment is an object; otherwise, it's an ObjectId */}
                  {typeof comment === "object" && comment.text ? (
                    <>
                      <strong>
                        {comment.author?.toString?.() || "Unknown"}:
                      </strong>{" "}
                      {comment.text}
                    </>
                  ) : (
                    <span>
                      Comment ID: {comment.toString?.() || String(comment)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default PostPage
