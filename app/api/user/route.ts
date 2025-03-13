import { NextResponse } from "next/server";
import prisma from "@/prisma/prisma";
import { auth, currentUser } from "@clerk/nextjs/server";

export async function GET(){
    const { userId, redirectToSignIn } = await auth();
    if (!userId) {
        return redirectToSignIn();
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
            return redirectToSignIn();
        }
        const dbResponse = await prisma.user.create({
            data: {
                id: userId,
                email: cUser!.emailAddresses[0].emailAddress,
                firstName: cUser!.firstName! ,
                lastName: cUser!.lastName!,
                clerkId: userId,
            },
        });
        return NextResponse.json(dbResponse);
    }
}