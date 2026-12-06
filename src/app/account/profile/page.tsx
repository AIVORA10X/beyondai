import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { ProfileForms } from '@/components/ProfileForms';

export default async function AccountProfile() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return (
    <>
      <h1>پروفایل</h1>
      <ProfileForms name={user.name} email={user.email} />
    </>
  );
}
