"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { LoginForm, RegisterForm } from "@/components/auth/auth-forms";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [showing, setShowing] = useState<"login" | "register">("login");

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">SmartSeason</h1>
          <p className="text-gray-600">Field Monitoring System</p>
          <p className="text-sm text-gray-500 mt-2">
            Track crop progress across your fields
          </p>
        </div>

        {/* Forms */}
        <div className="space-y-6">
          {showing === "login" ? (
            <>
              <LoginForm />
              <p className="text-center text-gray-600 text-sm">
                Don&apos;t have an account?{" "}
                <button
                  onClick={() => setShowing("register")}
                  className="text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Register here
                </button>
              </p>
            </>
          ) : (
            <>
              <RegisterForm />
              <p className="text-center text-gray-600 text-sm">
                Already have an account?{" "}
                <button
                  onClick={() => setShowing("login")}
                  className="text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Login here
                </button>
              </p>
            </>
          )}
        </div>

        <div className="text-center text-xs text-gray-500">
          <p>Demo Credentials:</p>
          <p>Admin: admin@smartseason.com / password123</p>
          <p>Agent: agent@smartseason.com / password123</p>
        </div>
      </div>
    </div>
  );
}