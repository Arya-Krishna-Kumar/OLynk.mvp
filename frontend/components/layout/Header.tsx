'use client';

import { Bell, Search, Command, HelpCircle, Activity, Zap, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import GlobalSearchModal from '@/components/search/GlobalSearchModal';
import { useGlobalSearch } from '@/lib/hooks/useGlobalSearch';
import { useAuthStore } from '@/lib/store/authStore';
import { useRouter } from 'next/navigation';

export default function Header() {
  const { isOpen, open, close } = useGlobalSearch();
  const { logout, user } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };
  
  return (
    <>
      <header className="h-14 border-b border-border bg-card flex items-center justify-between px-6">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
            <Input 
              placeholder="Search conversations, integrations, settings..."
              className="pl-10 bg-background border-border cursor-pointer"
              onClick={open}
              readOnly
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1 text-xs text-muted-foreground">
              <Command className="w-3 h-3" />
              <span>K</span>
            </div>
          </div>
        </div>
        
        {/* Center - Status indicators */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-muted-foreground">System Online</span>
          </div>
          <Badge variant="secondary" className="text-xs">
            <Activity size={12} className="mr-1" />
            4 Agents Active
          </Badge>
        </div>
        
        {/* Right side */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" title="Help & Support">
            <HelpCircle size={20} />
          </Button>
          <Button variant="ghost" size="icon" title="Notifications">
            <Bell size={20} />
          </Button>
          <Button variant="ghost" size="icon" title="AI Status">
            <Zap size={20} />
          </Button>
          <div className="w-px h-6 bg-border mx-2"></div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleLogout}
            title={`Logout (${user?.email || 'user'})`}
            className="flex items-center gap-2"
          >
            <LogOut size={16} />
            <span className="text-xs hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      {/* Global Search Modal */}
      <GlobalSearchModal isOpen={isOpen} onClose={close} />
    </>
  );
}
