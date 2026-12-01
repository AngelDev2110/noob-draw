import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, LoaderCircle } from "lucide-react";
import { Field, FieldLabel, FieldDescription } from "./ui/field";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { changeDisplayName } from "@/services/auth";
import { useAuth } from "@/context/AuthContext";
import {
  extractBaseDisplayName,
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
  validateNickname,
} from "@/utils/user";

export function UsernameField() {
  const { user } = useAuth() || {};
  const currentDisplayName = user?.user_metadata?.display_name as
    string | undefined;

  const [name, setName] = useState(() =>
    extractBaseDisplayName(currentDisplayName),
  );

  const nameMutation = useMutation({
    mutationFn: (displayName: string) => changeDisplayName(displayName),
  });

  const validation = validateNickname(name, currentDisplayName);
  const canSave =
    validation.valid && validation.changed && !nameMutation.isPending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave) return;
    nameMutation.mutate(validation.normalized);
  }

  let feedback: string | null = null;
  let feedbackTone: "error" | "success" | "muted" = "muted";

  if (nameMutation.isError) {
    feedback = nameMutation.error.message;
    feedbackTone = "error";
  } else if (nameMutation.isSuccess && !validation.changed) {
    feedback = `Saved as ${nameMutation.data.user?.user_metadata?.display_name}`;
    feedbackTone = "success";
  } else if (validation.reason === "too_short") {
    feedback = `Minimum ${NICKNAME_MIN_LENGTH} characters.`;
    feedbackTone = "muted";
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field>
        <FieldLabel htmlFor="display-name">Display name</FieldLabel>
        <div className="flex gap-2">
          <Input
            id="display-name"
            autoComplete="nickname"
            placeholder="Alex"
            value={name}
            maxLength={NICKNAME_MAX_LENGTH}
            aria-invalid={nameMutation.isError || undefined}
            onChange={(e) => {
              setName(e.target.value);
              if (nameMutation.isError || nameMutation.isSuccess) {
                nameMutation.reset();
              }
            }}
          />
          <Button
            type="submit"
            variant="outline"
            disabled={!canSave}
            aria-label="Save display name"
          >
            {nameMutation.isPending ? (
              <LoaderCircle className="animate-spin" />
            ) : nameMutation.isSuccess && !validation.changed ? (
              <Check className="text-success" />
            ) : (
              "Save"
            )}
          </Button>
        </div>
        {feedback && (
          <FieldDescription
            role={feedbackTone === "error" ? "alert" : "status"}
            className={
              feedbackTone === "error"
                ? "text-xs text-destructive"
                : feedbackTone === "success"
                  ? "text-xs text-success"
                  : "text-xs text-muted-foreground"
            }
          >
            {feedback}
          </FieldDescription>
        )}
      </Field>
    </form>
  );
}
