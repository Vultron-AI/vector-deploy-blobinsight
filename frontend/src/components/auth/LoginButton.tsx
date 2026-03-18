/**
 * Login Button
 *
 * DO NOT MODIFY THE HANDLE IN THIS FILE  - You may only modify the appearance of the button.
 *
 * Redirects the user to Vector's hosted login page where they can
 * choose from available sign-in methods (Google, magic link, etc.).
 * After authentication, the user is redirected back to /auth/callback
 * with a JWT token.
 *
 * Usage:
 *   <LoginButton />
 *   <LoginButton label="Sign in" />
 */

const AUTH_PROXY_URL = import.meta.env.VITE_AUTH_PROXY_URL || ''
const APP_ID = import.meta.env.VITE_APP_ID || ''
const APP_VERSION_ID = import.meta.env.VITE_APP_VERSION_ID || ''

interface LoginButtonProps {
  label?: string
  className?: string
}

export function LoginButton({
  label = 'Sign in',
  className = '',
}: LoginButtonProps) {
  const handleLogin = () => {
    const redirectUri = `${window.location.origin}/auth/callback`
    const params = new URLSearchParams({
      app_id: APP_ID,
      app_version_id: APP_VERSION_ID,
      redirect_uri: redirectUri,
    })
    const loginUrl = `${AUTH_PROXY_URL}/login?${params}`
    window.location.href = loginUrl
  }

  return (
    <button
      onClick={handleLogin}
      className={`inline-flex items-center justify-center rounded-[var(--radius-md)] px-4 py-2 text-sm font-medium transition-colors focus:outline-none ${className}`}
      style={{ color: "var(--color-accent)" }}
    >
      {label}
    </button>
  )
}

export default LoginButton
