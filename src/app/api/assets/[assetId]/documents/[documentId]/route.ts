import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * NEW-SEC-05: Authenticated and tenant-scoped asset document delivery.
 * Validates user authentication, tenant membership, asset ownership, and document relationship
 * before streaming the document from backend storage.
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ assetId: string; documentId: string }> }
) {
  const { assetId, documentId } = await context.params;

  // 1. Verify user session and active status
  const user = await getSessionUser();
  if (!user || user.status !== "ACTIVE") {
    return new NextResponse("Unauthorized: Active session required", { status: 401 });
  }

  // 2. Verify tenant membership, asset ownership, and document ownership
  const document = await prisma.assetDocument.findFirst({
    where: {
      id: documentId,
      assetId,
      asset: {
        tenantId: user.tenantId,
      },
    },
    select: {
      id: true,
      name: true,
      documentUrl: true,
      mimeType: true,
      size: true,
    },
  });

  if (!document || !document.documentUrl) {
    return new NextResponse("Document not found or unauthorized", { status: 404 });
  }

  // 3. Fetch and stream document content securely
  try {
    const upstreamRes = await fetch(document.documentUrl);
    if (!upstreamRes.ok) {
      return new NextResponse("Error fetching document from storage backend", { status: 502 });
    }

    const headers = new Headers();
    headers.set("Content-Type", document.mimeType || "application/octet-stream");
    headers.set(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(document.name)}"`
    );
    headers.set("Cache-Control", "private, no-cache, no-store, must-revalidate");
    headers.set("X-Content-Type-Options", "nosniff");

    return new NextResponse(upstreamRes.body, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("[Document Delivery Error]", error);
    return new NextResponse("Failed to stream document", { status: 500 });
  }
}
