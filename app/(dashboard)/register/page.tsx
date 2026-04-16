import type { Metadata } from "next"
import RegisterClient from "./RegisterClient"

export const metadata: Metadata = {
  title: "Register - Cool Casino",
  description: "Create your Cool Casino account.",
}

export default function RegisterPage() {
  return <RegisterClient />
}
