import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { BookOpen, Users, BarChart3, PlusCircle, Edit, Search, LogIn, LogOut } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/AuthContext";

const navigationItems = [
  {
    title: "학부모 확인서 제출",
    url: createPageUrl("ParentForm"),
    icon: Edit,
    description: "학부모용 출결 신고"
  },
  {
    title: "학생 출결 신고",
    url: createPageUrl("AttendanceForm"),
    icon: PlusCircle,
    description: "학생용 출결 신고"
  },
  {
    title: "출결 현황",
    url: createPageUrl("Dashboard"),
    icon: BarChart3,
    description: "전체 현황 보기"
  },
  {
    title: "출결 관리",
    url: createPageUrl("AttendanceList"),
    icon: Users,
    description: "기록 관리"
  },
  {
    title: "교과교사 조회",
    url: createPageUrl("SubjectTeacherView"),
    icon: Search,
    description: "시간표 기준 조회"
  }
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const { user, isAuthenticated, logout, navigateToLogin } = useAuth();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">

        <Sidebar className="border-r border-sidebar-border">
          <SidebarHeader className="px-4 pb-2 pt-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-primary">
                <BookOpen className="h-[18px] w-[18px] text-primary-foreground" />
              </div>
              <div className="leading-tight">
                <h2 className="font-heading text-[15px] font-semibold text-sidebar-foreground">출결 관리</h2>
                <p className="text-[11px] text-muted-foreground">학교 출석 관리 시스템</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="px-3 pb-4">
            <SidebarGroup>
              <SidebarGroupLabel className="px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                메뉴
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {navigationItems.map((item) => {
                    const isActive = location.pathname === item.url;

                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          asChild
                          size="lg"
                          isActive={isActive}
                          className="h-auto rounded-xl px-3 py-2.5"
                        >
                          <Link to={item.url} className="flex items-start gap-3">
                            <item.icon className={`mt-0.5 shrink-0 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                            <div className="min-w-0">
                              <div className="text-[13px] font-medium leading-tight">{item.title}</div>
                              <div className="mt-0.5 text-[11px] leading-tight text-muted-foreground">{item.description}</div>
                            </div>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border p-3">
              {isAuthenticated ? (
                <Button
                  variant="ghost"
                  onClick={() => logout()}
                  className="w-full justify-start gap-2.5 rounded-xl px-3 text-[13px] font-medium text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="h-4 w-4" />
                  로그아웃
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => navigateToLogin()}
                  className="w-full justify-start gap-2.5 rounded-xl px-3 text-[13px] font-medium text-muted-foreground hover:text-foreground"
                >
                  <LogIn className="h-4 w-4" />
                  로그인
                </Button>
              )}
            </SidebarFooter>
          </Sidebar>

        <main className="flex flex-1 flex-col bg-background">
          <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 px-4 py-3 backdrop-blur-xl md:hidden">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="h-9 w-9 rounded-full hover:bg-secondary" />
              <h1 className="font-heading text-[15px] font-semibold">출결 관리</h1>
            </div>
          </header>

          {user?.role === "demo" && (
            <p role="status" className="border-b border-border bg-secondary px-4 py-2.5 text-center text-[12px] text-secondary-foreground">
              체험 계정으로 보는 중입니다. 모두 가상 데이터이며, 실제 개인정보는 입력하지 마세요.
            </p>
          )}
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}