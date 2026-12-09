import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useQuery } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api, ensureCsrfToken } from '../../utils/apiClient';
import { getWebAuthnErrorTranslationKey } from '../../utils/translations';
import LoginPage from '../LoginPage';

// --- Mocks ---

// Mock logo SVG import
vi.mock('../../assets/logo.svg', () => ({ default: 'logo.svg' }));

// Mock theme - must return a real MUI theme for ThemeProvider/CssBaseline
vi.mock('../../theme', async () => {
    const { createTheme } = await import('@mui/material/styles');
    return {
        default: () => createTheme({ palette: { mode: 'dark' } }),
    };
});

// Mock api client
vi.mock('../../utils/apiClient', () => ({
    api: {
        get: vi.fn(),
        post: vi.fn(),
    },
    ensureCsrfToken: vi.fn(() => Promise.resolve()),
    getErrorMessage: vi.fn((error: any) =>
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.message ||
        'An unknown error occurred'
    ),
    getWaitTime: vi.fn((error: any) => error?.response?.data?.waitTime || 0),
    isRateLimitError: vi.fn((error: any) => error?.response?.status === 429),
    isAuthError: vi.fn((error: any) => error?.response?.status === 401),
}));

// Mock translations util
vi.mock('../../utils/translations', () => ({
    getWebAuthnErrorTranslationKey: vi.fn(() => null),
}));

// Mock @simplewebauthn/browser
vi.mock('@simplewebauthn/browser', () => ({
    startAuthentication: vi.fn(),
}));

// Mock useAuth
const mockLogin = vi.fn();
vi.mock('../../contexts/AuthContext', () => ({
    useAuth: () => ({
        login: mockLogin,
    }),
}));

// Mock useLanguage
vi.mock('../../contexts/LanguageContext', () => ({
    useLanguage: () => ({
        t: (key: string) => {
            // Return template with placeholder so .replace('{time}', ...) works
            if (key === 'waitTimeMessage') return 'waitTimeMessage {time}';
            if (key === 'gestureLoginIncorrectAttemptsRemaining') {
                return 'gestureLoginIncorrectAttemptsRemaining {count}';
            }
            return key;
        },
        setLanguage: vi.fn(),
    }),
}));

// --- Controllable useQuery / useMutation mocks ---

// Default query results keyed by queryKey[0]
let queryResults: Record<string, Record<string, unknown>> = {};

// Store mutation callbacks so tests can invoke onSuccess/onError
let mutationCallbacks: Record<string, { onSuccess?: (...args: unknown[]) => void; onError?: (...args: unknown[]) => void }> = {};
let mutationFns: Record<string, (...args: any[]) => Promise<any>> = {};

// Store mutation mocks so tests can invoke onSuccess/onError and check mutate calls
let mutationMocks: Record<string, Record<string, unknown>> = {};

// Helper to get or create a mutation mock for a given key.
// Returns the same mock on subsequent calls with the same key (across re-renders).
const getOrCreateMutationMock = (key: string, callbacks: { onSuccess?: (...args: unknown[]) => void; onError?: (...args: unknown[]) => void }) => {
    if (!mutationMocks[key]) {
        mutationCallbacks[key] = callbacks;
        mutationMocks[key] = {
            mutate: vi.fn(),
            mutateAsync: vi.fn(),
            isPending: false,
            isError: false,
            reset: vi.fn(),
        };
    }
    return mutationMocks[key];
};

const mockQueryClient = {
    invalidateQueries: vi.fn(),
    setQueryData: vi.fn(),
    getQueryData: vi.fn(),
    getQueryState: vi.fn(),
};

// Track mutation call order so we can assign keys
let mutationCallIndex = 0;
const mutationKeyOrder = [
    'adminLogin',      // 1st useMutation call in component
    'gestureLogin',    // 2nd
    'visitorLogin',    // 3rd
    'passkeyLogin',    // 4th
];

vi.mock('@tanstack/react-query', () => ({
    useQuery: vi.fn(({ queryKey }: { queryKey: string[] }) => {
        const key = queryKey[0];
        return queryResults[key] || {
            data: undefined,
            isLoading: false,
            isError: false,
            refetch: vi.fn(),
        };
    }),
    useMutation: vi.fn(({ mutationFn, onSuccess, onError }: { mutationFn?: (...args: any[]) => Promise<any>; onSuccess?: (...args: unknown[]) => void; onError?: (...args: unknown[]) => void }) => {
        const key = mutationKeyOrder[mutationCallIndex % mutationKeyOrder.length];
        mutationCallIndex++;
        if (mutationFn) {
            mutationFns[key] = mutationFn;
        }
        return getOrCreateMutationMock(key, { onSuccess, onError });
    }),
    useQueryClient: vi.fn(() => mockQueryClient),
}));

// --- Helpers ---

/** Set default query results that produce the "normal login form" state */
const setNormalState = (overrides: Record<string, unknown> = {}) => {
    queryResults = {
        healthCheck: {
            data: {
                loginRequired: true,
                passwordEnabled: true,
                passwordLoginAllowed: true,
                visitorUserEnabled: false,
                isVisitorPasswordSet: false,
                hasVisitorUsers: false,
                websiteName: 'MyTube',
                ...overrides,
            },
            isLoading: false,
            isError: false,
            refetch: vi.fn(),
        },
        'passkeys-exists': {
            data: overrides.passkeysExist !== undefined
                ? { exists: overrides.passkeysExist }
                : { exists: false },
            isLoading: false,
            isError: false,
            refetch: vi.fn(),
        },
        'gesture-login-status': {
            data: overrides.gestureStatus,
            isLoading: false,
            isError: false,
            refetch: vi.fn(),
        },
    };
};

