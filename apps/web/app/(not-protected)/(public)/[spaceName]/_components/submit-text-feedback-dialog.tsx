import LegalConsent from "@/components/legal-consent";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, XCircle } from "lucide-react";
import React from "react";
import CollectStarRatings from "./collect-start-rating";
import { Controller, useForm } from "react-hook-form";
import { Feedback } from "@/schemas/feedbackSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import feedbackSchema from "@/schemas/feedbackSchema";
import { submitTextFeedback } from "@/actions/feedbackActions";
import { FeedbackType } from "@repo/db/enums";
import { uploadFileToBucket } from "@/actions/fileAction";
import { createId } from "@paralleldrive/cuid2";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Question, SpaceResponse } from "@/lib/types";

type Props = {
  space: SpaceResponse;
  showThankYou: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function SubmitTextFeedbackDialog({
  space,
  showThankYou,
  open,
  onOpenChange,
}: Props) {
  const [isFileSelected, setFileSelected] = React.useState<File | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    setError,
  } = useForm<Feedback>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      rating: 3,
      permission: false,
      answer: "",
      name: "",
      email: "",
      imageUrl: "",
      profileImageUrl: "",
    },
  });

  const uploadFile = async (file: File, spaceName: string) => {
    if (!file) return;
    console.log(file);
    const url = await uploadFileToBucket({
      file: file,
      key: `space/${spaceName}/profilePicUrl/${createId() + createId()}.${
        file.type.split("/")[1]
      }`,
      mimeType: file.type,
      size: file.size,
      validation: { type: "public-space", spaceName },
    });
    return url;
  };

  const clearForm = () => {
    reset();
    setFileSelected(null);
    const node = document.getElementById("file") as HTMLInputElement;
    if (node) {
      node.value = "";
    }
  };

  const onSubmit = async (data: Feedback) => {
    try {
      data.profileImageUrl = "";
      if (isFileSelected) {
        const upload = await uploadFile(isFileSelected, space.name);
        if (!upload || "error" in upload) {
          console.error("File upload failed", upload?.error);
          setError("root", {
            message:
              "We couldn't upload your profile picture. Try again, or remove it and submit.",
          });
          return;
        }
        data.profileImageUrl = upload.url;
      }
      // Clear imageUrl as it's not used for profile images
      data.imageUrl = "";

      const res = await submitTextFeedback(space.id, data, FeedbackType.TEXT);
      if (res.error) {
        setError("root", { message: res.error });
        return;
      }
    } catch (error) {
      console.error(error);
      setError("root", {
        message: "Something went wrong. Please try submitting again.",
      });
      return;
    }

    onOpenChange(false);
    clearForm();
    showThankYou();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        // Closing mid-submit would discard the text before we know it was saved
        if (isSubmitting) return;
        onOpenChange(isOpen);
        clearForm();
      }}
    >
      {/* <DialogTrigger asChild>
        <Button
          className="w-full sm:max-w-40 group flex gap-1"
          variant={"secondary"}
        >
          <Pen
            className="me-1 transition-transform group-hover:-translate-x-0.5"
            size={16}
            strokeWidth={2}
            aria-hidden="true"
          />
          <h2>Write as text</h2>
        </Button>
      </DialogTrigger> */}
      <DialogContent className="font-sans max-h-[calc(100vh-2rem)] overflow-y-auto space-y-2">
        <DialogHeader>
          <DialogTitle>Write text testimonial to</DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>
        <h2 className="font-bold text-muted-foreground">Questions</h2>
        <ul className="list-disc list-inside">
          {space.questions.map((question: Question) => (
            <li key={question.id} className="text-muted-foreground">
              {question.title}
            </li>
          ))}
        </ul>
        <form
          className="space-y-2"
          onSubmit={handleSubmit(onSubmit)}
        >
          <Controller
            name="answer"
            control={control}
            render={({ field }) => (
              <>
                <Textarea placeholder="Write your answer here" {...field} />
                {errors.answer && (
                  <p className="text-destructive text-xs">
                    {errors.answer.message}
                  </p>
                )}
              </>
            )}
          />
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <div className="space-y-1">
                <Label htmlFor="name">Your name</Label>
                <Input placeholder="Tommy Shelby" {...field} />
                {errors.name && (
                  <p className="text-destructive text-xs">
                    {errors.name.message}
                  </p>
                )}
              </div>
            )}
          />
          <Label htmlFor="email">Your email</Label>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <div className="space-y-1">
                <Input placeholder="tommy@gmail.com" {...field} />
                {errors.email && (
                  <p className="text-destructive text-xs">
                    {errors.email.message}
                  </p>
                )}
              </div>
            )}
          />

          <Controller
            name="profileImageUrl"
            control={control}
            render={({ field }) => (
              <div className="space-y-1">
                <Label htmlFor="profileImageUrl">Your profile picture</Label>
                <Input
                  id="file"
                  className="p-0 pe-3 file:me-3 file:border-0 file:border-e"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    field.onChange(e);
                    if (e.target.files && e.target.files[0]) {
                      setFileSelected(e.target.files[0]);
                    }
                  }}
                  // {...field}
                />
                {isFileSelected && (
                  <Avatar className="w-16 h-16">
                    <AvatarImage
                      src={
                        isFileSelected
                          ? URL.createObjectURL(isFileSelected)
                          : ""
                      }
                      alt="public_user_image"
                      className="object-cover"
                    />
                  </Avatar>
                )}
                {isFileSelected && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setFileSelected(null);
                      setValue("imageUrl", "");
                      const node = document.getElementById(
                        "file",
                      ) as HTMLInputElement;
                      if (node) node.value = "";
                    }}
                    className="text-muted-foreground hover:text-red-500 "
                  >
                    <XCircle size={16} className="-ms-1 me-2 opacity-60" />
                    Remove
                  </Button>
                )}
              </div>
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
                <CollectStarRatings field={field} />
                {errors.rating && (
                  <p className="text-destructive text-xs">
                    {errors.rating.message}
                  </p>
                )}
              </>
            )}
          />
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
          {errors.root && (
            <p role="alert" className="text-destructive text-sm">
              {errors.root.message}
            </p>
          )}
          <LegalConsent action="submitting" />
          <DialogFooter>
            <Button
              className="mt-4 w-full sm:w-24"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="animate-spin" /> : "Submit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
