import {Loader} from '@/components/loader';

export default function Loading() {
  return (
    <main className="portal-page app-loading-page">
      <Loader size={56} label="Loading Krabben Books" />
    </main>
  );
}
