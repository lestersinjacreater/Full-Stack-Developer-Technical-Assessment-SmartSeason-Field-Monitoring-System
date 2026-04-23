"use client";

import React, { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { Field, FieldUpdate } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DashboardSummaryProps {
  fields: Field[];
}

export const DashboardSummary: React.FC<DashboardSummaryProps> = ({ fields }) => {
  const activeCount = fields.filter((f) => f.status === "Active").length;
  const atRiskCount = fields.filter((f) => f.status === "At Risk").length;
  const completedCount = fields.filter((f) => f.status === "Completed").length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600">
            Total Fields
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{fields.length}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-green-600">
            Active
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600">{activeCount}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-yellow-600">
            At Risk
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-yellow-600">
            {atRiskCount}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600">
            Completed
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-gray-600">{completedCount}</div>
        </CardContent>
      </Card>
    </div>
  );
};

interface RecentUpdatesProps {
  limit?: number;
}

export const RecentUpdates: React.FC<RecentUpdatesProps> = ({ limit = 5 }) => {
  const { user } = useAuth();
  const [updates, setUpdates] = useState<(FieldUpdate & { fieldName?: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [fields, setFields] = useState<Map<string, Field>>(new Map());

  const fetchData = async () => {
    try {
      let q;

      if (user?.role === "admin") {
        // Admins see all updates
        q = query(
          collection(db, "fieldUpdates"),
          orderBy("createdAt", "desc")
        );
      } else {
        // Field agents see their own updates
        q = query(
          collection(db, "fieldUpdates"),
          where("agentId", "==", user?.id),
          orderBy("createdAt", "desc")
        );
      }

      const updatesSnapshot = await getDocs(q);
      const updatesData = updatesSnapshot.docs
        .slice(0, limit)
        .map((doc) => ({
          ...doc.data(),
          id: doc.id,
          createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        })) as FieldUpdate[];

      // Fetch field names
      const fieldsData = new Map<string, Field>();
      for (const update of updatesData) {
        if (!fieldsData.has(update.fieldId)) {
          const fieldSnapshot = await getDocs(
            query(
              collection(db, "fields"),
              where("__name__", "==", update.fieldId)
            )
          );
          if (!fieldSnapshot.empty) {
            fieldsData.set(update.fieldId, fieldSnapshot.docs[0].data() as Field);
          }
        }
      }
      setFields(fieldsData);
      setUpdates(updatesData);
    } catch (error) {
      console.error("Error fetching updates:", error);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
  useEffect(() => {
    fetchData();
  }, [user]);



  if (loading) {
    return <div>Loading updates...</div>;
  }

  if (updates.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-gray-500">
          No recent updates
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {updates.map((update) => (
        <Card key={update.id}>
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <p className="font-semibold">
                  {fields.get(update.fieldId)?.name || "Unknown Field"}
                </p>
                <p className="text-sm text-gray-600 mt-1">{update.notes}</p>
              </div>
              <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                {new Date(update.createdAt).toLocaleDateString()}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
