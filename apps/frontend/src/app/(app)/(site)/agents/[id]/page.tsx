import { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'POSTR - Calendar',
  description: '',
};

export default async function Page() {
  return redirect('/launches');
}
