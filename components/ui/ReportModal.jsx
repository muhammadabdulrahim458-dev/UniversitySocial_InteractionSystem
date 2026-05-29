"use client";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { api } from "@/app/lib/api";

const reportReasons = [
  { value: "spam", label: "Spam" },
  { value: "harassment", label: "Harassment or hate speech" },
  { value: "false_information", label: "False information" },
  { value: "off_topic", label: "Off‑topic" },
  { value: "impersonation", label: "Impersonation" },
  { value: "other", label: "Other" },
];

export function ReportModal({ open, onOpenChange, targetType, targetId }) {
  const [reason, setReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const finalReason = reason === "other" ? customReason : reason;
    if (!finalReason) {
      toast.error("Please select a reason");
      return;
    }
    setSubmitting(true);
    try {
      await api.reportContent({
        [targetType === "post" ? "postId" : "commentId"]: targetId,
        reason: finalReason,
      });
      toast.success(
        "Report submitted. Thank you for helping keep our community safe.",
      );
      onOpenChange(false);
      setReason("");
      setCustomReason("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Report {targetType === "post" ? "Post" : "Comment"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <RadioGroup value={reason} onValueChange={setReason}>
            {reportReasons.map((r) => (
              <div className="flex items-center space-x-2" key={r.value}>
                <RadioGroupItem value={r.value} id={r.value} />
                <Label htmlFor={r.value}>{r.label}</Label>
              </div>
            ))}
          </RadioGroup>
          {reason === "other" && (
            <Textarea
              placeholder="Please provide more details..."
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              rows={3}
            />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Report"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
