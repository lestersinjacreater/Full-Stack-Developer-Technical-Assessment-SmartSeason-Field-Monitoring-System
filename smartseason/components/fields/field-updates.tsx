"use client";

import React, { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { FieldUpdate } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

interface FieldUpdateFormProps {
  fieldId: string;
  onSuccess?: () => void;
}

export const FieldUpdateForm: React.FC<FieldUpdateFormProps> = ({
  fieldId,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (!notes.trim()) {
        setError("Please enter some notes");
        setLoading(false);
        return;
      }

      await addDoc(collection(db, "fieldUpdates"), {
        fieldId,
        agentId: user?.id,
        notes: notes.trim(),
        createdAt: new Date(),
      });

      setNotes("");
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add update");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Update</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Field Observations</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any observations or notes about the field..."
              rows={4}
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Adding..." : "Add Update"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

interface UpdatesListProps {
  fieldId: string;
}

export const UpdatesList: React.FC<UpdatesListProps> = ({ fieldId }) => {
  const [updates, setUpdates] = useState<FieldUpdate[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUpdates = async () => {
    try {
      const q = query(
        collection(db, "fieldUpdates"),
        where("fieldId", "==", fieldId),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      setUpdates(
        querySnapshot.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id,
          createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        })) as FieldUpdate[]
      );
    } catch (error) {
      console.error("Error fetching updates:", error);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
  useEffect(() => {
    fetchUpdates();
  }, [fieldId]);

  if (loading) {
    return <div>Loading updates...</div>;
  }

  if (updates.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No updates yet for this field.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {updates.map((update) => (
        <Card key={update.id}>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">
              {formatDate(update.createdAt)}
            </p>
            <p className="mt-2">{update.notes}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
