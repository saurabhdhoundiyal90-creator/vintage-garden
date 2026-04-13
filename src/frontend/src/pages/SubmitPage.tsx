import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import { ExternalLink, Image, LogIn, Text } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Result_1 } from "../backend.d";
import { PostType } from "../backend.d";
import { useAuth } from "../context/AuthContext";
import { useCommunities, useCreateThread } from "../hooks/useBackend";

const POST_TYPE_CONFIG = [
  {
    type: PostType.text,
    label: "Text",
    Icon: Text,
    desc: "Share your thoughts or a discussion",
  },
  {
    type: PostType.link,
    label: "Link",
    Icon: ExternalLink,
    desc: "Share a URL or article",
  },
  {
    type: PostType.image,
    label: "Image",
    Icon: Image,
    desc: "Share an image by URL",
  },
] as const;

export default function SubmitPage() {
  const { isLoggedIn, login } = useAuth();
  const navigate = useNavigate();
  const { data: communities } = useCommunities();
  const createThread = useCreateThread();

  const [communityId, setCommunityId] = useState("");
  const [title, setTitle] = useState("");
  const [postType, setPostType] = useState<PostType>(PostType.text);
  const [textContent, setTextContent] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  if (!isLoggedIn) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 text-center space-y-4"
        data-ocid="submit-login-gate"
      >
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
          <LogIn className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Sign in to post
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            You need to be logged in to create a post.
          </p>
        </div>
        <Button onClick={login} data-ocid="submit-login-btn">
          Log In with Internet Identity
        </Button>
      </div>
    );
  }

  const getContentValue = () => {
    if (postType === PostType.text) return textContent.trim() || null;
    return null;
  };

  const getLinkValue = () => {
    if (postType === PostType.link) return linkUrl.trim() || null;
    if (postType === PostType.image) return imageUrl.trim() || null;
    return null;
  };

  const isSubmittable =
    !!communityId &&
    title.trim().length > 0 &&
    (postType === PostType.text ||
      (postType === PostType.link && linkUrl.trim().length > 0) ||
      (postType === PostType.image && imageUrl.trim().length > 0));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSubmittable) return;

    createThread.mutate(
      {
        communityId: BigInt(communityId),
        title: title.trim(),
        postType,
        textContent: getContentValue(),
        linkUrl: getLinkValue(),
        imageKey: null,
      },
      {
        onSuccess: (rawResult) => {
          const result = rawResult as Result_1;
          if (result.__kind__ === "ok") {
            const comm = communities?.find(
              (c) => c.id.toString() === communityId,
            );
            toast.success("Post submitted!");
            navigate({
              to: "/r/$communityName/post/$postId",
              params: {
                communityName: comm?.name ?? "unknown",
                postId: result.ok.toString(),
              },
            });
          } else {
            toast.error(result.err);
          }
        },
        onError: () => toast.error("Something went wrong. Please try again."),
      },
    );
  };

  return (
    <div className="max-w-2xl space-y-4" data-ocid="submit-page">
      <div className="flex items-center gap-2 mb-2">
        <h1 className="text-xl font-bold text-foreground">Create a Post</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Community picker */}
        <div className="space-y-1.5">
          <Label htmlFor="community" className="text-sm font-medium">
            Community
          </Label>
          <Select value={communityId} onValueChange={setCommunityId}>
            <SelectTrigger
              id="community"
              className="bg-card border-border"
              data-ocid="community-select"
            >
              <SelectValue placeholder="Choose a community" />
            </SelectTrigger>
            <SelectContent>
              {communities?.map((c) => (
                <SelectItem key={c.id.toString()} value={c.id.toString()}>
                  r/{c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Post type selector */}
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Post Type</Label>
          <div className="flex gap-2 flex-wrap">
            {POST_TYPE_CONFIG.map(({ type, label, Icon }) => (
              <button
                key={type}
                type="button"
                onClick={() => setPostType(type)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 text-sm rounded border transition-colors",
                  postType === type
                    ? "bg-primary/10 text-primary border-primary font-medium"
                    : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-border/80",
                )}
                data-ocid={`post-type-${type}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {POST_TYPE_CONFIG.find((c) => c.type === postType)?.desc}
          </p>
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          <Label htmlFor="title" className="text-sm font-medium">
            Title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="An interesting title"
            maxLength={300}
            className="bg-card border-border"
            data-ocid="post-title-input"
          />
          <p className="text-xs text-muted-foreground text-right">
            {title.length}/300
          </p>
        </div>

        {/* Text content */}
        {postType === PostType.text && (
          <div className="space-y-1.5">
            <Label htmlFor="content" className="text-sm font-medium">
              Text{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>
            <Textarea
              id="content"
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="What's on your mind?"
              className="min-h-[140px] bg-card border-border resize-y"
              data-ocid="post-content-input"
            />
          </div>
        )}

        {/* Link URL */}
        {postType === PostType.link && (
          <div className="space-y-1.5">
            <Label htmlFor="url" className="text-sm font-medium">
              URL <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="url"
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                className="bg-card border-border pl-9"
                data-ocid="post-url-input"
              />
            </div>
          </div>
        )}

        {/* Image URL */}
        {postType === PostType.image && (
          <div className="space-y-1.5">
            <Label htmlFor="image-url" className="text-sm font-medium">
              Image URL <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <Image className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="image-url"
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="bg-card border-border pl-9"
                data-ocid="post-image-url-input"
              />
            </div>
            {imageUrl && (
              <div className="mt-2 rounded border border-border overflow-hidden bg-muted/20 flex items-center justify-center min-h-[120px] max-h-[240px]">
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="max-h-[240px] object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-3 pt-1">
          <Button
            type="submit"
            disabled={!isSubmittable || createThread.isPending}
            data-ocid="submit-post-btn"
          >
            {createThread.isPending ? "Submitting…" : "Submit Post"}
          </Button>
          <p className="text-xs text-muted-foreground">
            Posts must follow community rules
          </p>
        </div>
      </form>
    </div>
  );
}
