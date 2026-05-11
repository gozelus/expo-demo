import * as Contacts from 'expo-contacts';
import { useEffect, useState } from 'react';

import { requestContactsPermission } from '@/lib/permissions';

export type ContactItem = {
  id: string;
  name: string;
  initial: string;
  phone?: string;
  email?: string;
  avatar?: string;
};

const firstLetter = (name: string): string => {
  const ch = name?.trim()?.[0]?.toUpperCase();
  if (!ch) return '#';
  return /^[A-Z]$/.test(ch) ? ch : '#';
};

export function useContacts() {
  const [contacts, setContacts] = useState<ContactItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [permitted, setPermitted] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { granted } = await requestContactsPermission();
      if (cancelled) return;
      setPermitted(granted);
      if (!granted) return;
      try {
        const { data } = await Contacts.getContactsAsync({
          fields: [
            Contacts.Fields.Name,
            Contacts.Fields.PhoneNumbers,
            Contacts.Fields.Emails,
            Contacts.Fields.Image,
          ],
        });
        const mapped: ContactItem[] = data
          .filter((c) => !!c.name)
          .map((c) => ({
            id: c.id ?? `${c.name}-${Math.random()}`,
            name: c.name!,
            initial: firstLetter(c.name!),
            phone: c.phoneNumbers?.[0]?.number,
            email: c.emails?.[0]?.email,
            avatar: c.image?.uri,
          }))
          .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
        if (!cancelled) setContacts(mapped);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { contacts, error, permitted };
}
