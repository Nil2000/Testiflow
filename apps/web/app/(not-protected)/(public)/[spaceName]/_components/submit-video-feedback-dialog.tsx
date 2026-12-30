import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { videoJSOptions } from "@/lib/constants";
import { Loader2, Video, XCircle } from "lucide-react";
import React, { useTransition } from "react";
import VideoCustomComponent from "@/components/videojs-component";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import videoFeedbackSchema, {
  VideoFeedback,
} from "@/schemas/videoFeedbackSchema";
import { createVideoUploadUrl, uploadFileToBucket } from "@/actions/fileAction";
import { putFileToSignedUrl } from "@/lib/video-upload";
import { toast } from "sonner";
import { submitVideoFeedback } from "@/actions/feedbackActions";
import { Input } from "@/components/ui/input";
import CollectStarVideoRatings from "./collect-star-video";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarImage } from "@/components/ui/avatar";

type Props = {
  open: boolean;
  onClose: () => void;
  videoFileBlob: Blob | null;
  retakeVideo: () => void;
  spaceName: string;
  spaceId: string;
  showThankYou: () => void;
};

export default function SubmitVideoFeedbackDialog({
  open,
  onClose,
  videoFileBlob,
  retakeVideo,
  spaceName,
  spaceId,
  showThankYou,
}: Props) {
  const playerRef = React.useRef<HTMLVideoElement>(null);
  const [isPending, startTransition] = useTransition();
  const [uploadPercent, setUploadPercent] = React.useState<number | null>(null);
  const [profilePicFile, setProfilePicFile] = React.useState<File | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<VideoFeedback>({
    resolver: zodResolver(videoFeedbackSchema),
    defaultValues: {
      name: "",
      email: "",
      rating: 3,
      permission: false,
      imageUrl: "",
      profileImageUrl: "",
    },
  });

  const options = videoFileBlob && {
    ...videoJSOptions,
    sources: [
      {
        src: URL.createObjectURL(videoFileBlob!),
        type: "video/mp4",
      },
    ],
  };

  const handlePlayerReady = (player: HTMLVideoElement) => {
    playerRef.current = player;
  };

  const uploadProfilePic = async (file: File) => {
    const result = await uploadFileToBucket({
      file,
      spaceName,
      folder: "profilePicUrl",
      validation: { type: "public-space", spaceName },
    });
    if (!result.url) {
      console.error(result.error);
      throw new Error("Profile picture upload failed");
    }
    return result.url;
  };

  const onSubmit = async (data: VideoFeedback) => {
    if (!videoFileBlob) {
      toast.error("No video found. Please record or choose one again.");
      return;
    }

    startTransition(async () => {
      try {
        let profileImageUrl = "";
        if (profilePicFile) {
          try {
            profileImageUrl = await uploadProfilePic(profilePicFile);
          } catch (err) {
            console.error(err);
            toast.error(
              "Your profile picture couldn't be uploaded. Try a smaller image or remove it."
            );
            return;
          }
        }

        const upload = await createVideoUploadUrl(
          spaceId,
          videoFileBlob.type,
          videoFileBlob.size
        );
        if (upload.error !== undefined) {
          toast.error(upload.error);
          return;
        }

        setUploadPercent(0);
        await putFileToSignedUrl(
          upload.uploadUrl,
          videoFileBlob,
          upload.contentType,
          setUploadPercent
        );

        const feedbackRes = await submitVideoFeedback(spaceId, upload.key, {
          ...data,
          profileImageUrl,
        });
        if (feedbackRes.error) {
          toast.error(feedbackRes.error);
          return;
        }

        onClose();
        reset();
        setProfilePicFile(null);
        showThankYou();
      } catch (err) {
        console.error(err);
        toast.error(
          "Your video couldn't be uploaded. Check your connection and try again."
        );
      } finally {
        setUploadPercent(null);
      }
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (isPending) return;
        onClose();
        if (isOpen) {
          reset();
          setProfilePicFile(null);
          const node = document.getElementById("file") as HTMLInputElement;
          if (node) {
            node.value = "";
          }
        }
      }}
    >
      <DialogContent className="font-sans max-h-[calc(100vh-2rem)] overflow-y-auto">
        <DialogHeader className="flex flex-col items-center gap-y-3">
          <div className="bg-primary/10 text-primary-background rounded-full p-3">
            <Video size={24} />
          </div>
          <DialogTitle>Review your video</DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center">
          <VideoCustomComponent options={options} onReady={handlePlayerReady} />
        </div>
        <form
          onSubmit={(e) => {
            handleSubmit(onSubmit)();
            e.preventDefault();
          }}
          className="w-full"
        >
          <div className="flex flex-col gap-4">
            <Label htmlFor="name">Your Name</Label>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <>
                  <Input placeholder="Name" {...field} required />
                  {errors.name && (
                    <p className="text-destructive text-xs">
                      {errors.name.message}
                    </p>
                  )}
                </>
              )}
            />
            <Label htmlFor="email">Your Email</Label>
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <>
                  <Input type="email" placeholder="Email" {...field} required />
                  {errors.email && (
                    <p className="text-destructive text-xs">
                      {errors.email.message}
                    </p>
                  )}
                </>
              )}
            />
            <Label htmlFor="profileImageUrl">Your profile picture</Label>
            <Controller
              name="profileImageUrl"
              control={control}
              render={({ field }) => (
                <>
                  <Input
                    id="file"
                    className="p-0 pe-3 file:me-3 file:border-0 file:border-e"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      field.onChange(e);
                      if (e.target.files && e.target.files[0]) {
                        setProfilePicFile(e.target.files[0]);
                      }
                    }}
                  />
                  {profilePicFile && (
                    <Avatar className="w-16 h-16">
                      <AvatarImage
                        src={
                          profilePicFile
                            ? URL.createObjectURL(profilePicFile)
                            : ""
                        }
                        alt="public_user_image"
                        className="object-cover"
                      />
                    </Avatar>
                  )}
                  {profilePicFile && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setProfilePicFile(null);
                        setValue("profileImageUrl", "");
                        const node = document.getElementById(
                          "file"
                        ) as HTMLInputElement;
                        if (node) node.value = "";
                      }}
                      className="text-muted-foreground hover:text-red-500 w-min"
                    >
                      <XCircle size={16} className="-ms-1 me-2 opacity-60" />
                      Remove
                    </Button>
                  )}
                </>
              )}
            />

            {errors.profileImageUrl && (
              <p className="text-destructive text-xs">
                {errors.profileImageUrl.message}
              </p>
            )}
            <Controller
              name="rating"
              control={control}
              render={({ field }) => (
                <>
                  <CollectStarVideoRatings field={field} />
                  {errors.rating && (
                    <p className="text-destructive text-xs">
                      {errors.rating.message}
                    </p>
                  )}
                </>
              )}
            />
            {errors.rating && <span>{errors.rating.message}</span>}
            <div className="flex gap-2">
              <Controller
                name="permission"
                control={control}
                render={({ field }) => (
                  <div>
                    <div className="flex gap-2">
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                      <Label htmlFor="permission">
                        I give permission to use this testimonial across social
                        channels and other marketing efforts
                      </Label>
                    </div>
                    <p>
                      {errors.permission && (
                        <span className="text-destructive text-xs">
                          {errors.permission.message}
                        </span>
                      )}
                    </p>
                  </div>
                )}
              />
            </div>
          </div>
          <DialogFooter className="pt-4">
            <Button
              disabled={isPending}
              onClick={() => {
                onClose();
                reset();
                retakeVideo();
              }}
              variant={"secondary"}
              className="w-full sm:w-24 me-2"
            >
              Retake
            </Button>
            <Button
              className="w-full sm:w-24 me-2"
              type="submit"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="animate-spin" />
                  {uploadPercent !== null && `${uploadPercent}%`}
                </>
              ) : (
                "Submit"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
