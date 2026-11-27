import { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'POSTR - Calendar',
  description: 'Calendar',
};

export default async function Layout() {
  return redirect('/launches');
}
