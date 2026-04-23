"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  collection,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { Field } from "@/lib/types";
import { DashboardSummary, RecentUpdates } from "@/components/dashboard/dashboard-widgets";
import { FieldsList } from "@/components/fields/field-card";
import { FieldForm } from "@/components/fields/field-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboard() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const [fields, setFields] = useState<Field[]>([]);
  const [loadingFields, setLoadingFields] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const fetchFields = async () => {
    try {
      const q = query(collection(db, "fields"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const fieldsData = snapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
        plantingDate: doc.data().plantingDate?.toDate?.() || new Date(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
      })) as Field[];
      setFields(fieldsData);
    } catch (error) {
      console.error("Error fetching fields:", error);
    } finally {
      setLoadingFields(false);
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    if (!loading) {
      if (!user || user.role !== "admin") {
        router.push("/");
      } else {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchFields();
      }
    }
  }, [user, loading, router]);



  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">SmartSeason</h1>
              <p className="text-gray-600">Field Monitoring System</p>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <p className="text-sm text-gray-600">Welcome back,</p>
                <p className="font-semibold text-gray-900">{user.name}</p>
              </div>
              <Button onClick={handleSignOut} variant="outline">
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
          <DashboardSummary fields={fields} />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Fields Section */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">All Fields</h2>
              <Button onClick={() => setShowForm(!showForm)}>
                {showForm ? "Cancel" : "Add New Field"}
              </Button>
            </div>

            {showForm && (
              <div className="mb-6">
                <FieldForm
                  onSuccess={() => {
                    setShowForm(false);
                    fetchFields();
                  }}
                />
              </div>
            )}

            {loadingFields ? (
              <div className="text-center py-8">Loading fields...</div>
            ) : (
              <FieldsList fields={fields} onUpdate={fetchFields} />
            )}
          </div>

          {/* Sidebar */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Recent Updates</CardTitle>
              </CardHeader>
              <CardContent>
                <RecentUpdates limit={10} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
