import type { Metadata } from 'next';
import AiThemePreviewClient from './AiThemePreviewClient';

export const metadata: Metadata = {
  title: 'AI Brand Theme — Dashboard Preview | GrowthMark',
};

export default function AiThemePreviewPage() {
  return <AiThemePreviewClient />;
}
