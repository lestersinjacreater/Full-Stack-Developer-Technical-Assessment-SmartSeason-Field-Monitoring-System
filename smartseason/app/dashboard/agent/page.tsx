"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { Field } from "@/lib/types";
import { DashboardSummary, RecentUpdates } from "@/components/dashboard/dashboard-widgets";
import { FieldsList } from "@/components/fields/field-card";
import { FieldUpdateForm, UpdatesList } from "@/components/fields/field-updates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function FieldAgentDashboard() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const [fields, setFields] = useState<Field[]>([]);
  const [loadingFields, setLoadingFields] = useState(true);
  const [selectedField, setSelectedField] = useState<Field | null>(null);

  const fetchAssignedFields = async () => {
    try {
      // Get fields assigned to this agent
      const q = query(
        collection(db, "fields"),
        where("assignedAgentId", "==", user?.id)
      );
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

  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
  useEffect(() => {
    if (!loading) {
      if (!user || user.role !== "field_agent") {
        router.push("/");
      } else {
        fetchAssignedFields();
      }
    }
  }, [user, loading, router]);

  const handleFieldSelect = (fieldId: string): void => {
    const field = fields.find((f) => f.id === fieldId);
    setSelectedField(field || null);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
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
                <p className="text-sm text-gray-600">Welcome,</p>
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
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Fields</h2>
          <DashboardSummary fields={fields} />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Fields Section */}
          <div className="lg:col-span-2">
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Assigned Fields</h2>
            </div>

            {loadingFields ? (
              <div className="text-center py-8">Loading fields...</div>
            ) : fields.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-gray-500">
                  No fields assigned to you yet.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                <FieldsList
                  fields={fields}
                  onUpdate={fetchAssignedFields}
                  canUpdate={true}
                />

                {/* Field Details */}
                {selectedField && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Field Updates: {selectedField.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <FieldUpdateForm
                        fieldId={selectedField.id}
                        onSuccess={() => {
                          fetchAssignedFields();
                        }}
                      />
                      <UpdatesList fieldId={selectedField.id} />
                    </CardContent>
                  </Card>
                )}

                {!selectedField && fields.length > 0 && (
                  <Card>
                    <CardContent className="pt-6 text-center text-gray-500">
                      Click on a field card above to add updates
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Your Recent Updates</CardTitle>
              </CardHeader>
              <CardContent>
                <RecentUpdates limit={5} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
