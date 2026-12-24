import { redirect } from "next/navigation";

// Keep legacy profile URLs working while maintaining one canonical implementation.
export default async function LegacyMemberProfile({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  redirect(`/people/${encodeURIComponent(username)}`);
}
