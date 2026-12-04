import {AppwriteException, ID} from 'node-appwrite';
import {InputFile} from 'node-appwrite/file';
import {
  appwriteConfig,
  createAdminStorage,
  isUserResponse,
  requireUser
} from '@/lib/appwrite/server';

export async function POST(request: Request) {
  const user = await requireUser(request, true);
  if (isUserResponse(user)) return user;

  const form = await request.formData();
  const file = form.get('file');
  const kind = form.get('kind');
  if (!(file instanceof File) || (kind !== 'cover' && kind !== 'ebook')) {
    return Response.json({error: 'Select a supported file to upload.'}, {status: 400});
  }

  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  const allowedExtensions = kind === 'cover'
    ? ['jpg', 'jpeg', 'png', 'webp']
    : ['pdf', 'epub'];
  const maximumSize = kind === 'cover' ? 10 : 50;

  if (!allowedExtensions.includes(extension) || file.size === 0 || file.size > maximumSize * 1024 * 1024) {
    return Response.json(
      {error: `${kind === 'cover' ? 'Cover images' : 'Ebooks'} must be ${allowedExtensions.join(', ')} files under ${maximumSize} MB.`},
      {status: 400}
    );
  }

  const storage = createAdminStorage();
  const bucketId = kind === 'cover'
    ? appwriteConfig.bookCoversBucketId
    : appwriteConfig.ebookFilesBucketId;
  try {
    const storedFile = await storage.createFile(
      bucketId,
      ID.unique(),
      InputFile.fromBuffer(new Uint8Array(await file.arrayBuffer()), file.name)
    );
    return Response.json({fileId: storedFile.$id}, {status: 201});
  } catch (error) {
    if (error instanceof AppwriteException && error.code === 401) {
      return Response.json(
        {error: 'Appwrite is missing the files.create scope for the server API key.'},
        {status: 503}
      );
    }
    throw error;
  }
}
