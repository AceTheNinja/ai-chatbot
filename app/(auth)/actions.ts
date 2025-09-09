"use server";

import { z } from "zod";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

const authFormSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export interface LoginActionState {
  status: "idle" | "in_progress" | "success" | "failed" | "invalid_data";
}

export const login = async (
  _: LoginActionState,
  formData: FormData
): Promise<LoginActionState> => {
  try {
    const supabase = await createClient();

    const validatedData = authFormSchema.parse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    const data = {
      email: validatedData.email,
      password: validatedData.password,
    };

    const { error } = await supabase.auth.signInWithPassword(data);

    if (error) {
      return { status: "failed" };
    }

    revalidatePath("/", "layout");
    return { status: "success" };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { status: "invalid_data" };
    }

    return { status: "failed" };
  }
};

export interface RegisterActionState {
  status:
    | "idle"
    | "in_progress"
    | "success"
    | "failed"
    | "user_exists"
    | "invalid_data";
}

export const register = async (
  _: RegisterActionState,
  formData: FormData
): Promise<RegisterActionState> => {
  try {
    const supabase = await createClient();

    const validatedData = authFormSchema.parse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    const data = {
      email: validatedData.email,
      password: validatedData.password,
    };

    const { error } = await supabase.auth.signUp(data);

    if (error) {
      console.log(error);
      return { status: "failed" };
    }

    revalidatePath("/", "layout");
    return { status: "success" };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { status: "invalid_data" };
    }

    return { status: "failed" };
  }
};
