"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
} from "@/app/actions/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Tags,
  Plus,
  Pencil,
  Trash2,
  HardDrive,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

export interface CategoryItem {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count: {
    assets: number;
  };
}

interface CategoriesTabProps {
  categories: CategoryItem[];
}

export function CategoriesTab({ categories }: CategoriesTabProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createDesc, setCreateDesc] = useState("");

  // Edit modal state
  const [editCat, setEditCat] = useState<CategoryItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  // Delete modal state
  const [deleteCat, setDeleteCat] = useState<CategoryItem | null>(null);

  // In-tab notifications & modal error
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!createName.trim()) {
      setModalError("Category name is required.");
      return;
    }

    startTransition(async () => {
      const res = await createCategoryAction({
        name: createName.trim(),
        description: createDesc.trim() || undefined,
      });

      if (res.success) {
        setCreateOpen(false);
        setCreateName("");
        setCreateDesc("");
        setFeedback({ type: "success", message: `Category created successfully.` });
        router.refresh();
      } else {
        setModalError(res.error || "Failed to create category.");
      }
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCat) return;
    setModalError(null);

    if (!editName.trim()) {
      setModalError("Category name is required.");
      return;
    }

    startTransition(async () => {
      const res = await updateCategoryAction(editCat.id, {
        name: editName.trim(),
        description: editDesc.trim() || undefined,
      });

      if (res.success) {
        setEditCat(null);
        setFeedback({ type: "success", message: `Category updated successfully.` });
        router.refresh();
      } else {
        setModalError(res.error || "Failed to update category.");
      }
    });
  };

  const handleDelete = () => {
    if (!deleteCat) return;
    setModalError(null);

    startTransition(async () => {
      const res = await deleteCategoryAction(deleteCat.id);
      if (res.success) {
        setDeleteCat(null);
        setFeedback({ type: "success", message: `Category "${deleteCat.name}" deleted.` });
        router.refresh();
      } else {
        setModalError(res.error || "Failed to delete category.");
      }
    });
  };

  const openEdit = (cat: CategoryItem) => {
    setEditCat(cat);
    setEditName(cat.name);
    setEditDesc(cat.description || "");
    setModalError(null);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Asset Categories</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Categorize equipment to streamline PM templates, inspections, and filtering.
          </p>
        </div>
        <Button
          onClick={() => {
            setCreateOpen(true);
            setModalError(null);
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </Button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-lg flex items-center justify-between gap-3 text-sm border animate-in fade-in duration-200 ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
              : "bg-destructive/10 border-destructive/20 text-destructive"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFeedback(null)}
            className="h-6 px-2 text-xs hover:bg-transparent"
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* Categories List */}
      {categories.length === 0 ? (
        <div className="border border-dashed rounded-xl p-12 text-center bg-card">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <Tags className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold">No asset categories configured</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mt-1 mb-5">
            Add categories such as &ldquo;HVAC & Refrigeration&rdquo;, &ldquo;Pumps & Motors&rdquo;, or &ldquo;Forklifts & Fleet&rdquo;.
          </p>
          <Button
            onClick={() => setCreateOpen(true)}
            variant="outline"
            className="border-emerald-600/30 text-emerald-600 hover:bg-emerald-500/10"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add First Category
          </Button>
        </div>
      ) : (
        <div className="border rounded-xl bg-card shadow-xs overflow-hidden">
          <div className="divide-y">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-muted/30 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-base">{cat.name}</span>
                  </div>
                  {cat.description ? (
                    <p className="text-sm text-muted-foreground line-clamp-2">{cat.description}</p>
                  ) : (
                    <p className="text-xs text-muted-foreground/60 italic">No description provided</p>
                  )}

                  <div className="flex items-center gap-3 pt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5 bg-muted/60 px-2 py-0.5 rounded-md">
                      <HardDrive className="w-3 h-3 text-emerald-600" />
                      {cat._count.assets} {cat._count.assets === 1 ? "asset" : "assets"} registered
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(cat)}
                    className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDeleteCat(cat);
                      setModalError(null);
                    }}
                    className="h-8 px-2.5 text-xs text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCreate}>
            <DialogHeader>
              <DialogTitle>Add Asset Category</DialogTitle>
            </DialogHeader>

            {modalError && (
              <div className="p-3 my-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="createCatName" className="text-sm font-medium">
                  Category Name *
                </Label>
                <Input
                  id="createCatName"
                  placeholder="e.g. Electrical Panels, Centrifugal Pumps"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  disabled={isPending}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="createCatDesc" className="text-sm font-medium">
                  Description
                </Label>
                <Input
                  id="createCatDesc"
                  placeholder="Typical maintenance protocols or manufacturer guidelines"
                  value={createDesc}
                  onChange={(e) => setCreateDesc(e.target.value)}
                  disabled={isPending}
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setCreateOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending || !createName.trim()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[100px]"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editCat} onOpenChange={(open) => !open && setEditCat(null)}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleUpdate}>
            <DialogHeader>
              <DialogTitle>Edit Asset Category</DialogTitle>
            </DialogHeader>

            {modalError && (
              <div className="p-3 my-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="editCatName" className="text-sm font-medium">
                  Category Name *
                </Label>
                <Input
                  id="editCatName"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  disabled={isPending}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="editCatDesc" className="text-sm font-medium">
                  Description
                </Label>
                <Input
                  id="editCatDesc"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  disabled={isPending}
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditCat(null)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending || !editName.trim()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[100px]"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={!!deleteCat} onOpenChange={(open) => !open && setDeleteCat(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="w-5 h-5" />
              Delete Asset Category
            </DialogTitle>
          </DialogHeader>

          {modalError && (
            <div className="p-3 my-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{modalError}</span>
            </div>
          )}

          <div className="py-3 text-sm text-muted-foreground space-y-2">
            <p>
              Are you sure you want to delete category <strong className="text-foreground">&ldquo;{deleteCat?.name}&rdquo;</strong>?
            </p>
            {(deleteCat?._count.assets || 0) > 0 ? (
              <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg text-xs space-y-1">
                <p className="font-semibold">Action blocked by database constraint:</p>
                <p>
                  This category currently has {deleteCat?._count.assets} asset(s) linked to it.
                  Every asset requires a category. Please edit those assets and assign them to another category before deleting &ldquo;{deleteCat?.name}&rdquo;.
                </p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                This action is permanent and cannot be undone.
              </p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeleteCat(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending || (deleteCat?._count.assets || 0) > 0}
              className="min-w-[100px]"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

