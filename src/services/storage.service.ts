import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { getFirebaseStorage, isFirebaseConfigured } from './firebase';
import { appConfig } from '@/constants/env';
import { cacheKeys, readCache, writeCache } from './cache';
import { demoReadDoc, demoWriteDoc } from './demoBackend';
import type { MedicalDocument } from '@/types';
import { updateUserProfile } from './user.service';
import { logError } from '@/utils/errors';

/**
 * Cloud Storage: profile pictures and medical documents.
 *
 * Path convention keeps Security Rules simple:
 *   avatars/{uid}/avatar.jpg
 *   medicalDocuments/{uid}/{timestamp}-{name}
 */

async function uriToBlob(uri: string): Promise<Blob> {
  const response = await fetch(uri);
  return response.blob();
}

/** Spark projects cannot enable Cloud Storage; fail early with a clear message. */
function assertStorageAvailable(): void {
  if (isFirebaseConfigured && !appConfig.storageEnabled) {
    throw new Error(
      'Cloud Storage is not enabled for this Firebase project. ' +
        'It requires upgrading to the Blaze plan; avatar and document uploads are unavailable for now.'
    );
  }
}

export async function uploadAvatar(uid: string, uri: string): Promise<string> {
  if (!isFirebaseConfigured) {
    await updateUserProfile(uid, { photoURL: uri });
    return uri;
  }
  assertStorageAvailable();
  const blob = await uriToBlob(uri);
  const storageRef = ref(getFirebaseStorage(), `avatars/${uid}/avatar.jpg`);
  await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
  const url = await getDownloadURL(storageRef);
  await updateUserProfile(uid, { photoURL: url });
  return url;
}

export async function uploadMedicalDocument(
  uid: string,
  file: { uri: string; name: string; mimeType?: string; size?: number }
): Promise<MedicalDocument> {
  const document: MedicalDocument = {
    id: `${Date.now()}`,
    name: file.name,
    url: file.uri,
    path: '',
    contentType: file.mimeType,
    size: file.size,
    uploadedAt: Date.now(),
  };

  if (!isFirebaseConfigured) {
    const existing = await listMedicalDocuments(uid);
    const next = [document, ...existing];
    await demoWriteDoc('documents', uid, next);
    await writeCache(cacheKeys.documents(uid), next);
    return document;
  }

  assertStorageAvailable();
  const blob = await uriToBlob(file.uri);
  const path = `medicalDocuments/${uid}/${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
  const storageRef = ref(getFirebaseStorage(), path);
  await uploadBytes(storageRef, blob, { contentType: file.mimeType || 'application/octet-stream' });
  const url = await getDownloadURL(storageRef);

  const uploaded: MedicalDocument = { ...document, url, path };
  const existing = await listMedicalDocuments(uid);
  const next = [uploaded, ...existing];
  await writeCache(cacheKeys.documents(uid), next);
  return uploaded;
}

export async function listMedicalDocuments(uid: string): Promise<MedicalDocument[]> {
  const cached = await readCache<MedicalDocument[]>(cacheKeys.documents(uid));
  if (!isFirebaseConfigured) {
    return await demoReadDoc<MedicalDocument[]>('documents', uid, cached?.value ?? []);
  }
  return cached?.value ?? [];
}

export async function deleteMedicalDocument(uid: string, document: MedicalDocument): Promise<void> {
  if (isFirebaseConfigured && appConfig.storageEnabled && document.path) {
    try {
      await deleteObject(ref(getFirebaseStorage(), document.path));
    } catch (error) {
      logError('storage.delete', error);
    }
  }
  const existing = await listMedicalDocuments(uid);
  const next = existing.filter((d) => d.id !== document.id);
  await writeCache(cacheKeys.documents(uid), next);
  if (!isFirebaseConfigured) await demoWriteDoc('documents', uid, next);
}
