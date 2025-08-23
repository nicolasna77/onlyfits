"use client"

interface UserInfoStatsProps {
  followersCount: number
  followingCount: number
  postsCount: number
  loading?: boolean
}

export default function UserInfoStats({
  followersCount,
  followingCount,
  postsCount,
  loading = false,
}: UserInfoStatsProps) {
  const stats = [
    { count: followersCount, label: "Followers" },
    { count: followingCount, label: "Following" },
    { count: postsCount, label: "Publications" },
  ]

  return (
    <div className="md:w-1/3 flex items-start mb-2">
      <div className="flex gap-4 ml-2">
        {loading
          ? // Skeleton loading pour chaque stat
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="h-4 bg-muted rounded w-20"></div>
              </div>
            ))
          : stats.map((stat, index) => (
              <div key={index} className="cursor-pointer hover:opacity-80">
                <span className="font-bold">{stat.count}</span>{" "}
                <span className="text-muted-foreground">{stat.label}</span>
              </div>
            ))}
      </div>
    </div>
  )
}
