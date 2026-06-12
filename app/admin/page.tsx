import { isAdmin } from "@/app/actions/admin"
import { AdminDashboard } from "@/components/admin/admin-dashboard"
import { AdminLogin } from "@/components/admin/admin-login"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const authed = await isAdmin()
  if (!authed) return <AdminLogin />
  return <AdminDashboard />
}
