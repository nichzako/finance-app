import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { BottomNav } from "@/components/layout/BottomNav";
import { MobileHeader } from "@/components/layout/MobileHeader";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex min-h-[100dvh] bg-slate-950">
      {/* Desktop Sidebar — hidden on mobile */}
      <div className="hidden md:block">
        <Sidebar userName={session.user.name} />
      </div>

      {/* Mobile layout: flex-col, fills full dynamic viewport */}
      <div className="flex flex-col flex-1 min-h-[100dvh] md:min-h-0 md:contents">
        {/* Mobile Top Header — hidden on desktop */}
        <MobileHeader userName={session.user.name} />

        {/* Main content — scrollable area between header and bottom nav */}
        <main className="flex-1 overflow-y-auto overscroll-y-none p-4 md:p-8 pb-6 md:pb-8">
          {children}
        </main>

        {/* Mobile Bottom Navigation — hidden on desktop */}
        <BottomNav />
      </div>
    </div>
  );
}
