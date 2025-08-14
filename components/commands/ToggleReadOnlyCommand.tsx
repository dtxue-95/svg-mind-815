
import React, { useCallback } from 'react';
import { FiLock, FiUnlock } from 'react-icons/fi';
import type { CanvasAction } from '../../state/canvasReducer';

interface ToggleReadOnlyCommandProps {
    dispatch: React.Dispatch<CanvasAction>;
    isReadOnly: boolean;
}

export const ToggleReadOnlyCommand: React.FC<ToggleReadOnlyCommandProps> = ({ dispatch, isReadOnly }) => {
    const handleToggle = useCallback(() => {
        dispatch({ type: 'TOGGLE_READ_ONLY' });
    }, [dispatch]);

    return (
        <button onClick={handleToggle} className="bottom-toolbar__button" title={isReadOnly ? 'Enable Editing' : 'Read-Only Mode'}>
            {isReadOnly ? <FiLock /> : <FiUnlock />}
        </button>
    );
};
