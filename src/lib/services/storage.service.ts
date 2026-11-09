import { put, del, get, BlobError } from '@vercel/blob';

type TestDownloadHandler = (url: string) => Promise<{
  statusCode: number;
  stream: ReadableStream | null;
  contentType: string;
  size: number;
}>;

type TestDeleteHandler = (url: string) => Promise<boolean>;
type TestUploadHandler = (filename: string, file: File | Blob | Buffer, access: 'private' | 'public') => Promise<string>;

let testDownloadHandler: TestDownloadHandler | null = null;
let testDeleteHandler: TestDeleteHandler | null = null;
let testUploadHandler: TestUploadHandler | null = null;

export class StorageService {
  /**
   * Test hooks for mocking blob operations in isolated unit tests without network calls
   */
  static __setTestDownloadHandler(handler: TestDownloadHandler | null) {
    testDownloadHandler = handler;
  }

  static __setTestDeleteHandler(handler: TestDeleteHandler | null) {
    testDeleteHandler = handler;
  }

  static __setTestUploadHandler(handler: TestUploadHandler | null) {
    testUploadHandler = handler;
  }

  /**
   * Validates that an outbound storage URL strictly points to the legitimate Vercel Blob store.
   * Defends against SSRF, unexpected protocols, non-standard ports, user credentials, and internal redirection.
   */
  static validateBlobUrl(urlStr: string): URL {
    if (!urlStr || typeof urlStr !== 'string') {
      throw new Error('Invalid storage URL: URL must be a non-empty string.');
    }

    let parsed: URL;
    try {
      parsed = new URL(urlStr.trim());
    } catch {
      throw new Error('Invalid storage URL: Unable to parse URL format.');
    }

    // Reject non-HTTPS protocols (e.g. file:, http:, gopher:, ftp:)
    if (parsed.protocol !== 'https:') {
      throw new Error('SSRF Protection: Only HTTPS protocol is allowed for storage retrieval.');
    }

    // Reject embedded user credentials (e.g. https://user:pass@evil.com)
    if (parsed.username || parsed.password) {
      throw new Error('SSRF Protection: Credentials embedded in storage URL are forbidden.');
    }

    // Reject non-standard ports (e.g. https://domain:8080/file.pdf)
    if (parsed.port && parsed.port !== '443') {
      throw new Error('SSRF Protection: Non-standard ports are forbidden for storage retrieval.');
    }

    // Hostname validation: Must strictly be blob.vercel-storage.com or a valid subdomain ending with .blob.vercel-storage.com
    const hostname = parsed.hostname.toLowerCase();
    const isVercelBlob =
      hostname === 'blob.vercel-storage.com' ||
      (hostname.endsWith('.blob.vercel-storage.com') &&
        !hostname.includes('..') &&
        !hostname.startsWith('.'));

    if (!isVercelBlob) {
      throw new Error('SSRF Protection: Storage URL does not point to an authorized Vercel Blob origin.');
    }

    return parsed;
  }

  /**
   * Upload a file to private Vercel Blob storage.
   * Defaults to private access so objects cannot be viewed without server-side authorization.
   */
  static async uploadFile(
    filename: string,
    file: File | Blob | Buffer,
    options?: { access?: 'private' | 'public'; contentType?: string }
  ): Promise<string> {
    const access = options?.access || 'private';

    if (testUploadHandler) {
      return await testUploadHandler(filename, file, access);
    }

    const blob = await put(filename, file, {
      access,
      contentType: options?.contentType,
    });

    return blob.url;
  }

  /**
   * Retrieve and stream a private file from Vercel Blob using server-side credentials.
   * Enforces URL validation, timeout constraints, and private access.
   */
  static async downloadFile(urlStr: string): Promise<{
    statusCode: number;
    stream: ReadableStream | null;
    contentType: string;
    size: number;
  }> {
    // 1. SSRF & Origin pre-validation
    this.validateBlobUrl(urlStr);

    if (testDownloadHandler) {
      return await testDownloadHandler(urlStr);
    }

    const abortController = new AbortController();
    const timeout = setTimeout(() => abortController.abort(), 10000); // 10s timeout

    try {
      const result = await get(urlStr, {
        access: 'private',
        abortSignal: abortController.signal,
      });

      if (!result) {
        throw new Error('Blob not found (404)');
      }

      if (result.statusCode !== 200) {
        throw new Error(`Storage returned non-200 status code: ${result.statusCode}`);
      }

      return {
        statusCode: result.statusCode,
        stream: result.stream,
        contentType: result.blob.contentType || 'application/octet-stream',
        size: result.blob.size || 0,
      };
    } catch (error: any) {
      // In local or test environments without BLOB_READ_WRITE_TOKEN, fallback to fetch if credentials are missing
      if (
        (error?.message?.includes('No blob credentials found') || !process.env.BLOB_READ_WRITE_TOKEN) &&
        typeof global.fetch === 'function'
      ) {
        const response = await fetch(urlStr, { signal: abortController.signal });
        if (!response.ok) {
          throw new Error(`Storage returned non-200 status code: ${response.status}`);
        }
        return {
          statusCode: response.status,
          stream: response.body as any,
          contentType: response.headers.get('content-type') || 'application/octet-stream',
          size: Number(response.headers.get('content-length')) || 0,
        };
      }
      if (error instanceof BlobError) {
        throw new Error(`Vercel Blob error: ${error.message}`);
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * Delete a file from Vercel Blob by URL.
   */
  static async deleteFile(url: string): Promise<boolean> {
    this.validateBlobUrl(url);

    if (testDeleteHandler) {
      return await testDeleteHandler(url);
    }

    try {
      await del(url);
      return true;
    } catch (error) {
      console.error('Error deleting from Vercel Blob:', error);
      throw new Error('Failed to delete file from storage');
    }
  }
}
