import { redirect } from "next/navigation";

/** Feedback moved to the owner's page. */
export default function FeedbackInbox() {
  redirect("/admin");
}
