import { useCallback, useState } from 'react';
import {
    readQualityPreference,
    writeQualityPreference,
    type QualityPreference,
} from '../utils/videoQuality';

/**
 * The quality this device opens videos in, kept per device like volume and
 * the danmaku switch: 480P on a phone should not follow a viewer to the TV.
 */
export function usePreferredQuality() {
    const [preference, setPreferenceState] = useState<QualityPreference>(readQualityPreference);
    const setPreference = useCallback((next: QualityPreference) => {
        writeQualityPreference(next);
        setPreferenceState(next);
    }, []);
    return [preference, setPreference] as const;
}
