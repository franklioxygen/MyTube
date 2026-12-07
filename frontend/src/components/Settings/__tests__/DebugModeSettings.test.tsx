import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ConsoleManager from '../../../utils/consoleManager';
import DebugModeSettings from '../DebugModeSettings';

vi.mock('../../../contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (key: string) => key }),
}));

vi.mock('../../../utils/consoleManager', () => ({
    default: {
        setDebugMode: vi.fn(),
    },
}));

describe('DebugModeSettings', () => {
    it('renders the switch with its heading and description', () => {
        render(<DebugModeSettings debugMode={false} onDebugModeChange={vi.fn()} />);
        expect(screen.getByText('debugMode')).toBeInTheDocument();
        expect(screen.getByText('debugModeDescription')).toBeInTheDocument();
        expect(screen.getByRole('switch', { name: 'debugModeToggle' })).not.toBeChecked();
    });

    it('reflects the checked state', () => {
        render(<DebugModeSettings debugMode={true} onDebugModeChange={vi.fn()} />);
        expect(screen.getByRole('switch', { name: 'debugModeToggle' })).toBeChecked();
    });

    it('stores the choice in this browser when switched', async () => {
        const user = userEvent.setup();
        const onDebugModeChange = vi.fn();
        render(<DebugModeSettings debugMode={false} onDebugModeChange={onDebugModeChange} />);

        await user.click(screen.getByRole('switch', { name: 'debugModeToggle' }));

        expect(onDebugModeChange).toHaveBeenCalledWith(true);
        expect(ConsoleManager.setDebugMode).toHaveBeenCalledWith(true);
    });
});
