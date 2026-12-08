import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SponsorBlockSettings from '../SponsorBlockSettings';

vi.mock('../../../contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (key: string) => key }),
}));

describe('SponsorBlockSettings', () => {
    const onChange = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('is off by default and hides the categories', () => {
        render(<SponsorBlockSettings settings={{} as never} onChange={onChange} />);
        expect(screen.getByRole('switch', { name: 'sponsorBlockEnable' })).not.toBeChecked();
        expect(screen.getByRole('switch', { name: 'sponsorBlockBilibiliEnable' })).not.toBeChecked();
        expect(screen.queryByText('sponsorBlockCategorySponsor')).toBeNull();
    });

    it('turns the feature on', async () => {
        render(<SponsorBlockSettings settings={{} as never} onChange={onChange} />);
        await userEvent.setup().click(screen.getByRole('switch', { name: 'sponsorBlockEnable' }));
        expect(onChange).toHaveBeenCalledWith('sponsorBlockEnabled', true);
    });

    it('turns Bilibili on with its own switch', async () => {
        render(<SponsorBlockSettings settings={{ sponsorBlockEnabled: true } as never} onChange={onChange} />);
        expect(screen.getByRole('switch', { name: 'sponsorBlockBilibiliEnable' })).not.toBeChecked();
        await userEvent.setup().click(screen.getByRole('switch', { name: 'sponsorBlockBilibiliEnable' }));
        expect(onChange).toHaveBeenCalledWith('bilibiliSponsorBlockEnabled', true);
    });

    it('asks for a Bilibili server only while Bilibili is on', async () => {
        const { rerender } = render(<SponsorBlockSettings settings={{} as never} onChange={onChange} />);
        expect(screen.queryByRole('textbox', { name: 'sponsorBlockBilibiliServerUrl' })).toBeNull();

        rerender(<SponsorBlockSettings settings={{ bilibiliSponsorBlockEnabled: true } as never} onChange={onChange} />);
        const field = screen.getByRole('textbox', { name: 'sponsorBlockBilibiliServerUrl' });
        expect(field).toHaveValue('');
        expect(screen.getByText('sponsorBlockBilibiliServerUrlHelper')).toBeInTheDocument();
        await userEvent.setup().type(field, 'h');
        expect(onChange).toHaveBeenCalledWith('bilibiliSponsorBlockServerUrl', 'h');
    });

    it('flags a server address the server would refuse', () => {
        render(
            <SponsorBlockSettings
                settings={{ bilibiliSponsorBlockEnabled: true, bilibiliSponsorBlockServerUrl: 'bsb.example.org' } as never}
                onChange={onChange}
            />
        );
        expect(screen.getByRole('textbox', { name: 'sponsorBlockBilibiliServerUrl' })).toHaveAttribute('aria-invalid', 'true');
        expect(screen.getByText('sponsorBlockBilibiliServerUrlInvalid')).toBeInTheDocument();
    });

    it('keeps an invalid server address in view after Bilibili is turned off', () => {
        render(
            <SponsorBlockSettings
                settings={{ bilibiliSponsorBlockEnabled: false, bilibiliSponsorBlockServerUrl: 'bsb.example.org' } as never}
                onChange={onChange}
            />
        );
        // It still blocks Save, so it must stay where it can be fixed or cleared.
        expect(screen.getByRole('textbox', { name: 'sponsorBlockBilibiliServerUrl' })).toHaveAttribute('aria-invalid', 'true');
    });

    it('stores the address as the server will on leaving the field', async () => {
        const user = userEvent.setup();
        render(
            <SponsorBlockSettings
                settings={{ bilibiliSponsorBlockEnabled: true, bilibiliSponsorBlockServerUrl: ' https://bsb.example.org/ ' } as never}
                onChange={onChange}
            />
        );
        await user.click(screen.getByRole('textbox', { name: 'sponsorBlockBilibiliServerUrl' }));
        await user.tab();
        expect(onChange).toHaveBeenCalledWith('bilibiliSponsorBlockServerUrl', 'https://bsb.example.org');
    });

    it('shows the categories for Bilibili alone, without the YouTube-only hook', () => {
        render(<SponsorBlockSettings settings={{ bilibiliSponsorBlockEnabled: true } as never} onChange={onChange} />);
        expect(screen.getByRole('combobox', { name: /sponsorBlockCategorySponsor/ })).toHaveTextContent('sponsorBlockModeAuto');
        expect(screen.queryByText('sponsorBlockCategoryHook')).toBeNull();
    });

    it('shows the default modes: sponsor skipped automatically, the rest off', () => {
        render(<SponsorBlockSettings settings={{ sponsorBlockEnabled: true } as never} onChange={onChange} />);
        expect(screen.getByRole('combobox', { name: /sponsorBlockCategorySponsor/ })).toHaveTextContent('sponsorBlockModeAuto');
        expect(screen.getByRole('combobox', { name: /sponsorBlockCategoryFiller\b/ })).toHaveTextContent('sponsorBlockModeOff');
    });

    it('changes one category and keeps the others', async () => {
        const user = userEvent.setup();
        render(
            <SponsorBlockSettings
                settings={{ sponsorBlockEnabled: true, sponsorBlockCategories: { sponsor: 'auto' } } as never}
                onChange={onChange}
            />
        );
        await user.click(screen.getByRole('combobox', { name: /sponsorBlockCategoryIntro\b/ }));
        await user.click(within(screen.getByRole('listbox')).getByText('sponsorBlockModeManual'));
        expect(onChange).toHaveBeenCalledWith('sponsorBlockCategories', { sponsor: 'auto', intro: 'manual' });
    });
});
