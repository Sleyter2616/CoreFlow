import { AuthForm } from '@/components/auth/auth-form'
import { redirect } from 'next/navigation'
import { googleEnabled, offline } from '@/lib/offline'

export default function SignupPage() {
  if (offline) redirect('/login')
  return <AuthForm mode="signup" googleEnabled={googleEnabled} />
}
