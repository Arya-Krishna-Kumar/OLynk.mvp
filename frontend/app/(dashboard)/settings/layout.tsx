// Based on Section 9.1: Settings Architecture

import SettingsSidebar from '@/components/settings/SettingsSidebar';

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-6 h-full">
      <SettingsSidebar />
      <div className="flex-1">
        {children}
      </div>
    </div>
  );
}
