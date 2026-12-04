import type {Metadata} from 'next';
import {NotFoundPage} from '@/components/not-found-page';

export const metadata: Metadata = {
  title: {absolute: '404 | Krabben Books'},
  robots: {index: false, follow: true}
};

export default NotFoundPage;
