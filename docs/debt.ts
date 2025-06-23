// // didn't knew where to store

// import dbConnect from "@/lib/dbConnect"
// import User, { Users } from "@/models/User"

// // functions used to create comments seed

// // took waaay to much time to write to use only once, flemme de supprimer

// const createLikes = async (users: Users[]) => {
//   console.log("Creating likes...")
//   const numberOfLikes = Math.floor(Math.random() * 10)
//   console.log("Number of likes to create:", numberOfLikes)

//   // add likes to the post with a random author
//   const commentLikes = []
//   for (let i = 0; i < numberOfLikes; i++) {
//     const randomUser = users[Math.floor(Math.random() * users.length)]
//     commentLikes.push(randomUser._id)
//   }

//   console.log("Created likes:", commentLikes)
//   return commentLikes
// }

// const createComments = async (_post: any) => {
//   console.log("Creating comments for post:", _post._id)
//   await dbConnect()
//   const users = await User.find({})

//   // check if there are any comments this post
//   const comments = await Comment.find({ post: _post._id })
//   if (comments.length > 0) {
//     console.log("Comments already exist")
//     console.log(comments)
//     return
//   }

//   if (_post.number_of_comments > 0) {
//     console.log("Comments already exist")
//     console.log(_post.commentsSubset)
//     console.log(_post.commentsOverflow)
//     return
//   }

//   const numberOfComments = Math.floor(Math.random() * 10)
//   _post.number_of_comments = numberOfComments
//   console.log("Number of comments to create:", numberOfComments)

//   if (numberOfComments <= 5) {
//     for (let i = 0; i < numberOfComments; i++) {
//       const comment = {
//         text: "This is a comment",
//         author: users[Math.floor(Math.random() * users.length)]._id,
//         likes: await createLikes(users),
//       }
//       _post.commentsSubset.push(comment)
//     }
//     _post.save()
//     return
//   }

//   // add comments to the post with a random author
//   const postComments = []
//   for (let i = 0; i < numberOfComments; i++) {
//     const comment = {
//       text: "This is a comment",
//       author: users[Math.floor(Math.random() * users.length)]._id,
//       likes: await createLikes(users),
//     }
//     postComments.push(comment)
//   }

//   console.log("Sorting comments by likes")
//   // sort the comments by likes
//   postComments.sort((a, b) => b.likes.length - a.likes.length)

//   // add the 5 most liked comments to the post subset and the rest to the overflow
//   console.log("Adding to subset and overflow arrays")
//   const subsetComments = postComments.slice(0, 5)
//   const overflowComments = postComments.slice(5)

//   // create the overflow comments
//   console.log("Creating overflow comments:", overflowComments.length)

//   for (const commentData of overflowComments) {
//     console.log("Overflow comment:", commentData)
//     const doc = new Comment({
//       ...commentData,
//       post: _post._id,
//     })
//     await doc.save()
//     console.log("Saved overflow comment:", doc._id)
//     _post.commentsOverflow.push(doc._id)
//   }

//   // create the subset comments
//   for (const commentData of subsetComments) {
//     _post.commentsSubset.push(commentData)
//   }

//   _post.save()

//   console.log("Finished creating comments")
//   return postComments
// }
