import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { StorageService } from "@/lib/services/storage.service";

export const dynamic = "force-dynamic";

const ALLOWED_CONTENT_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const MAX_DOCUMENT_STREAM_SIZE = 25 * 1024 * 1024; // 25MB max delivery size

/**
 * NEW-SEC-05 & Phase A/C Hardened: Authenticated and tenant-scoped asset document delivery proxy.
 * Validates user authentication, tenant membership, asset ownership, and document relationship.
 * Enforces strict SSRF defense, private Vercel Blob authenticated retrieval, response size limits,
 * and header injection protections.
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

  // 3. Response size limit enforcement
  if (document.size && document.size > MAX_DOCUMENT_STREAM_SIZE) {
    return new NextResponse("Payload Too Large: Document exceeds 25MB limit", { status: 413 });
  }

  // 4. Download and stream document content securely via StorageService
  try {
    const downloaded = await StorageService.downloadFile(document.documentUrl);

    if (downloaded.size > MAX_DOCUMENT_STREAM_SIZE) {
      return new NextResponse("Payload Too Large: Document exceeds 25MB limit", { status: 413 });
    }

    // 5. Header injection defenses & content-disposition
    // Sanitize filename: strip control characters, CR, LF, double quotes, backslashes
    const sanitizedName = (document.name || "document")
      .replace(/[\r\n\x00-\x1f"\\]/g, "_")
      .trim();
    const encodedName = encodeURIComponent(sanitizedName);

    // Sanitize MIME type against whitelist
    const safeContentType =
      document.mimeType && ALLOWED_CONTENT_TYPES.has(document.mimeType)
        ? document.mimeType
        : "application/octet-stream";

    const headers = new Headers();
    headers.set("Content-Type", safeContentType);
    headers.set(
      "Content-Disposition",
      `inline; filename="${sanitizedName}"; filename*=UTF-8''${encodedName}`
    );
    headers.set("Cache-Control", "private, no-cache, no-store, must-revalidate, no-transform");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("X-Frame-Options", "DENY");

    return new NextResponse(downloaded.stream as any, {
      status: 200,
      headers,
    });
  } catch (error: any) {
    console.error("[Document Delivery Error]", error.message);
    if (error.message?.includes("SSRF") || error.message?.includes("Invalid storage")) {
      return new NextResponse("Invalid storage destination rejected.", { status: 400 });
    }
    if (error.message?.includes("404") || error.message?.includes("not found")) {
      return new NextResponse("Document not found in storage.", { status: 404 });
    }
    return new NextResponse("Error fetching document from storage backend", { status: 502 });
  }
}
