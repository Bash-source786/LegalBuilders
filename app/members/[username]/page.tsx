import { redirect } from "next/navigation";

// Preserve legacy profile URLs while keeping one canonical implementation.
export default async function LegacyMemberProfile({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  redirect(`/people/${encodeURIComponent(username)}`);
}
