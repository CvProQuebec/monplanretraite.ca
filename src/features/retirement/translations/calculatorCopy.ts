import { createContext, useContext } from 'react';
import english from './calculator.en.json';

// Standalone modules and the French routes keep their original labels.
export const CalculatorLanguage = createContext<'fr' | 'en'>('fr');
const labels: Readonly<Record<string, string>> = english;

export function useCalculatorCopy() {
  const en = useContext(CalculatorLanguage) === 'en';
  function copy(value: string): string;
  function copy<T>(value: T): T;
  function copy(value: unknown) {
    if (typeof value !== 'string') return value;
    const text = en && Object.prototype.hasOwnProperty.call(labels, value) ? labels[value] : value;
    return text.replace(/&gt;/g, '>');
  }
  return copy;
}
