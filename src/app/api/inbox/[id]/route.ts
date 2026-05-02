import { NextResponse } from "next/server";
import { deleteInboxItem, getInboxItem } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const item = getInboxItem(id);

  if (!item) {
    return NextResponse.json({ error: "Inbox item not found" }, { status: 404 });
  }

  return NextResponse.json({ item });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const deleted = deleteInboxItem(id);

  if (!deleted) {
    return NextResponse.json({ error: "Inbox item not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
