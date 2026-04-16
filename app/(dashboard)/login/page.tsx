import type { Metadata } from "next"
import LoginClient from "./LoginClient"

export const metadata: Metadata = {
  title: "Login - Cool Casino",
  description: "Sign in to your Cool Casino account.",
}

export default function LoginPage() {
  return <LoginClient />
}
