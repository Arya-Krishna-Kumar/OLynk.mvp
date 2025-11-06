'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  User, Building2, Database, Bot, Bell, 
  Palette, Shield, Code, CreditCard 
} from 'lucide-react';

const settingsNavigation = [
  { name: 'Profile & Account', href: '/settings/profile', icon: User },
  { name: 'Workspace Settings', href: '/settings/workspace', icon: Building2 },
  { name: 'Integrations', href: '/settings/integrations', icon: Database },
  { name: 'Background Agents', href: '/settings/agents', icon: Bot },
  { name: 'Notifications', href: '/settings/notifications', icon: Bell },
  { name: 'Appearance', href: '/settings/appearance', icon: Palette },
  { name: 'Privacy & Security', href: '/settings/privacy', icon: Shield },
  { name: 'API & Developers', href: '/settings/api', icon: Code },
  { name: 'Billing & Usage', href: '/settings/billing', icon: CreditCard },
];

export default function SettingsSidebar() {
  const pathname = usePathname();
  
  return (
    <aside className="w-64 bg-card border-r border-border p-4">
      <h2 className="text-lg font-semibold text-foreground mb-4">Settings</h2>
      <nav className="space-y-1">
        {settingsNavigation.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                flex items-center gap-3 px-3 py-2 rounded-lg
                transition-colors duration-150
                ${isActive 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-muted-foreground hover:bg-accent'
                }
              `}
            >
              <Icon size={16} />
              <span className="text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
