import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AdvancedSettings from '../AdvancedSettings';

// Mock language context
vi.mock('../../../contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (key: string, vars?: Record<string, string>) => {
        if (vars) return `${key}:${JSON.stringify(vars)}`;
        return key;
    } }),
}));

// Mock api client
const mockPost = vi.fn();
vi.mock('../../../utils/apiClient', () => ({
    api: {
        post: (...args: any[]) => mockPost(...args),
    },
}));

describe('AdvancedSettings', () => {
    const defaultProps = {
        onChange: vi.fn(),
    };

    describe('Telegram Notifications', () => {
        it('should render telegram section', () => {
            render(<AdvancedSettings {...defaultProps} />);
            expect(screen.getByText('telegramNotifications')).toBeInTheDocument();
            expect(screen.getByText('telegramNotificationsDescription')).toBeInTheDocument();
        });

        it('should render telegram enable toggle', () => {
            render(<AdvancedSettings {...defaultProps} />);
            expect(screen.getByRole('switch', { name: 'telegramEnabled' })).toBeInTheDocument();
        });

        it('should disable fields when telegram is disabled', () => {
            render(<AdvancedSettings {...defaultProps} telegramEnabled={false} />);
            const botTokenInput = screen.getByLabelText('telegramBotToken');
            const chatIdInput = screen.getByLabelText('telegramChatId');
            expect(botTokenInput).toBeDisabled();
            expect(chatIdInput).toBeDisabled();
        });

        it('should enable fields when telegram is enabled', () => {
            render(<AdvancedSettings {...defaultProps} telegramEnabled={true} />);
            const botTokenInput = screen.getByLabelText('telegramBotToken');
            const chatIdInput = screen.getByLabelText('telegramChatId');
            expect(botTokenInput).not.toBeDisabled();
            expect(chatIdInput).not.toBeDisabled();
        });

        it('should call onChange when toggling telegram enabled', async () => {
            const user = userEvent.setup();
            const onChange = vi.fn();
            render(<AdvancedSettings {...defaultProps} onChange={onChange} />);

            const toggle = screen.getByRole('switch', { name: 'telegramEnabled' });
            await user.click(toggle);

            expect(onChange).toHaveBeenCalledWith('telegramEnabled', true);
        });

        it('should call onChange when typing bot token', async () => {
            const user = userEvent.setup();
            const onChange = vi.fn();
            render(<AdvancedSettings {...defaultProps} telegramEnabled={true} onChange={onChange} />);

            const botTokenInput = screen.getByLabelText('telegramBotToken');
            await user.type(botTokenInput, 'a');

            expect(onChange).toHaveBeenCalledWith('telegramBotToken', 'a');
        });

        it('should call onChange when typing chat ID', async () => {
            const user = userEvent.setup();
            const onChange = vi.fn();
            render(<AdvancedSettings {...defaultProps} telegramEnabled={true} onChange={onChange} />);

            const chatIdInput = screen.getByLabelText('telegramChatId');
            await user.type(chatIdInput, '1');

            expect(onChange).toHaveBeenCalledWith('telegramChatId', '1');
        });

        it('should show notify on success and fail toggles', () => {
            render(<AdvancedSettings {...defaultProps} telegramEnabled={true} />);
            expect(screen.getByRole('switch', { name: 'telegramDownloadEnabled' })).toBeInTheDocument();
            expect(screen.getByRole('switch', { name: 'telegramNotifyOnSuccess' })).toBeInTheDocument();
            expect(screen.getByRole('switch', { name: 'telegramNotifyOnFail' })).toBeInTheDocument();
        });

        it('should have notify toggles checked by default', () => {
            render(<AdvancedSettings {...defaultProps} telegramEnabled={true} />);
            expect(screen.getByRole('switch', { name: 'telegramDownloadEnabled' })).not.toBeChecked();
            expect(screen.getByRole('switch', { name: 'telegramNotifyOnSuccess' })).toBeChecked();
            expect(screen.getByRole('switch', { name: 'telegramNotifyOnFail' })).toBeChecked();
        });

        it('should disable telegram download toggle when telegram is disabled', () => {
            render(<AdvancedSettings {...defaultProps} telegramEnabled={false} />);
            expect(screen.getByRole('switch', { name: 'telegramDownloadEnabled' })).toBeDisabled();
        });

        it('should call onChange when toggling telegram downloads', async () => {
            const user = userEvent.setup();
            const onChange = vi.fn();
            render(<AdvancedSettings {...defaultProps} telegramEnabled={true} onChange={onChange} />);

            const toggle = screen.getByRole('switch', { name: 'telegramDownloadEnabled' });
            await user.click(toggle);

            expect(onChange).toHaveBeenCalledWith('telegramDownloadEnabled', true);
        });

        it('should render test button', () => {
            render(<AdvancedSettings {...defaultProps} telegramEnabled={true} telegramBotToken="token" telegramChatId="123" />);
            const button = screen.getByRole('button', { name: 'telegramTestButton' });
            expect(button).toBeInTheDocument();
            expect(button).not.toBeDisabled();
        });

        it('should disable test button when token or chatId is missing', () => {
            render(<AdvancedSettings {...defaultProps} telegramEnabled={true} telegramBotToken="" telegramChatId="" />);
            const button = screen.getByRole('button', { name: 'telegramTestButton' });
            expect(button).toBeDisabled();
        });

        it('should disable test button when telegram is disabled', () => {
            render(<AdvancedSettings {...defaultProps} telegramEnabled={false} telegramBotToken="token" telegramChatId="123" />);
            const button = screen.getByRole('button', { name: 'telegramTestButton' });
            expect(button).toBeDisabled();
        });

        it('should show success alert on successful test', async () => {
            const user = userEvent.setup();
            mockPost.mockResolvedValue({ data: { success: true } });
            render(<AdvancedSettings {...defaultProps} telegramEnabled={true} telegramBotToken="token" telegramChatId="123" />);

            const button = screen.getByRole('button', { name: 'telegramTestButton' });
            await user.click(button);

            await waitFor(() => {
                expect(screen.getByText('telegramTestSuccess')).toBeInTheDocument();
            });
        });

        it('should toggle the proxy and send it with the test, saved or not', async () => {
            const user = userEvent.setup();
            const onChange = vi.fn();
            mockPost.mockResolvedValue({ data: { success: true } });
            const props = { onChange, telegramEnabled: true, telegramBotToken: 'token', telegramChatId: '123' };
            const { rerender } = render(<AdvancedSettings {...props} />);

            const toggle = screen.getByRole('switch', { name: 'telegramUseProxy' });
            expect(toggle).not.toBeChecked();
            await user.click(toggle);
            expect(onChange).toHaveBeenCalledWith('telegramUseProxy', true);

            rerender(<AdvancedSettings {...props} telegramUseProxy={true} />);
            await user.click(screen.getByRole('button', { name: 'telegramTestButton' }));
            await waitFor(() => {
                expect(mockPost).toHaveBeenLastCalledWith('/settings/telegram/test', {
                    botToken: 'token',
                    chatId: '123',
                    useProxy: true,
                });
            });
        });

        it('should show error alert on failed test', async () => {
            const user = userEvent.setup();
            mockPost.mockRejectedValue({
                response: { data: { error: 'chat not found' } },
                message: 'Request failed',
            });
            render(<AdvancedSettings {...defaultProps} telegramEnabled={true} telegramBotToken="token" telegramChatId="123" />);

            const button = screen.getByRole('button', { name: 'telegramTestButton' });
            await user.click(button);

            await waitFor(() => {
                expect(screen.getByRole('alert')).toBeInTheDocument();
            });
        });
    });
});
