import { redirect } from "next/navigation";

export default function LearnRedirectPage() {
  redirect("/practice?tab=track");
}
