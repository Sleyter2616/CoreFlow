import { AuthForm } from '@/components/auth/auth-form'
import { googleEnabled, offline } from '@/lib/offline'

export default function LoginPage() {
  return <AuthForm mode="signin" offline={offline} googleEnabled={googleEnabled} />
}
