import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";
import type { Result_2 } from "../backend.d";
import { useCreateCommunity } from "../hooks/useBackend";

interface CreateCommunityModalProps {
  onClose: () => void;
}

export default function CreateCommunityModal({
  onClose,
}: CreateCommunityModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const createCommunity = useCreateCommunity();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    createCommunity.mutate(
      { name: name.trim(), description: description.trim() },
      {
        onSuccess: (rawResult) => {
          const result = rawResult as Result_2;
          if (result.__kind__ === "ok") {
            toast.success(`r/${name} created!`);
            onClose();
          } else {
            toast.error(result.err);
          }
        },
      },
    );
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        className="bg-card border-border"
        data-ocid="create-community-modal"
      >
        <DialogHeader>
          <DialogTitle>Create a Community</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="comm-name" className="text-sm">
              Community Name
            </Label>
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground text-sm">r/</span>
              <Input
                id="comm-name"
                value={name}
                onChange={(e) =>
                  setName(e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))
                }
                placeholder="communityname"
                maxLength={21}
                className="bg-muted/30 border-border"
                data-ocid="community-name-input"
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Letters, numbers, and underscores only. Max 21 characters.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="comm-desc" className="text-sm">
              Description
            </Label>
            <Textarea
              id="comm-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this community about?"
              className="min-h-[80px] bg-muted/30 border-border text-sm"
              data-ocid="community-desc-input"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              type="submit"
              disabled={!name.trim() || createCommunity.isPending}
              data-ocid="create-community-submit"
            >
              {createCommunity.isPending ? "Creating…" : "Create Community"}
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
