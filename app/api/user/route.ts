import { NextResponse } from "next/server";
import prisma from "@/prisma/prisma";
import { auth, currentUser } from "@clerk/nextjs/server";

export async function GET(): Promise<NextResponse> {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "User not found but clerk authenticated, perhaps database corrupted or not up to date ?" }, { status: 404 });
    }
    const user = await prisma.user.findUnique({
        where: {
            clerkId: userId,
        },
    });
    console.log(user);
    if (user) {
        return NextResponse.json(user);
    }
    else {
        const cUser = await currentUser();
        if (!cUser) {
            return NextResponse.json({ error: "Clerk user not found but clerk authenticated." }, { status: 404 });
        }else {
        const dbResponse = await prisma.user.create({
            data: {
                email: cUser.emailAddresses[0].emailAddress,
                firstName: cUser.firstName || "",
                lastName: cUser.lastName || "",
                clerkId: userId,
            },
        });
        return NextResponse.json(dbResponse);
        }
    }
}