import { useGlobalError } from "@/contexts/GlobalError";
import { FormGroup } from "@/hooks/useForm";
import { handleFormError } from "@/libs/error/client/handler";
import { cn } from "@/libs/utils";
import { createContext, useContext, useState } from "react";
import type { z, ZodObject } from "zod";
import { FormInput, FormTextarea } from "./FormInput";
import { FormTurnstile } from "./FormTurnstile";

type FormValues<F extends ZodObject = any> = { form: FormGroup<F> };
type FormContextValue<F extends ZodObject = any> = FormValues<F> & { submitCount: number };

const FormContext = createContext<FormContextValue | null>(null);

export type FormSubmitFunc<F> = (event: React.SubmitEvent<HTMLFormElement>, formValue: z.infer<F>) => any;
export type FormChildProps<T> = T & { field?: string; ignoreError?: boolean };

type FormLayoutProps<F extends ZodObject, C extends boolean> = {
  asChild?: C;
  onFormSubmit?: C extends true ? never : FormSubmitFunc<F>;
  enableValidateForm?: boolean;
  resetAfterSubmit?: boolean;
} & (C extends true ? React.ComponentProps<"div"> : React.ComponentProps<"form">) &
  FormValues<F>;

export const FormLayout = <F extends ZodObject, C extends boolean = false>({
  form,
  asChild = false as C,
  onFormSubmit,
  className,
  children,
  enableValidateForm = true,
  resetAfterSubmit = false,
  ...rest
}: FormLayoutProps<F, C>) => {
  const {
    form: [formVal],
    error: [_, setFormError],
    validateForm,
    resetForm,
  } = form;
  const [submitCount, setSubmitCount] = useState(1);
  const { setError } = useGlobalError();

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (enableValidateForm && !validateForm()) return;

    const onError = (err: unknown) => handleFormError(err, setFormError, setError);
    try {
      await onFormSubmit?.(e, formVal);
      if (resetAfterSubmit) resetForm();
    } catch (err) {
      onError(err);
    } finally {
      setSubmitCount((prev) => prev + 1);
    }
  };

  const Wrapper: React.ElementType = asChild ? "div" : "form";

  return (
    <FormContext value={{ form, submitCount }}>
      <Wrapper className={cn("flex flex-col gap-2", className)} onSubmit={handleSubmit} {...(rest as any)}>
        {children}
      </Wrapper>
    </FormContext>
  );
};

FormLayout.input = FormInput;
FormLayout.textarea = FormTextarea;
FormLayout.turnstile = FormTurnstile;

export const useFormLayout = () => {
  const context = useContext(FormContext);
  if (!context) throw new Error(`useFormLayout must be used within a FormLayout`);
  return context;
};
