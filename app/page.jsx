import Dashboard from '@/components/Dashboard';
import Masuk from '@/components/Masuk';
import { sudahMasuk } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function Halaman() {
  return (await sudahMasuk()) ? <Dashboard /> : <Masuk />;
}
