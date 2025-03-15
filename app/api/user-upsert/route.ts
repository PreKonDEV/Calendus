import { NextResponse } from 'next/server';
import { upsertUser } from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';

/**
 * Handles HTTP POST requests to upsert a user record.
 *
 * @param request - The HTTP request object containing the JSON body with "id" and "emailAddress".
 * @returns A promise that resolves to a NextResponse, check the response.ok property to see if the request was successful - Lohan
 *
 * @throws
 */
export async function POST(request: Request): Promise<Response> {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const body = await request.json();
  const { id, emailAddress } = body;
  try {
    await upsertUser({ id, emailAddresses: [{ emailAddress }] });
  } catch (error) {
    console.error(
      `Error upserting user ${id} with email ${emailAddress}: ${error}`,
    );
    return NextResponse.json(
      { error: 'Error upserting user' },
      { status: 500 },
    );
  }
  console.log(`Upserted user ${id} with email ${emailAddress}`);
  return NextResponse.json({ success: true });
}
