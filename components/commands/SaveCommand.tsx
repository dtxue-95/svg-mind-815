import React from 'react';
import { FiSave } from 'react-icons/fi';
import { ToolButton } from '../ToolButton';

interface SaveCommandProps {
    onSave: () => void;
    isReadOnly: boolean;
}

export const SaveCommand: React.FC<SaveCommandProps> = ({ onSave, isReadOnly }) => {
    return (
        <ToolButton onClick={onSave} disabled={isReadOnly} title="保存" label="保存">
            <FiSave />
        </ToolButton>
    );
};
