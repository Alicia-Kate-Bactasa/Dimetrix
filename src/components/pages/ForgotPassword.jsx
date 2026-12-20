"use client";
import React from "react";
import Link from "next/link";
import { Mail, ArrowLeft } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";

export default function ForgotPassword() {
  return (
    <AuthLayout
      icon={Mail}
      title="Reset password"
      subtitle="Email reset is not available yet"
      footer={
        <Link href="/login" className="text-primary font-medium hover:underline">
          <ArrowLeft className="w-3 h-3 inline mr-1" />Back to log in
        </Link>
      }
    >
      <p className="text-sm text-foreground text-center">
        We cannot send password reset emails yet. If you are signed in, you can change your
        password from your account; otherwise please contact an administrator.
      </p>
    </AuthLayout>
  );
}
