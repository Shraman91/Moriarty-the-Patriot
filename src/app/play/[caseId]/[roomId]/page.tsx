import { notFound } from "next/navigation";
import { loadCaseFiles } from "@/engine/content";
import { RoomView } from "@/components/room/room-view";

type Params = { caseId: string; roomId: string };

export async function generateStaticParams(): Promise<Params[]> {
  const files = await loadCaseFiles();
  return files.flatMap((file) => file.status === "playable"
    ? file.rooms.map(({ id }) => ({ caseId: file.id, roomId: id }))
    : []);
}

export default async function PlayPage({ params }: { params: Promise<Params> }) {
  const { caseId, roomId } = await params;
  const files = await loadCaseFiles();
  const file = files.find(({ id }) => id === caseId);
  if (file?.status !== "playable") notFound();
  const room = file.rooms.find(({ id }) => roomId === id);
  if (!room) notFound();
  const next = files.find((candidate) => candidate.number > file.number && candidate.status === "playable");
  const nextInvestigation = next && { title: next.title, href: `/play/${next.id}/${next.rooms[0].id}` };
  return <RoomView key={`${caseId}/${roomId}`} file={file} room={room} nextInvestigation={nextInvestigation} />;
}
