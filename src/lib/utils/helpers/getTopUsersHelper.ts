import type { PipelineStage } from "mongoose"

// Stage 1: Lookup user's posts
const lookupPostsStage = {
  $lookup: {
    from: "contents",
    localField: "_id",
    foreignField: "creator",
    as: "recentPosts",
  },
}
// Stage 3: Compute creator score
const addCreatorScoreStage = {
  $addFields: {
    creatorScore: {
      $add: [
        { $multiply: ["$recentPostsCount", 10] },
        { $multiply: ["$subscribersCount", 5] },
        { $multiply: ["$totalPostsCount", 2] },
      ],
    },
  },
}
// Stage 4: Sort by score
const sortStage: PipelineStage = {
  $sort: { creatorScore: -1 } as Record<string, 1 | -1>,
}
// Stage 5: Limit to top 5
const limitStage = { $limit: 5 }
const projectStage = {
  $project: {
    _id: 1,
    name: 1,
    email: 1,
    image: 1,
    bio: 1,
    bannerImage: 1,
    subscribersCount: 1,
    recentPostsCount: 1,
    totalPostsCount: 1,
    creatorScore: 1,
    subscriptionPlan: 1,
    createdAt: 1,
  },
}

export {
  addCreatorScoreStage,
  limitStage,
  lookupPostsStage,
  projectStage,
  sortStage,
}
