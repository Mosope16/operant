import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createAsset } from "@/app/actions/assets";
import { redirect } from "next/navigation";

import { getAuthenticatedUser } from "@/lib/services/auth.service";

export default async function NewAssetPage() {
  const user = await getAuthenticatedUser();
  const orgId = user.tenantId;

  async function action(formData: FormData) {
    "use server";
    await createAsset(formData);
    redirect(`/assets`);
  }

  return (
    <div className="max-w-xl mx-auto w-full space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Add New Asset</h1>
      
      <form action={action} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Asset Name</Label>
          <Input id="name" name="name" required placeholder="e.g. HVAC Unit A" />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input id="category" name="category" required placeholder="e.g. HVAC" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" name="location" required placeholder="e.g. Roof" />
        </div>

        <Button type="submit" className="w-full">Save Asset</Button>
      </form>
    </div>
  );
}
