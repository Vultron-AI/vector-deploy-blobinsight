/**
 * Signup Button
 *
 * DO NOT MODIFY THE HANDLE IN THIS FILE  - You may only modify the appearance of the button.
 *
 * Redirects the user to Vector's hosted signup page where they can
 * choose from available sign-up methods (Google, magic link, etc.).
 * After authentication, the user is redirected back to /auth/callback
 * with a JWT token.
 *
 * Usage:
 *   <SignupButton />
 *   <SignupButton label="Get started" />
 */

const AUTH_PROXY_URL = import.meta.env.VITE_AUTH_PROXY_URL || ''
const APP_ID = import.meta.env.VITE_APP_ID || ''
const APP_VERSION_ID = import.meta.env.VITE_APP_VERSION_ID || ''

interface SignupButtonProps {
  label?: string
  className?: string
}

export function SignupButton({
  label = 'Sign up',
  className = '',
}: SignupButtonProps) {
  const handleSignup = () => {
    const redirectUri = `${window.location.origin}/auth/callback`
    const params = new URLSearchParams({
      app_id: APP_ID,
      app_version_id: APP_VERSION_ID,
      redirect_uri: redirectUri,
      mode: 'signup',
    })
    const signupUrl = `${AUTH_PROXY_URL}/login?${params}`
    window.location.href = signupUrl
  }

  return (
    <button
      onClick={handleSignup}
      className={`inline-flex items-center justify-center rounded-[var(--radius-md)] px-6 py-3 text-sm font-medium transition-all focus:outline-none ${className}`}
      style={{ background: "var(--color-accent)", color: "#fff" }}
    >
      {label}
    </button>
  )
}

export default SignupButton
