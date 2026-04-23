"use client";

import React, { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Field } from "@/lib/types";
import { getStatusColor, computeFieldStatus, getNextStage } from "@/lib/fieldStatus";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

interface FieldCardProps {
  field: Field;
  onUpdate?: () => void;
  canUpdate?: boolean;
}

export const FieldCard: React.FC<FieldCardProps> = ({
  field,
  onUpdate,
  canUpdate = false,
}) => {
  const [loading, setLoading] = useState(false);

  const handleAdvanceStage = async () => {
    const nextStage = getNextStage(field.currentStage);
    if (!nextStage) return;

    setLoading(true);
    try {
      const updatedField = {
        currentStage: nextStage,
        updatedAt: new Date(),
      };
      await updateDoc(doc(db, "fields", field.id), {
        ...updatedField,
        status: computeFieldStatus({
          ...field,
          ...updatedField,
        } as unknown as Omit<Field, "status">),
      });
      onUpdate?.();
    } catch (error) {
      console.error("Error updating field:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>{field.name}</CardTitle>
            <p className="text-sm text-gray-500 mt-1">{field.cropType}</p>
          </div>
          <Badge className={getStatusColor(field.status)}>
            {field.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-gray-600">Current Stage</p>
            <p className="font-semibold">{field.currentStage}</p>
          </div>
          <div>
            <p className="text-gray-600">Planting Date</p>
            <p className="font-semibold">{formatDate(field.plantingDate)}</p>
          </div>
        </div>

        {canUpdate && (
          <Button
            onClick={handleAdvanceStage}
            disabled={loading || !getNextStage(field.currentStage)}
            className="w-full mt-4"
          >
            {loading
              ? "Updating..."
              : getNextStage(field.currentStage)
              ? `Advance to ${getNextStage(field.currentStage)}`
              : "Harvest Complete"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

interface FieldsListProps {
  fields: Field[];
  onUpdate?: () => void;
  canUpdate?: boolean;
}

export const FieldsList: React.FC<FieldsListProps> = ({
  fields,
  onUpdate,
  canUpdate = false,
}) => {
  if (fields.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No fields found. Create one to get started.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {fields.map((field) => (
        <FieldCard
          key={field.id}
          field={field}
          onUpdate={onUpdate}
          canUpdate={canUpdate}
        />
      ))}
    </div>
  );
};
