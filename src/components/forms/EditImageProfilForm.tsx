import ImageUploader from "../ImageUploader"
import { useRouter } from "next/navigation"

type EditImageProfileFormProps = {
  currentProfileImage?: string
  currentBannerImage?: string
  onProfileImageUpdate?: (url: string) => void
  onBannerImageUpdate?: (url: string) => void
}

const EditImageProfileForm = ({
  currentProfileImage = "",
  currentBannerImage = "",
  onProfileImageUpdate,
  onBannerImageUpdate,
}: EditImageProfileFormProps) => {
  const router = useRouter()

  return (
    <div className="overflow-y-auto">
      <ImageUploader
        imageType="banner"
        currentImageUrl={currentBannerImage}
        onImageUpdate={(newUrl) => {
          onBannerImageUpdate?.(newUrl)
          router.refresh()
        }}
        size="md"
      />

      <div className="-mt-10 px-6">
        <ImageUploader
          imageType="avatar"
          currentImageUrl={currentProfileImage}
          onImageUpdate={(newUrl) => {
            onProfileImageUpdate?.(newUrl)
            router.refresh()
          }}
          size="md"
        />
      </div>
    </div>
  )
}

export default EditImageProfileForm
