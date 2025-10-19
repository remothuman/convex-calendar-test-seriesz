
// type JsonValue =
//   | string
//   | number
//   | boolean
//   | null
//   | JsonValue[]
//   | { [key: string]: JsonValue };

export async function fetchJSONOrThrow<T = any>(...args: Parameters<typeof fetch>): Promise<T> {
    const response = await fetch(...args);
    if (!response.ok) {
        throw new Error(`Fetch failed with status ${response.status} ${response.statusText}`);
    }
    return response.json();
}

export function omit<T extends object, K extends keyof T>(
    obj: T,
    ...keys: K[]
): Omit<T, K> {
    const entries = Object.entries(obj).filter(([key]) => !keys.includes(key as K));
    return Object.fromEntries(entries) as Omit<T, K>;
}