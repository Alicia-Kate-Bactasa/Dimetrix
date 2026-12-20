import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createIncidentSchema } from "@/lib/validations";
import { NextResponse } from "next/server";
import { toSnake, toCamel } from "@/lib/serialize";
import { rateLimit } from "@/lib/rate-limit";

export async function GET() {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    const incidents = await prisma.incident.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: userId
        ? {
            confirmations: { where: { userId }, select: { id: true } },
            flags: { where: { userId }, select: { id: true } },
          }
        : undefined,
    });

    const serialized = incidents.map((inc) => {
      const { confirmations, flags, ...rest } = inc;
      const snake = toSnake(rest);
      if (userId) {
        snake.has_confirmed = (confirmations?.length || 0) > 0;
        snake.has_flagged = (flags?.length || 0) > 0;
      }
      return snake;
    });

    return NextResponse.json(serialized);
  } catch (error) {
    console.error("Fetch incidents error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const result = createIncidentSchema.safeParse(toCamel(body));

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const limit = rateLimit({ key: `create-incident:${session.user.id}:${ip}`, limit: 10, windowMs: 60_000 });
    if (!limit.ok) {
      return NextResponse.json({ error: "Too many reports. Please wait before submitting again." }, { status: 429 });
    }

    // Only admins may publish official or pre-verified reports.
    const data = { ...result.data, confirmationsCount: 1 };
    if (session.user.role !== "admin") {
      data.sourceType = "community";
      data.verificationStatus = "unverified";
      data.verified = false;
      data.sourceUrl = null;
    }

    const incident = await prisma.incident.create({
      data: {
        ...data,
        userId: session.user.id,
        confirmations: {
          create: {
            userId: session.user.id,
          },
        },
      },
    });

    const resObj = toSnake(incident);
    resObj.has_confirmed = true;
    resObj.has_flagged = false;
    return NextResponse.json(resObj, { status: 201 });
  } catch (error) {
    console.error("Create incident error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
