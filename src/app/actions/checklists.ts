'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function toggleChecklistItem(itemId: string, isCompleted: boolean) {
  try {
    const updated = await prisma.workOrderChecklistItem.update({
      where: { id: itemId },
      data: {
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
      },
      select: {
        workOrderId: true,
      }
    });

    // Revalidate the work order page
    revalidatePath(`/work-orders/${updated.workOrderId}`);
    revalidatePath('/work-orders');
    return { success: true };
  } catch (error) {
    console.error('Failed to toggle checklist item:', error);
    return { error: 'Failed to update checklist item' };
  }
}
