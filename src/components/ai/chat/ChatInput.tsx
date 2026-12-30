import { FormLayout } from "@/components/form/FormLayout";
import { SendButton } from "@/components/ui/Button";
import { useAIChat } from "@/contexts/AIChat";
import { useAutosizeTextarea } from "@/hooks/useAutosizeTextarea";
import { useForm } from "@/hooks/useForm";
import { AIPayload } from "@/payloads/ai";
import { useTranslations } from "next-intl";

export const ChatInput = () => {
  const t = useTranslations("AIChat.panel.input");
  const { sendMessage, status } = useAIChat();
  const form = useForm({ message: "" }, AIPayload.sendMessage.body);
  const {
    form: [{ message }],
  } = form;
  const { textAreaRef } = useAutosizeTextarea(message);
  const busy = status === "loading" || status === "streaming";

  const handleSubmit = async (_: any, { message }: AIPayload.SendMessageBody) => {
    const trimmed = message.trim();
    if (!trimmed || busy) return;
    await sendMessage(trimmed);
  };

  return (
    <FormLayout
      form={form}
      onFormSubmit={handleSubmit}
      resetAfterSubmit
      className="flex flex-row items-end gap-2 p-3 border-t border-foreground/10 bg-background/80 backdrop-blur-sm shrink-0"
    >
      <div className="w-full">
        <FormLayout.textarea
          field="message"
          ref={textAreaRef}
          disabled={busy}
          placeholder={busy ? t("waitingResponse") : t("askMe")}
          rows={2}
          className="w-full max-h-30 resize-none min-h-10 flex-1 text-xs font-neue-montreal bg-transparent outline-none placeholder:text-foreground/30 text-foreground leading-relaxed disabled:opacity-50 py-1"
          ignoreError
          enterKeyHint="send"
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }}
        />
      </div>
      <SendButton loading={busy} disabled={busy || !message.trim()} aria-label={busy ? t("waitingResponse") : t("send")} />
    </FormLayout>
  );
};
