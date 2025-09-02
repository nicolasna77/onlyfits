import {
  Body,
  Button,
  Container,
  Head,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components"

interface EmailVerificationProps {
  userFirstname?: string
  verificationLink?: string
}

const baseUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : ""

export const EmailVerification = ({
  userFirstname,
  verificationLink,
}: EmailVerificationProps) => (
  <Html>
    <Head />
    <Preview>Vérifiez votre adresse email OnlyFits</Preview>
    <Body className="bg-gray-50 py-4">
      <Container className="bg-white border border-gray-200 rounded-lg p-8 max-w-[600px] mx-auto">
        <div className="flex justify-center mb-8">
          <Img
            src={`${baseUrl}/logo/logo-primary-color.png`}
            width="60"
            height="60"
            alt="OnlyFits"
            className="rounded-xl"
          />
        </div>

        <Section>
          <Text className="text-gray-800 text-lg mb-4">
            Bonjour {userFirstname},
          </Text>

          <Text className="text-gray-600 mb-4">
            Bienvenue sur OnlyFits ! Pour activer votre compte et commencer à
            utiliser notre plateforme, veuillez vérifier votre adresse email en
            cliquant sur le bouton ci-dessous :
          </Text>

          <Button
            href={verificationLink}
            className="bg-primary text-white rounded-lg px-6 py-3 text-center block w-full max-w-[200px] mx-auto mb-6"
          >
            Vérifier mon email
          </Button>

          <Text className="text-gray-600 mb-4">
            Si vous n&apos;avez pas créé de compte sur OnlyFits, vous pouvez
            ignorer cet email en toute sécurité.
          </Text>

          <Text className="text-gray-600 mb-4">
            Une fois votre email vérifié, vous pourrez accéder à toutes les
            fonctionnalités de OnlyFits et commencer votre parcours fitness !
          </Text>

          <Text className="text-gray-600">À très bientôt sur OnlyFits !</Text>
        </Section>

        <Section className="mt-8 pt-8 border-t border-gray-200">
          <Text className="text-gray-500 text-sm text-center">
            Cet email a été envoyé automatiquement, merci de ne pas y répondre.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

EmailVerification.PreviewProps = {
  userFirstname: "Jean",
  verificationLink: "https://onlyfits.vercel.app/auth/verify-email?token=xxx",
} as EmailVerificationProps

export default EmailVerification