import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  UPLOAD_VIDEO_MAX_DURATION,
  UPLOAD_VIDEO_MAX_SIZE,
} from "@/lib/constants";
import { getVideoDuration, normalizeVideoType } from "@/lib/video-upload";
import React from "react";
import { toast } from "sonner";

export default function UploadFileDialog({
  open,
  onClose,
  onSubmitFeedback,
}: {
  open: boolean;
  onClose: () => void;
  onSubmitFeedback: (uploadFile: Blob) => void;
}) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      handleSubmitFile(event.target.files[0]);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      handleSubmitFile(event.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const rejectFile = (message: string) => {
    toast.error(message);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmitFile = async (file: Blob) => {
    if (!normalizeVideoType(file.type)) {
      rejectFile("Please choose an MP4, MOV or WebM video.");
      return;
    }
    if (file.size > UPLOAD_VIDEO_MAX_SIZE) {
      rejectFile(
        `This video is too large. The limit is ${
          UPLOAD_VIDEO_MAX_SIZE / (1024 * 1024)
        } MB.`
      );
      return;
    }
    const duration = await getVideoDuration(file);
    // Allow a second, since recordings often run slightly past the limit.
    if (duration !== null && duration > UPLOAD_VIDEO_MAX_DURATION + 1) {
      rejectFile(
        `This video is too long. The limit is ${
          UPLOAD_VIDEO_MAX_DURATION / 60
        } minutes.`
      );
      return;
    }
    onSubmitFeedback(file);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="font-sans">
        <DialogHeader className="flex flex-col items-center">
          <DialogTitle>Upload a video file</DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="border-dashed border-2 border-gray-300 p-4 text-center h-52 flex flex-col justify-center items-center gap-4"
        >
          <p className="text-xs">
            Drag and drop a video file here, or click to select a file
          </p>
          <input
            type="file"
            accept="video/mp4,video/quicktime,video/webm,video/x-m4v"
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
            ref={fileInputRef}
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <Button onClick={handleButtonClick}>Upload File</Button>
          </label>
        </div>
      </DialogContent>
    </Dialog>
  );
}
