import { redirect } from 'next/navigation'

/** The account page is now Settings. */
export default function ProfilePage(): never {
  redirect('/settings/usage')
}
