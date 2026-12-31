import { TURNSTILE_SITE } from "@/config";
import { Turnstile, TurnstileProps } from "next-turnstile";
import { FormChildProps, useFormLayout } from "./FormLayout";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

export const FormTurnstile = ({ onVerify, onExpire, ignoreError, field, ...rest }: FormChildProps<Omit<TurnstileProps, "siteKey">>) => {
  const {
    form: {
      form: [val, setVal],
      error: [err],
    },
    submitCount,
  } = useFormLayout();
  const token = field ? val[field] : "";
  const prevToken = useRef("");

  // bypass validate in updateField
  const setToken = (value: string) => {
    prevToken.current = value;
    if (field) setVal((prev: object) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    setToken("");
  }, [submitCount]);

  // form got reset, restore the unused token
  useEffect(() => {
    if (!token && prevToken.current) setToken(prevToken.current);
  }, [token]);

  useEffect(() => {
    if (!ignoreError && field && err[field]) toast.error(err[field]);
  }, [field && err[field]]);

  return (
    <Turnstile
      key={submitCount}
      siteKey={TURNSTILE_SITE!}
      onVerify={(t) => {
        setToken(t);
        onVerify?.(t);
      }}
      onExpire={() => {
        setToken("");
        onExpire?.();
      }}
      {...rest}
    />
  );
};
