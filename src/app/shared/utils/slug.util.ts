
export function toSlug(title: string, author: string): string {
    return `${title}-${author}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}