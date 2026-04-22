"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function signUp(formData: FormData) {
  const supabase = await createClient()

  const firstName = formData.get("firstName") as string
  const lastName = formData.get("lastName") as string
  const company = formData.get("company") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  const fullName = `${firstName} ${lastName}`.trim()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        company_name: company,
      },
    },
  })

  if (error) {
    return { error: error.message }
  }

  // Create organization for the user
  if (data.user) {
    const { data: org, error: orgError } = await supabase
      .from("organizations")
      .insert({ name: company })
      .select("id")
      .single()

    if (org && !orgError) {
      await supabase
        .from("profiles")
        .update({
          organization_id: org.id,
          full_name: fullName,
          role: "owner",
        })
        .eq("id", data.user.id)
    }
  }

  redirect("/painel")
}

export async function signIn(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get("email") as string
  const password = formData.get("password") as string

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  redirect("/painel")
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/entrar")
}

export async function resetPassword(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get("email") as string

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/callback`,
  })

  if (error) {
    return { error: error.message }
  }

  return { success: "Verifique o seu email para instruções de recuperação." }
}
