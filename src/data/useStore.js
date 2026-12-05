import { useEffect, useRef, useState } from 'react';
import { subscribe } from './storage.js';

/**
 * Хук: повертає getter() і перечитує його при будь-якій зміні сховища
 * (у цій вкладці або в іншій). deps — значення, від яких залежить getter.
 */
export function useStore(getter, deps = []) {
  const getterRef = useRef(getter);
  getterRef.current = getter;
  const [value, setValue] = useState(getter);
  useEffect(() => setValue(getterRef.current()), deps); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => subscribe(() => setValue(getterRef.current())), []);
  return value;
}
