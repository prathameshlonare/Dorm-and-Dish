import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

// Ha custom hook aplyala sopepane AuthContext return karel
export const useAuth = () => {
    return useContext(AuthContext);
};