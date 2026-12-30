"use client";

import React from "react";
import { Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useIsClient } from "@/hooks/useIsClient";
import {
  buildWallEmbedCode,
  WALL_EMBED_THEMES,
  type WallEmbedTheme,
} from "@/lib/wall-of-love-embed";
import CodeBlock from "../../sharing/code-block";

type Props = {
  spaceName: string;
  isPublished: boolean;
};

export default function WallOfLoveEmbed({ spaceName, isPublished }: Props) {
  const isClient = useIsClient();
  const [theme, setTheme] = React.useState<WallEmbedTheme>("light");

  const embedCode = isClient
    ? buildWallEmbedCode({ origin: window.location.origin, spaceName, theme })
    : "";

  const copyEmbedCode = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      toast.success("Embed code copied to clipboard!");
    } catch {
      toast.error("Couldn't copy the code. Select it and copy it manually.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Share and embed</CardTitle>
        <CardDescription>
          {isPublished
            ? "Paste this code into any site that accepts HTML. New testimonials and saved design changes show up on their own."
            : "Publish this space to share or embed its Wall of Love."}
        </CardDescription>
      </CardHeader>
      {isPublished && (
        <CardContent className="space-y-4">
          <div className="grid items-center gap-4 sm:grid-cols-[200px_1fr]">
            <Label htmlFor="wol-embed-theme" className="text-sm font-medium">
              Embed theme
            </Label>
            <Select
              value={theme}
              onValueChange={(value) => setTheme(value as WallEmbedTheme)}
            >
              <SelectTrigger id="wol-embed-theme" className="sm:max-w-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WALL_EMBED_THEMES.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <CodeBlock codeString={embedCode} language="html" />

          <div className="flex flex-wrap gap-3">
            <Button type="button" onClick={copyEmbedCode}>
              <Copy size={16} className="mr-2" />
              Copy embed code
            </Button>
            <Button variant="outline" asChild>
              <a
                href={`/${encodeURIComponent(spaceName)}/wall-of-love`}
                target="_blank"
                rel="noopener"
              >
                <ExternalLink size={16} className="mr-2" />
                View wall
              </a>
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
