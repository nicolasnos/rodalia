import { redirect } from "next/navigation";

import { getCurrentSeller } from "@/lib/auth";

export const instant = false;

export default async function Home() {
  const user = await getCurrentSeller();

  redirect(user?.seller ? "/cuenta" : "/entrar");
}
