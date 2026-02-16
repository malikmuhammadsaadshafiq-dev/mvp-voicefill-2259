"use client";

import { useState } from "react";
import { FileText, Trash2, Mic, Calendar, CheckCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormField {
  name: string;
  label: string;
  value: string;
  type: string;
  required: boolean;
}

interface Form {
  id: string;
  title: string;
  status: "draft" | "completed" | "processing";
  createdAt: string;
  lastModified: string;
  fields: FormField[];
  category: string;
}

interface FormCardProps {
  form: Form;
  onDelete: (id: string) => void;
  onVoiceFill: (form: Form) => void;
  isDeleting?: boolean;
}

export function FormCard({ form, onDelete, onVoiceFill, isDeleting }: FormCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = () => {
    if (showConfirm) {
      onDelete(form.id);
    } else {
      setShowConfirm(true);
      setTimeout(() => setShowConfirm(false), 3000);
    }
  };

  const completedFields = form.fields.filter(f => f.value.trim() !== "").length;
  const progress = Math.round((completedFields / form.fields.length) * 100);

  return (
    <div
      className={cn(
        "clay-card p-6 transition-all duration-300",
        isDeleting && "opacity-0 scale-95"
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
            <FileText className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 line-clamp-1">{form.title}</h3>
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
              <Calendar className="w-3 h-3" />
              {new Date(form.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
        <span
          className={cn(
            "px-2 py-1 rounded-full text-xs font-medium",
            form.status === "completed" && "bg-green-100 text-green-700",
            form.status === "draft" && "bg-gray-100 text-gray-700",
            form.status === "processing" && "bg-blue-100 text-blue-700"
          )}
        >
          {form.status.charAt(0).toUpperCase() + form.status.slice(1)}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">{completedFields} of {form.fields.length} fields</span>
          <span className="font-medium text-indigo-600">{progress}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-400 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onVoiceFill(form)}
          className="clay-button flex-1 py-2 px-4 text-sm flex items-center justify-center gap-2"
        >
          <Mic className="w-4 h-4" />
          Voice Fill
        </button>
        <button
          onClick={handleDelete}
          className={cn(
            "px-4 py-2 rounded-2xl font-medium text-sm transition-colors",
            showConfirm
              ? "bg-red-100 text-red-600 hover:bg-red-200"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          )}
        >
          {showConfirm ? "Confirm?" : <Trash2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}