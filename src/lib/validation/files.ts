/**
 * FILE-01: Inspect initial buffer bytes to prevent MIME spoofing and executable uploads.
 */
export function validateFileMagicBytes(buffer: Buffer, claimedMimeType: string): boolean {
  if (buffer.length < 4) return false;

  // 1. Explicitly reject dangerous executable headers
  // MZ header (Windows PE executables .exe, .dll, .scr)
  if (buffer[0] === 0x4d && buffer[1] === 0x5a) return false;
  // ELF header (Linux executables)
  if (buffer[0] === 0x7f && buffer[1] === 0x45 && buffer[2] === 0x4c && buffer[3] === 0x46) return false;
  // Mach-O binaries (macOS)
  const magic32 = buffer.readUInt32BE(0);
  if (
    magic32 === 0xfeedface ||
    magic32 === 0xcefaedfe ||
    magic32 === 0xfeedfacf ||
    magic32 === 0xcffaedfe ||
    magic32 === 0xcafebabe
  ) {
    return false;
  }
  // Shell scripts / scripts
  if (buffer[0] === 0x23 && buffer[1] === 0x21) return false; // #!

  // 2. Validate claimed MIME type signatures
  switch (claimedMimeType) {
    case "application/pdf":
      // %PDF-
      return (
        buffer[0] === 0x25 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x44 &&
        buffer[3] === 0x46 &&
        buffer[4] === 0x2d
      );
    case "image/jpeg":
    case "image/jpg":
      // FF D8 FF
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      // 89 50 4E 47
      return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    case "image/webp":
      // RIFF....WEBP
      if (buffer.length < 12) return false;
      return buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      // PK\x03\x04 (ZIP container)
      return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
    case "application/msword":
    case "application/vnd.ms-excel":
      // D0 CF 11 E0
      return buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
    default:
      return false;
  }
}
