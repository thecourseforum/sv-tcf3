/**
 * Mock for $app/navigation used by browser component tests.
 * Provides a no-op goto so components that import it can be rendered
 * without SvelteKit's runtime.
 */
export function goto(
    _url: string,
    _opts?: Record<string, unknown>,
): Promise<void> {
    return Promise.resolve();
}

export function invalidate(
    _url?: string | URL | ((url: URL) => boolean),
): Promise<void> {
    return Promise.resolve();
}

export function invalidateAll(): Promise<void> {
    return Promise.resolve();
}

export function preloadData(_href: string): Promise<void> {
    return Promise.resolve();
}

export function preloadCode(..._urls: string[]): Promise<void> {
    return Promise.resolve();
}

export function beforeNavigate(_callback: unknown): void {}
export function afterNavigate(_callback: unknown): void {}
export function onNavigate(_callback: unknown): void {}

export function pushState(_url: string | URL, _state: unknown): void {}
export function replaceState(_url: string | URL, _state: unknown): void {}
