import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateIncidentSchema } from "@/lib/validations";
import { NextResponse } from "next/server";
import { toSnake, toCamel } from "@/lib/serialize";

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const incident = await prisma.incident.findUnique({
      where: { id },
    });

    if (!incident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    return NextResponse.json(toSnake(incident));
  } catch (error) {
    console.error("Get incident error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const result = updateIncidentSchema.safeParse(toCamel(body));
    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const existing = await prisma.incident.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    // Admins may change anything; owners only the content of their own report.
    if (session.user.role !== "admin") {
      if (existing.userId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      for (const key of ["sourceType", "sourceUrl", "verificationStatus", "verified", "confirmationsCount", "flagCount"]) {
        delete result.data[key];
      }
    }

    if (result.data.flagCount === 0) {
      await prisma.incidentFlag.deleteMany({ where: { incidentId: id } });
    }

    const incident = await prisma.incident.update({
      where: { id },
      data: result.data,
    });

    return NextResponse.json(toSnake(incident));
  } catch (error) {
    console.error("Update incident error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.incident.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    if (existing.userId !== session.user.id && session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.incident.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("Delete incident error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
