import { put, del } from '@vercel/blob';

export class StorageService {
  /**
   * Upload a file to Vercel Blob
   */
  static async uploadFile(filename: string, file: File, options?: { access?: 'public' }) {
    // In a real system, you might want to prepend a tenantId or specific path to the filename
    const blob = await put(filename, file, {
      access: options?.access || 'public',
      // We could add tokens or specific configuration here
    });
    
    return blob.url;
  }

  /**
   * Delete a file from Vercel Blob by URL
   */
  static async deleteFile(url: string) {
    try {
      await del(url);
      return true;
    } catch (error) {
      console.error('Error deleting from Vercel Blob:', error);
      throw new Error('Failed to delete file from storage');
    }
  }
}
