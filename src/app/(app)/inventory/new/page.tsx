import { redirect } from "next/navigation";

export default function NewInventoryPage() {
  redirect("/inventory?action=new");
}
