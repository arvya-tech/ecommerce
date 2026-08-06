import { put } from "@vercel/blob";

export async function uploadToVercelBlob(
  filename: string,
  content: string | Buffer | Blob,
  access: 'public' | 'private' = 'private'
) {
  try {
    const blob = await put(filename, content, {
      access,
      token: process.env.BLOB_READ_WRITE_TOKEN
    });
    return { success: true, blob };
  } catch (err: any) {
    console.error("Vercel Blob Upload Error:", err);
    return { success: false, error: err.message };
  }
}
