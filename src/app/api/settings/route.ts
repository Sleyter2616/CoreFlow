import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { z } from "zod";
import { settingsSchema } from "@/lib/validations/settings";

const fields = { name: true, height: true, weight: true, settings: true };
const optionsSchema = settingsSchema.pick({ notifications: true, preferences: true });
// Older versions stored a nested upsert object in the JSON field.
const storedOptions = optionsSchema.or(
  z.object({ upsert: z.object({ update: optionsSchema }) }).transform(value => value.upsert.update)
);

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return new NextResponse("Unauthorized", { status: 401 });

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: fields,
  });
  if (!user) return new NextResponse("User not found", { status: 404 });

  const { name, height, weight, settings } = user;
  const options = storedOptions.safeParse(settings);
  return NextResponse.json({
    name: name ?? "", height: height ?? 0, weight: weight ?? 0,
    ...(options.success ? options.data : {}),
  });
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return new NextResponse("Unauthorized", { status: 401 });

  const input = settingsSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return new NextResponse("Invalid settings", { status: 400 });
  const { name, height, weight, notifications, preferences } = input.data;
  await prisma.user.update({
    where: { email: session.user.email },
    data: { name, height, weight, settings: { notifications, preferences } },
    select: { id: true },
  });

  return NextResponse.json(input.data);
}
