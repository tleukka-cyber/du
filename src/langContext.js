import { createContext } from 'react';

// Keep the context identity stable when the translation/provider module is hot-reloaded.
export const LangContext = createContext(null);