const GESTURE_AVAILABLE = {
    configured: true,
    canConfigure: true,
    locked: false,
    available: true,
    attemptsRemaining: 3,
    resetRequired: false,
};

const GESTURE_LOCKED = {
    configured: true,
    canConfigure: true,
    locked: true,
    available: false,
    attemptsRemaining: 0,
    resetRequired: false,
};

const gesturePanel = () => screen.queryByTestId('gesture-login-panel');
const loginMethodToggle = () => screen.queryByRole('group', { name: 'loginMethod' });
const switchToPassword = () => fireEvent.click(screen.getByRole('button', { name: 'loginMethodPassword' }));

const drawGesture = (dots: number[]) => {
    const svg = screen.getByTestId('gesture-pattern').querySelector('svg')!;
    svg.getBoundingClientRect = () =>
        ({ left: 0, top: 0, width: 300, height: 300, right: 300, bottom: 300, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
    const centre = (dot: number) => ({
        clientX: (dot % 3) * 100 + 50,
        clientY: Math.floor(dot / 3) * 100 + 50,
    });
    const primary = { pointerId: 1, isPrimary: true, button: 0, pointerType: 'mouse' };

    fireEvent.pointerDown(svg, { ...primary, ...centre(dots[0]) });
    for (const dot of dots.slice(1)) {
        fireEvent.pointerMove(svg, { ...primary, ...centre(dot) });
    }
    fireEvent.pointerUp(svg, { ...primary, ...centre(dots[dots.length - 1]) });
};

/** Set query results that produce the "checking connection" (loading) state */
const setLoadingState = () => {
    queryResults = {
        healthCheck: {
            data: undefined,
            isLoading: true,
            isError: false,
            refetch: vi.fn(),
        },
    };
};

/** Set query results that produce the "connection error" state */
const setErrorState = () => {
    const refetchFn = vi.fn();
    queryResults = {
        healthCheck: {
            data: undefined,
            isLoading: false,
            isError: true,
            refetch: refetchFn,
        },
    };
    return { refetchFn };
};

const triggerAdminRateLimit = (waitTime: number) => {
    act(() => {
        mutationCallbacks['adminLogin']?.onError?.({
            response: {
                status: 429,
                data: { waitTime },
            },
        });
    });
};

// --- Tests ---

describe('LoginPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mutationCallIndex = 0;
        mutationMocks = {};
        mutationCallbacks = {};
        mutationFns = {};
        queryResults = {};
    });

    // 1. Connection checking state
    describe('connection checking state', () => {
        it('shows CircularProgress and "checkingConnection" text', () => {
            setLoadingState();
            render(<LoginPage />);

            expect(screen.getByRole('progressbar')).toBeInTheDocument();
            expect(screen.getByText('checkingConnection')).toBeInTheDocument();
        });
    });

    // 2. Connection error state
    describe('connection error state', () => {
        it('shows error avatar, connectionError text, and retry button', () => {
            const { refetchFn } = setErrorState();
            render(<LoginPage />);

            expect(screen.getByText('connectionError')).toBeInTheDocument();
            expect(screen.getByText('backendConnectionFailed')).toBeInTheDocument();

            const retryButton = screen.getByText('retry');
            expect(retryButton).toBeInTheDocument();

            fireEvent.click(retryButton);
            expect(refetchFn).toHaveBeenCalled();
        });
    });

    // 3. Normal login form
    describe('normal login form', () => {
        it('shows sign in title, password field, and sign in button', () => {
            setNormalState();
            const { container } = render(<LoginPage />);

            // Both the h1 and submit button say "signIn"
            const signInElements = screen.getAllByText('signIn');
            expect(signInElements.length).toBe(2);
            // Password input by id
            const passwordInput = container.querySelector('#password');
            expect(passwordInput).toBeInTheDocument();
            // Submit button
            const submitButton = screen.getByRole('button', { name: 'signIn' });
            expect(submitButton).toBeInTheDocument();
        });
    });

    // 4. Password visibility toggle
    describe('password visibility toggle', () => {
        it('clicking eye icon toggles password field type', () => {
            setNormalState();
            const { container } = render(<LoginPage />);

            const passwordInput = container.querySelector('#password') as HTMLInputElement;
            expect(passwordInput).toHaveAttribute('type', 'password');

            const toggleButton = screen.getByLabelText('togglePasswordVisibility');
            fireEvent.click(toggleButton);
            expect(passwordInput).toHaveAttribute('type', 'text');

            fireEvent.click(toggleButton);
            expect(passwordInput).toHaveAttribute('type', 'password');
        });
    });

    // 5. Admin form submission
    describe('admin form submission', () => {
        it('calls adminLoginMutation.mutate with password', () => {
            setNormalState();
            const { container } = render(<LoginPage />);

            const passwordInput = container.querySelector('#password') as HTMLInputElement;
            fireEvent.change(passwordInput, { target: { value: 'mySecret' } });

            // Click the submit button to trigger form submission
            const submitButton = screen.getByRole('button', { name: 'signIn' });
            fireEvent.click(submitButton);

            expect(mutationMocks['adminLogin'].mutate).toHaveBeenCalledWith('mySecret');
        });

        it('refreshes CSRF before posting the admin password', async () => {
            setNormalState();
            vi.mocked(api.post).mockResolvedValue({ data: { success: true, role: 'admin' } } as any);
            render(<LoginPage />);

            const result = await mutationFns['adminLogin']('mySecret');

            expect(ensureCsrfToken).toHaveBeenCalledWith({ refresh: true });
            expect(api.post).toHaveBeenCalledWith('/settings/verify-admin-password', { password: 'mySecret' });
            expect(result).toEqual({ success: true, role: 'admin' });
        });

        it('does not submit when waitTime > 0', () => {
            setNormalState();
            const { container } = render(<LoginPage />);
            triggerAdminRateLimit(5000);

            const passwordInput = container.querySelector('#password') as HTMLInputElement;
            fireEvent.change(passwordInput, { target: { value: 'mySecret' } });

            const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
            fireEvent.click(submitButton);

            expect(mutationMocks['adminLogin'].mutate).not.toHaveBeenCalled();
        });
    });

    // 6. Visitor tab rendering
    describe('visitor tab rendering', () => {
        it('shows tabs when showVisitorTab is true', () => {
            setNormalState({
                visitorUserEnabled: true,
                isVisitorPasswordSet: true,
            });
            render(<LoginPage />);

            expect(screen.getByRole('tablist')).toBeInTheDocument();
            expect(screen.getByText('admin')).toBeInTheDocument();
            expect(screen.getByText('visitorUser')).toBeInTheDocument();
        });
    });

    // 7. Visitor tab hidden
    describe('visitor tab hidden', () => {
        it('does not show tabs when showVisitorTab is false', () => {
            setNormalState({
                visitorUserEnabled: false,
                isVisitorPasswordSet: false,
            });
            render(<LoginPage />);

            expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
        });
    });

    // 8. Visitor form submission
    describe('visitor form submission', () => {
        it('calls visitorLoginMutation.mutate when visitor form is submitted', () => {
            setNormalState({
                visitorUserEnabled: true,
                isVisitorPasswordSet: true,
            });
            const { container } = render(<LoginPage />);

            // Switch to visitor tab
            const visitorTab = screen.getByText('visitorUser');
            fireEvent.click(visitorTab);

            const visitorUsernameInput = container.querySelector('#visitorUsername') as HTMLInputElement;
            const visitorPasswordInput = container.querySelector('#visitorPassword') as HTMLInputElement;
            fireEvent.change(visitorUsernameInput, { target: { value: 'alice' } });
            fireEvent.change(visitorPasswordInput, { target: { value: 'visitorPass' } });

            const form = visitorPasswordInput.closest('form')!;
            fireEvent.submit(form);

            expect(mutationMocks['visitorLogin'].mutate).toHaveBeenCalledWith({
                username: 'alice',
                password: 'visitorPass',
            });
        });

        it('refreshes CSRF before posting named visitor credentials', async () => {
            setNormalState({
                visitorUserEnabled: true,
                hasVisitorUsers: true,
            });
            vi.mocked(api.post).mockResolvedValue({ data: { success: true, role: 'visitor', username: 'Alice' } } as any);
            render(<LoginPage />);

            const result = await mutationFns['visitorLogin']({
                username: 'alice',
                password: 'visitorPass',
            });

            expect(ensureCsrfToken).toHaveBeenCalledWith({ refresh: true });
            expect(api.post).toHaveBeenCalledWith('/settings/verify-user-login', {
                username: 'alice',
                password: 'visitorPass',
            });
            expect(result).toEqual({ success: true, role: 'visitor', username: 'Alice' });
        });

        it('does not submit visitor form when waitTime > 0', () => {
            setNormalState({
                visitorUserEnabled: true,
                isVisitorPasswordSet: true,
            });
            const { container } = render(<LoginPage />);
            triggerAdminRateLimit(5000);

            // Switch to visitor tab
            const visitorTab = screen.getByText('visitorUser');
            fireEvent.click(visitorTab);

            const visitorPasswordInput = container.querySelector('#visitorPassword') as HTMLInputElement;
            fireEvent.change(visitorPasswordInput, { target: { value: 'visitorPass' } });

            const form = visitorPasswordInput.closest('form')!;
            fireEvent.submit(form);

            expect(mutationMocks['visitorLogin'].mutate).not.toHaveBeenCalled();
        });

        it('toggles visitor password visibility', () => {
            setNormalState({
                visitorUserEnabled: true,
                isVisitorPasswordSet: true,
            });
            const { container } = render(<LoginPage />);

            // Switch to visitor tab
            fireEvent.click(screen.getByText('visitorUser'));

            const visitorPasswordInput = container.querySelector('#visitorPassword') as HTMLInputElement;
            expect(visitorPasswordInput).toHaveAttribute('type', 'password');

            // There are two toggle buttons (admin and visitor), get the visible one
            const toggleButtons = screen.getAllByLabelText('togglePasswordVisibility');
            const visibleToggle = toggleButtons[toggleButtons.length - 1];
            fireEvent.click(visibleToggle);
            expect(visitorPasswordInput).toHaveAttribute('type', 'text');
        });
    });

    // 9. Passkey button shown when passkeysExist and passwordLoginAllowed
    describe('passkey button', () => {
        it('shows passkey button as outlined variant when passkeysExist and passwordLoginAllowed', () => {
            setNormalState({ passkeysExist: true, passwordLoginAllowed: true });
            render(<LoginPage />);

            const passkeyButton = screen.getByText('loginWithPasskey');
            expect(passkeyButton).toBeInTheDocument();
            // Should also see the OR divider
            expect(screen.getByText('or')).toBeInTheDocument();
        });
    });

    // 10. Passkey-only mode
    describe('passkey-only mode', () => {
        it('shows passkey button as primary (contained) when passwordLoginAllowed is false', () => {
            setNormalState({
                passkeysExist: true,
                passwordLoginAllowed: false,
            });
            render(<LoginPage />);

            const passkeyButton = screen.getByText('loginWithPasskey');
            expect(passkeyButton).toBeInTheDocument();
            // OR divider should NOT be shown
            expect(screen.queryByText('or')).not.toBeInTheDocument();
            // Password field should NOT be shown
            expect(screen.queryByLabelText('password')).not.toBeInTheDocument();
        });
    });

    describe('first paint', () => {
        const healthCheckOptions = () =>
            vi.mocked(useQuery).mock.calls
                .map(([options]) => options as unknown as {
                    queryKey: string[];
                    initialData: () => unknown;
                    initialDataUpdatedAt: () => number | undefined;
                })
                .find((options) => options.queryKey[0] === 'healthCheck')!;

        it('starts from the answer the app already has instead of asking again', () => {
            const probed = { loginRequired: true, passwordEnabled: true };
            mockQueryClient.getQueryData.mockReturnValue(probed);
            mockQueryClient.getQueryState.mockReturnValue({ dataUpdatedAt: 1234 });
            setNormalState();
            render(<LoginPage />);

            const options = healthCheckOptions();
            expect(options.initialData()).toBe(probed);
            expect(options.initialDataUpdatedAt()).toBe(1234);
            expect(mockQueryClient.getQueryData).toHaveBeenCalledWith(['authSettings']);
        });

        it('fetches as before when the app has no answer yet', () => {
            mockQueryClient.getQueryData.mockReturnValue(undefined);
            mockQueryClient.getQueryState.mockReturnValue(undefined);
            setNormalState();
            render(<LoginPage />);

            const options = healthCheckOptions();
            expect(options.initialData()).toBeUndefined();
            expect(options.initialDataUpdatedAt()).toBeUndefined();
        });

        // The gesture grid sits above the password field, so showing the form
        // first and the grid a moment later pushed the whole form down.
        it.each(['gesture-login-status', 'passkeys-exists'])(
            'holds the sign-in methods back while %s is still loading',
            (pendingQuery) => {
                setNormalState({ gestureStatus: GESTURE_AVAILABLE, passkeysExist: true });
                const settled = queryResults[pendingQuery];
                queryResults[pendingQuery] = { ...settled, data: undefined, isLoading: true };
                const { container, rerender } = render(<LoginPage />);

                expect(container.querySelector('#password')).toBeNull();
                expect(loginMethodToggle()).toBeNull();
                expect(gesturePanel()).toBeNull();
                expect(screen.queryByText('loginWithPasskey')).toBeNull();
                expect(screen.getByRole('progressbar')).toBeTruthy();
                // The page frame is already up: only the methods wait.
                expect(screen.getByText('MyTube')).toBeTruthy();

                queryResults[pendingQuery] = settled;
                rerender(<LoginPage />);

                // The toggle arrives with the methods it switches between.
                expect(loginMethodToggle()).toBeTruthy();
                expect(gesturePanel()).toBeTruthy();
                expect(screen.getByText('loginWithPasskey')).toBeTruthy();
                expect(screen.queryByRole('progressbar')).toBeNull();
            }
        );
    });

    describe('gesture login', () => {
        it('renders the grid instead of the admin password field when available', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            const { container } = render(<LoginPage />);

            expect(gesturePanel()).toBeTruthy();
            expect(container.querySelector('#password')).toBeNull();
        });

        it('does not render the grid when the status is unknown', () => {
            setNormalState();
            render(<LoginPage />);

            // A failed or pending status must not be treated as "configured".
            expect(gesturePanel()).toBeNull();
        });

        it('does not render the grid when the credential is locked', () => {
            setNormalState({ gestureStatus: GESTURE_LOCKED });
            render(<LoginPage />);

            expect(gesturePanel()).toBeNull();
            expect(screen.getByTestId('gesture-locked-notice')).toBeTruthy();
        });

        it('never renders the grid on the visitor tab', () => {
            setNormalState({
                gestureStatus: GESTURE_AVAILABLE,
                visitorUserEnabled: true,
                isVisitorPasswordSet: true,
            });
            render(<LoginPage />);

            fireEvent.click(screen.getByText('visitorUser'));

            expect(gesturePanel()).toBeNull();
        });

        it('clears gesture feedback when leaving and returning to the admin tab', () => {
            setNormalState({
                gestureStatus: GESTURE_AVAILABLE,
                visitorUserEnabled: true,
                isVisitorPasswordSet: true,
            });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['gestureLogin']?.onError?.({
                    response: { status: 401, data: { code: 'gesture_incorrect', attemptsRemaining: 2 } },
                });
            });
            expect(screen.getByTestId('gesture-login-message')).toBeTruthy();

            fireEvent.click(screen.getByText('visitorUser'));
            fireEvent.click(screen.getByText('admin'));

            expect(screen.queryByTestId('gesture-login-message')).toBeNull();
        });

        it('submits the canonical pattern on release', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            render(<LoginPage />);

            drawGesture([0, 2]);

            // The midpoint is filled in before the request leaves the page.
            expect(mutationMocks['gestureLogin'].mutate).toHaveBeenCalledWith([0, 1, 2]);
        });

        it('does not submit a draw that is too short', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            render(<LoginPage />);

            drawGesture([0, 4]);

            expect(mutationMocks['gestureLogin'].mutate).not.toHaveBeenCalled();
        });

        it('logs in as admin on success', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['gestureLogin']?.onSuccess?.({ role: 'admin' });
            });

            expect(mockLogin).toHaveBeenCalledWith('admin');
        });

        it('shows the remaining count for a wrong gesture and keeps the password usable', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            const { container } = render(<LoginPage />);

            act(() => {
                mutationCallbacks['gestureLogin']?.onError?.({
                    response: { status: 401, data: { code: 'gesture_incorrect', attemptsRemaining: 2 } },
                });
            });

            expect(screen.getByTestId('gesture-login-message').textContent).toContain('2');
            switchToPassword();
            expect(container.querySelector('#password')).not.toBeDisabled();
        });

        it('shows a wrong gesture warning exactly once', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['gestureLogin']?.onError?.({
                    response: { status: 401, data: { code: 'gesture_incorrect', attemptsRemaining: 2 } },
                });
            });

            // The grid's live region announces it; only the page's alert draws
            // it. Both drawing it put two identical warnings under the grid.
            const alert = screen.getByTestId('gesture-login-message');
            const live = screen.getByTestId('gesture-live-region');
            expect(live.getAttribute('data-rendered')).toBe('false');
            expect(alert.textContent).toBe(live.textContent);
        });

        it('caches the locked state and stops rendering the grid', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['gestureLogin']?.onError?.({
                    response: { status: 423, data: { code: 'gesture_locked', attemptsRemaining: 0 } },
                });
            });

            expect(mockQueryClient.setQueryData).toHaveBeenCalledWith(
                ['gesture-login-status'],
                expect.any(Function)
            );
        });

        it('does not disable password recovery when only the gesture is throttled', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            const { container } = render(<LoginPage />);

            act(() => {
                mutationCallbacks['gestureLogin']?.onError?.({
                    response: { status: 429, data: { waitTime: 60000 } },
                });
            });

            // The server buckets are independent; the UI must not turn a
            // gesture throttle into a password lockout.
            expect(screen.getByTestId('gesture-login-message')).toBeTruthy();
            switchToPassword();
            expect(container.querySelector('#password')).not.toBeDisabled();
        });

        it('does not decrement the remaining count on a network failure', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['gestureLogin']?.onError?.({ message: 'Network Error' });
            });

            // Server state is unknown: refetch rather than guess.
            expect(mockQueryClient.setQueryData).not.toHaveBeenCalled();
            expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
                queryKey: ['gesture-login-status'],
            });
        });

        it('invalidates the gesture status after a successful admin password login', () => {
            setNormalState({ gestureStatus: GESTURE_LOCKED });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['adminLogin']?.onSuccess?.({ role: 'admin' });
            });

            // That login just cleared the lock on the server.
            expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
                queryKey: ['gesture-login-status'],
            });
        });
    });

    // Stacked, the grid and the password form ran past one phone screen.
    describe('login method toggle', () => {
        it('is not shown when gesture login is off', () => {
            setNormalState({ passkeysExist: true });
            const { container } = render(<LoginPage />);

            expect(loginMethodToggle()).toBeNull();
            expect(container.querySelector('#password')).toBeTruthy();
        });

        it('is not shown when the gesture is locked, so the password is there', () => {
            setNormalState({ gestureStatus: GESTURE_LOCKED });
            const { container } = render(<LoginPage />);

            expect(loginMethodToggle()).toBeNull();
            expect(container.querySelector('#password')).toBeTruthy();
            expect(screen.getByTestId('gesture-locked-notice')).toBeTruthy();
        });

        it('starts on the gesture, keeping passkey and reset password below it', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE, passkeysExist: true });
            render(<LoginPage />);

            expect(loginMethodToggle()).toBeTruthy();
            expect(screen.getByRole('button', { name: 'loginMethodGesture' })).toHaveAttribute('aria-pressed', 'true');
            expect(screen.getByRole('button', { name: 'loginMethodPassword' })).toHaveAttribute('aria-pressed', 'false');
            expect(gesturePanel()).toBeTruthy();
            expect(screen.getByText('loginWithPasskey')).toBeTruthy();
            expect(screen.getByText('resetPassword')).toBeTruthy();
            // Only the divider before the passkey is left.
            expect(screen.getAllByText('or')).toHaveLength(1);
        });

        it('switches to the password form and focuses it', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            const { container } = render(<LoginPage />);

            switchToPassword();

            const passwordInput = container.querySelector('#password');
            expect(passwordInput).toBeTruthy();
            expect(document.activeElement).toBe(passwordInput);
            expect(gesturePanel()).toBeNull();
            expect(screen.getByRole('button', { name: 'loginMethodPassword' })).toHaveAttribute('aria-pressed', 'true');
        });

        it('switches back to the gesture', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            const { container } = render(<LoginPage />);

            switchToPassword();
            fireEvent.click(screen.getByRole('button', { name: 'loginMethodGesture' }));

            expect(gesturePanel()).toBeTruthy();
            expect(container.querySelector('#password')).toBeNull();
        });

        it('keeps the current method when its button is pressed again', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            render(<LoginPage />);

            fireEvent.click(screen.getByRole('button', { name: 'loginMethodGesture' }));

            expect(gesturePanel()).toBeTruthy();
            expect(screen.getByRole('button', { name: 'loginMethodGesture' })).toHaveAttribute('aria-pressed', 'true');
        });

        it('submits the admin password after switching', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            const { container } = render(<LoginPage />);

            switchToPassword();
            fireEvent.change(container.querySelector('#password')!, { target: { value: 'mySecret' } });
            fireEvent.click(screen.getByRole('button', { name: 'signIn' }));

            expect(mutationMocks['adminLogin'].mutate).toHaveBeenCalledWith('mySecret');
        });

        it('clears gesture feedback when switching to the password and back', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['gestureLogin']?.onError?.({
                    response: { status: 401, data: { code: 'gesture_incorrect', attemptsRemaining: 2 } },
                });
            });
            expect(screen.getByTestId('gesture-login-message')).toBeTruthy();

            switchToPassword();
            fireEvent.click(screen.getByRole('button', { name: 'loginMethodGesture' }));

            expect(screen.queryByTestId('gesture-login-message')).toBeNull();
        });

        it('ignores the feedback of a gesture answer that lands after switching to the password', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            render(<LoginPage />);
            const wrongGesture = {
                response: { status: 401, data: { code: 'gesture_incorrect', attemptsRemaining: 2 } },
            };

            drawGesture([0, 2]);
            switchToPassword();
            act(() => {
                mutationCallbacks['gestureLogin']?.onError?.(wrongGesture);
            });
            fireEvent.click(screen.getByRole('button', { name: 'loginMethodGesture' }));

            // The server's count still reaches the cache; only the warning for
            // the grid the user left is dropped.
            expect(mockQueryClient.setQueryData).toHaveBeenCalledWith(['gesture-login-status'], expect.any(Function));
            expect(screen.queryByTestId('gesture-login-message')).toBeNull();
            expect(screen.getByTestId('gesture-pattern').getAttribute('data-outcome')).toBe('idle');

            // A new draw on this grid gets its feedback again.
            drawGesture([0, 2]);
            act(() => {
                mutationCallbacks['gestureLogin']?.onError?.(wrongGesture);
            });
            expect(screen.getByTestId('gesture-login-message')).toBeTruthy();
        });

        it('falls back to the password form when the gesture locks', () => {
            setNormalState({ gestureStatus: GESTURE_AVAILABLE });
            const { container, rerender } = render(<LoginPage />);

            queryResults['gesture-login-status'] = { ...queryResults['gesture-login-status'], data: GESTURE_LOCKED };
            rerender(<LoginPage />);

            expect(loginMethodToggle()).toBeNull();
            expect(gesturePanel()).toBeNull();
            expect(container.querySelector('#password')).toBeTruthy();
        });
    });

    // 11. Reset password button shown
    describe('reset password button', () => {
        it('shows reset password button', () => {
            render(<LoginPage />);

            expect(screen.getByText('resetPassword')).toBeInTheDocument();
        });
    });

    // 13. Wait time warning
    describe('wait time warning', () => {
        it('shows Alert when waitTime > 0 from a rate-limit response', () => {
            setNormalState();
            render(<LoginPage />);
            triggerAdminRateLimit(5000);

            expect(screen.getAllByText(/waitTimeMessage 5 seconds/).length).toBeGreaterThan(0);
        });

        it('disables sign in button when waitTime > 0', () => {
            setNormalState();
            const { container } = render(<LoginPage />);
            triggerAdminRateLimit(5000);

            const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
            expect(submitButton).toBeDisabled();
        });
    });

    // 14. Website name display
    describe('website name display', () => {
        it('shows custom website name', () => {
            setNormalState({ websiteName: 'MyCustomSite' });
            render(<LoginPage />);

            expect(screen.getByText('MyCustomSite')).toBeInTheDocument();
        });

        it('shows "Powered by MyTube" when website name is not MyTube', () => {
            setNormalState({ websiteName: 'MyCustomSite' });
            render(<LoginPage />);

            expect(screen.getByText('Powered by MyTube')).toBeInTheDocument();
        });

        it('does not show "Powered by MyTube" when website name is MyTube', () => {
            setNormalState({ websiteName: 'MyTube' });
            render(<LoginPage />);

            expect(screen.queryByText('Powered by MyTube')).not.toBeInTheDocument();
        });
    });

    // 15. VersionInfo renders (real component)
    describe('VersionInfo', () => {
        it('renders VersionInfo component with version text', () => {
            setNormalState();
            render(<LoginPage />);

            // Real VersionInfo renders a version string like "vX.Y.Z"
            // It uses import.meta.env.VITE_APP_VERSION
            expect(screen.getByText(/v\d/)).toBeInTheDocument();
        });
    });

    // 16. Reset password guidance
    describe('reset password flow', () => {
        it('opens guidance modal when reset button clicked', () => {
            setNormalState();
            render(<LoginPage />);

            fireEvent.click(screen.getByText('resetPassword'));

            const dialog = screen.getByRole('dialog');
            expect(dialog).toBeInTheDocument();
            expect(within(dialog).getByText('resetPassword')).toBeInTheDocument();
            expect(within(dialog).getByText(/backend environment/)).toBeInTheDocument();
            expect(within(dialog).getByText(/node dist\/scripts\/reset-password\.js <new-password>/)).toBeInTheDocument();
            expect(within(dialog).getByText(/docker exec -it mytube-backend node \/app\/dist\/scripts\/reset-password\.js <new-password>/)).toBeInTheDocument();
        });

        it('closes reset guidance modal when confirm is clicked', async () => {
            setNormalState();
            render(<LoginPage />);

            fireEvent.click(screen.getByText('resetPassword'));
            const dialog = screen.getByRole('dialog');
            const confirmButton = within(dialog).getByText('confirm');
            fireEvent.click(confirmButton);

            await waitFor(() => {
                expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
            });
        });
    });

    // 17. AlertModal shown on login error via mutation onError
    describe('alert modal via mutation callbacks', () => {
        it('shows alert modal when admin login receives incorrect password', () => {
            setNormalState();
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['adminLogin']?.onError?.({
                    response: {
                        status: 401,
                        data: { message: 'Incorrect admin password' },
                    },
                });
            });

            // Real AlertModal renders a MUI Dialog
            const dialog = screen.getByRole('dialog');
            expect(dialog).toBeInTheDocument();
            expect(within(dialog).getByText('error')).toBeInTheDocument();
            expect(within(dialog).getByText('incorrectPassword')).toBeInTheDocument();
        });

        it('explains that the old default admin password no longer works', () => {
            setNormalState();
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['adminLogin']?.onError?.({
                    response: {
                        status: 401,
                        data: {
                            message: 'The old default admin password 123 no longer works.',
                            errorKey: 'adminPasswordRetiredDefault',
                        },
                    },
                });
            });

            const dialog = screen.getByRole('dialog');
            expect(within(dialog).getByText('adminPasswordRetiredDefault')).toBeInTheDocument();
        });

        it('shows alert with wait time when too many attempts (429)', () => {
            setNormalState();
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['adminLogin']?.onError?.({
                    response: {
                        status: 429,
                        data: { waitTime: 60000 },
                    },
                });
            });

            const dialog = screen.getByRole('dialog');
            expect(dialog).toBeInTheDocument();
            expect(within(dialog).getByText(/tooManyAttempts/)).toBeInTheDocument();
        });

        it('shows alert on login network error via onError', () => {
            setNormalState();
            render(<LoginPage />);

            // Simulate a network error
            act(() => {
                mutationCallbacks['adminLogin']?.onError?.(new Error('Network error'));
            });

            const dialog = screen.getByRole('dialog');
            expect(dialog).toBeInTheDocument();
            expect(within(dialog).getByText('loginFailed')).toBeInTheDocument();
        });

        it('closes alert modal when confirm is clicked', async () => {
            setNormalState();
            render(<LoginPage />);

            // Trigger alert
            act(() => {
                mutationCallbacks['adminLogin']?.onError?.(new Error('Network error'));
            });

            const dialog = screen.getByRole('dialog');
            expect(dialog).toBeInTheDocument();

            // Click the confirm/close button in AlertModal
            const confirmButton = within(dialog).getByText('confirm');
            fireEvent.click(confirmButton);

            // Dialog should close (MUI Dialog uses transitions)
            await waitFor(() => {
                expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
            });
        });

        it('shows generic loginFailed for unknown status codes', () => {
            setNormalState();
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['adminLogin']?.onError?.({
                    response: {
                        status: 500,
                        data: { message: 'Server error' },
                    },
                });
            });

            const dialog = screen.getByRole('dialog');
            expect(within(dialog).getByText('loginFailed')).toBeInTheDocument();
        });
    });

    // 18. Successful login calls login()
    describe('successful login', () => {
        it('calls login with role on admin success', () => {
            setNormalState();
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['adminLogin']?.onSuccess?.({
                    success: true,
                    role: 'admin',
                });
            });

            expect(mockLogin).toHaveBeenCalledWith('admin');
        });

        it('calls login with role on visitor success', () => {
            setNormalState({
                visitorUserEnabled: true,
                isVisitorPasswordSet: true,
            });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['visitorLogin']?.onSuccess?.({
                    success: true,
                    role: 'visitor',
                    username: 'Alice',
                });
            });

            expect(mockLogin).toHaveBeenCalledWith('visitor', 'Alice');
        });
    });

    // 20. Auto-login when loginRequired is false
    describe('auto-login', () => {
        it('calls login() automatically when loginRequired is false', () => {
            setNormalState({ loginRequired: false });
            render(<LoginPage />);

            expect(mockLogin).toHaveBeenCalled();
        });
    });

    // 22. Visitor login error callbacks
    describe('visitor login error callbacks', () => {
        it('shows alert on visitor login 429 too many attempts', () => {
            setNormalState({
                visitorUserEnabled: true,
                isVisitorPasswordSet: true,
            });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['visitorLogin']?.onError?.({
                    response: {
                        status: 429,
                        data: { waitTime: 30000 },
                    },
                });
            });

            const dialog = screen.getByRole('dialog');
            expect(within(dialog).getByText(/tooManyAttempts/)).toBeInTheDocument();
        });

        it('shows alert on visitor login incorrect username or password', () => {
            setNormalState({
                visitorUserEnabled: true,
                isVisitorPasswordSet: true,
            });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['visitorLogin']?.onError?.({
                    response: {
                        status: 401,
                        data: { message: 'Incorrect username or password' },
                    },
                });
            });

            const dialog = screen.getByRole('dialog');
            expect(within(dialog).getByText('incorrectUsernameOrPassword')).toBeInTheDocument();
        });

        it('shows alert on visitor login network error', () => {
            setNormalState({
                visitorUserEnabled: true,
                isVisitorPasswordSet: true,
            });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['visitorLogin']?.onError?.(new Error('Network error'));
            });

            const dialog = screen.getByRole('dialog');
            expect(within(dialog).getByText('loginFailed')).toBeInTheDocument();
        });

        it('shows generic loginFailed for visitor unknown status codes', () => {
            setNormalState({
                visitorUserEnabled: true,
                isVisitorPasswordSet: true,
            });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['visitorLogin']?.onError?.({
                    response: {
                        status: 500,
                        data: { message: 'Server error' },
                    },
                });
            });

            const dialog = screen.getByRole('dialog');
            expect(within(dialog).getByText('loginFailed')).toBeInTheDocument();
        });

    });

    // 23. formatWaitTime edge cases
    describe('formatWaitTime', () => {
        it('formats minutes correctly', () => {
            setNormalState();
            render(<LoginPage />);
            triggerAdminRateLimit(120000);

            expect(screen.getAllByText(/2 minutes/).length).toBeGreaterThan(0);
        });

        it('formats hours correctly', () => {
            setNormalState();
            render(<LoginPage />);
            triggerAdminRateLimit(7200000);

            expect(screen.getAllByText(/2 hours/).length).toBeGreaterThan(0);
        });

        it('formats days correctly', () => {
            setNormalState();
            render(<LoginPage />);
            triggerAdminRateLimit(172800000);

            expect(screen.getAllByText(/2 days/).length).toBeGreaterThan(0);
        });

        it('formats singular second correctly', () => {
            setNormalState();
            render(<LoginPage />);
            triggerAdminRateLimit(1000);

            expect(screen.getAllByText(/1 second(?!s)/).length).toBeGreaterThan(0);
        });

        it('formats singular minute correctly', () => {
            setNormalState();
            render(<LoginPage />);
            triggerAdminRateLimit(60000);

            expect(screen.getAllByText(/1 minute(?!s)/).length).toBeGreaterThan(0);
        });

        it('formats sub-second as "a moment"', () => {
            setNormalState();
            render(<LoginPage />);
            triggerAdminRateLimit(500);

            expect(screen.getAllByText(/a moment/).length).toBeGreaterThan(0);
        });
    });

    // 24. Passkey login callbacks
    describe('passkey login callbacks', () => {
        it('calls login with role on passkey success', () => {
            setNormalState({ passkeysExist: true, passwordLoginAllowed: true });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['passkeyLogin']?.onSuccess?.({
                    role: 'admin',
                });
            });

            expect(mockLogin).toHaveBeenCalledWith('admin');
        });

        it('calls login without role on passkey success without role', () => {
            setNormalState({ passkeysExist: true, passwordLoginAllowed: true });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['passkeyLogin']?.onSuccess?.({});
            });

            expect(mockLogin).toHaveBeenCalled();
        });

        it('shows alert on passkey login error with backend error message', () => {
            setNormalState({ passkeysExist: true, passwordLoginAllowed: true });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['passkeyLogin']?.onError?.({
                    response: { data: { error: 'No passkeys registered' } },
                });
            });

            const dialog = screen.getByRole('dialog');
            expect(within(dialog).getByText('No passkeys registered')).toBeInTheDocument();
        });

        it('shows alert on passkey login error with message field', () => {
            setNormalState({ passkeysExist: true, passwordLoginAllowed: true });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['passkeyLogin']?.onError?.({
                    response: { data: { message: 'Server error' } },
                });
            });

            const dialog = screen.getByRole('dialog');
            expect(within(dialog).getByText('Server error')).toBeInTheDocument();
        });

        it('shows alert on passkey login error with generic message', () => {
            setNormalState({ passkeysExist: true, passwordLoginAllowed: true });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['passkeyLogin']?.onError?.({
                    message: 'Something went wrong',
                });
            });

            const dialog = screen.getByRole('dialog');
            expect(within(dialog).getByText('Something went wrong')).toBeInTheDocument();
        });

        it('shows translated error when WebAuthn error key matches', () => {
            vi.mocked(getWebAuthnErrorTranslationKey).mockReturnValueOnce('webAuthnCancelled' as ReturnType<typeof getWebAuthnErrorTranslationKey>);
            setNormalState({ passkeysExist: true, passwordLoginAllowed: true });
            render(<LoginPage />);

            act(() => {
                mutationCallbacks['passkeyLogin']?.onError?.({
                    message: 'The operation was cancelled',
                });
            });

            const dialog = screen.getByRole('dialog');
            expect(within(dialog).getByText('webAuthnCancelled')).toBeInTheDocument();
        });
    });
});
