"use client";

import React, { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { Field, FieldStage } from "@/lib/types";
import { computeFieldStatus } from "@/lib/fieldStatus";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface FieldFormProps {
  onSuccess?: () => void;
  initialField?: Field;
}

interface Agent {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const FieldForm: React.FC<FieldFormProps> = ({
  onSuccess,
  initialField,
}) => {
  const { user } = useAuth();
  const [name, setName] = useState(initialField?.name || "");
  const [cropType, setCropType] = useState(initialField?.cropType || "");
  const [plantingDate, setPlantingDate] = useState(
    initialField?.plantingDate
      ? new Date(initialField.plantingDate).toISOString().split("T")[0]
      : ""
  );
  const [assignedAgentId, setAssignedAgentId] = useState(
    initialField?.assignedAgentId || ""
  );
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAgents = async () => {
    try {
      const q = query(
        collection(db, "users"),
        where("role", "==", "field_agent")
      );
      const querySnapshot = await getDocs(q);
      setAgents(
        querySnapshot.docs.map((doc) => ({
          id: doc.data().id,
          name: doc.data().name,
          email: doc.data().email,
          role: doc.data().role,
        }))
      );
    } catch (err) {
      console.error("Error fetching agents:", err);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
  useEffect(() => {
    // Fetch available agents for admin
    if (user?.role === "admin") {
      fetchAgents();
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (!name || !cropType || !plantingDate) {
        setError("Please fill in all required fields");
        setLoading(false);
        return;
      }

      const fieldData = {
        name,
        cropType,
        plantingDate: new Date(plantingDate),
        currentStage: (initialField?.currentStage || "Planted") as FieldStage,
        assignedAgentId: assignedAgentId || (user?.id || ""),
        createdBy: initialField?.createdBy || user?.id,
        updatedAt: new Date(),
      };

      if (initialField) {
        // Update existing field
        await updateDoc(doc(db, "fields", initialField.id), fieldData);
      } else {
        // Create new field
        await addDoc(collection(db, "fields"), {
          ...fieldData,
          status: computeFieldStatus({
            ...fieldData,
            id: "temp",
            createdAt: new Date(),
          } as Field),
          createdAt: new Date(),
        });
      }

      // Reset form
      setName("");
      setCropType("");
      setPlantingDate("");
      setAssignedAgentId("");
      setError("");

      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save field");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{initialField ? "Edit Field" : "Add New Field"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Field Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g., North Field"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cropType">Crop Type *</Label>
            <Input
              id="cropType"
              value={cropType}
              onChange={(e) => setCropType(e.target.value)}
              required
              placeholder="e.g., Corn, Soybeans"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="plantingDate">Planting Date *</Label>
            <Input
              id="plantingDate"
              type="date"
              value={plantingDate}
              onChange={(e) => setPlantingDate(e.target.value)}
              required
            />
          </div>

          {user?.role === "admin" && (
            <div className="space-y-2">
              <Label htmlFor="agent">Assign to Field Agent</Label>
              <select
                id="agent"
                value={assignedAgentId}
                onChange={(e) => setAssignedAgentId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">Select an agent...</option>
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name} ({agent.email})
                  </option>
                ))}
              </select>
            </div>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Saving..." : initialField ? "Update Field" : "Add Field"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
