import {AppwriteException} from 'node-appwrite';
import {
  appwriteConfig,
  createAdminDatabases,
  isUserResponse,
  requireUser
} from '@/lib/appwrite/server';
import type {OrderStatus} from '@/lib/store/types';

const orderStatuses: OrderStatus[] = [
  'pending',
  'paid',
  'processing',
  'shipped',
  'fulfilled',
  'cancelled',
  'refunded'
];

export async function PATCH(
  request: Request,
  {params}: {params: Promise<{orderId: string}>}
) {
  const user = await requireUser(request, true);
  if (isUserResponse(user)) return user;

  const {orderId} = await params;
  let input: {status?: unknown};
  try {
    input = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({error: 'The request body must be valid JSON.'}, {status: 400});
    }
    throw error;
  }

  if (typeof input.status !== 'string' || !orderStatuses.includes(input.status as OrderStatus)) {
    return Response.json({error: 'Select a valid order status.'}, {status: 400});
  }

  try {
    const order = await createAdminDatabases().updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.ordersCollectionId,
      orderId,
      {status: input.status}
    );
    return Response.json({order});
  } catch (error) {
    if (error instanceof AppwriteException && error.code === 404) {
      return Response.json({error: 'Order not found.'}, {status: 404});
    }
    throw error;
  }
}
