/**
 * Utility for serializing Prisma models across the Next.js React Server Component (RSC) boundary.
 * 
 * In Next.js App Router, passing Prisma `Decimal` instances from Server Components
 * to Client Components causes:
 * "Only plain objects can be passed to Client Components from Server Components. Decimal objects are not supported."
 * 
 * This utility recursively traverses objects/arrays and converts any Decimal instances into JavaScript numbers,
 * while preserving Dates, primitives, and plain object structure.
 */

function isDecimal(val: unknown): boolean {
  return (
    val !== null &&
    typeof val === "object" &&
    typeof (val as any).toNumber === "function" &&
    Array.isArray((val as any).d) &&
    typeof (val as any).e === "number" &&
    typeof (val as any).s === "number"
  );
}

export function serializeDecimals<T>(data: T): T {
  if (data === null || data === undefined) {
    return data;
  }

  if (isDecimal(data)) {
    return (data as any).toNumber();
  }

  if (data instanceof Date) {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map((item) => serializeDecimals(item)) as unknown as T;
  }

  if (typeof data === "object") {
    const serialized: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      serialized[key] = serializeDecimals(value);
    }
    return serialized as T;
  }

  return data;
}

