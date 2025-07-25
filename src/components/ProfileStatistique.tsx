import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
const ProfileStatistique = ({ posts }: { posts: string[] }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Statistiques</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-primary">
              {posts.length}
            </div>
            <div className="text-xs text-muted-foreground">Publications</div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-primary">0</div>
            <div className="text-xs text-muted-foreground">Abonnés</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ProfileStatistique
