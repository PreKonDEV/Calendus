import { NextResponse } from 'next/server';
import { upsertUser } from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { SimplifiedClerkUser } from '@/types/calendus-type';
import logger from '@/lib/logger';

/**
 * Handles HTTP POST requests to upsert a user record.
 *
 * @param request - The HTTP request object containing the JSON body with "id" and "emailAddress".
 * @returns A promise that resolves to a NextResponse, check the response.ok property to see if the request was successful - Lohan
 *
 * @throws
 */
export async function POST(): Promise<
  NextResponse<{ error: string } | { success: boolean }>
> {
  const user = await currentUser();
  if (!user) {
    logger.error('User not found');
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  if (!user.emailAddresses || user.emailAddresses.length === 0) {
    logger.error('User has no email addresses');
    return NextResponse.json(
      { error: 'User has no email addresses' },
      { status: 400 },
    );
  }
  const simplifiedUser: SimplifiedClerkUser = {
    id: user.id,
    emailAddresses: [
      { emailAddress: user.emailAddresses[0].emailAddress || '' },
    ],
  };
  try {
    await upsertUser(simplifiedUser);
  } catch (error) {
    logger.error(
      `Error upserting user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}: ${error}`,
    );
    return NextResponse.json(
      { error: 'Error upserting user' },
      { status: 500 },
    );
  }
  logger.info(
    `Upserted user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}`,
  );
  return NextResponse.json({ success: true });
}
