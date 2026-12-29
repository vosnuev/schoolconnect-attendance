import { useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { BookOpen } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/AuthContext";

// 외부 주소로 이동시키는 링크를 막기 위해 앱 안의 경로만 허용한다.
const DEMO = { email: "demo@example.com", password: "demo1234" };
const safePath = (value) => (value && /^\/[a-z]*$/i.test(value) ? value : "/dashboard");

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={safePath(params.get("next"))} replace />;

  const signIn = async (account) => {
    setIsSubmitting(true);
    setError("");
    try {
      await login(account.email, account.password);
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    signIn({ email, password });
  };

  return (
    <AuthLayout icon={BookOpen} title="로그인" subtitle="출결 기록은 로그인한 뒤 볼 수 있습니다">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">이메일</Label>
          <Input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">비밀번호</Label>
          <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p role="alert" className="text-[13px] text-destructive">{error}</p>}
        <Button type="submit" disabled={isSubmitting} className="w-full">{isSubmitting ? "로그인 중..." : "로그인"}</Button>
      </form>
      <div className="mt-6 space-y-3 border-t border-border pt-6">
        <h2 className="text-[13px] font-semibold">둘러보러 오셨나요?</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]">
          <dt className="text-muted-foreground">체험 ID</dt><dd className="select-all">{DEMO.email}</dd>
          <dt className="text-muted-foreground">비밀번호</dt><dd className="select-all">{DEMO.password}</dd>
        </dl>
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => signIn(DEMO)} className="w-full">체험 계정으로 시작</Button>
        <p className="text-[12px] leading-relaxed text-muted-foreground">가상 데이터만 보입니다. 입력한 내용은 다른 체험자에게도 보이니 실제 개인정보는 넣지 마세요.</p>
      </div>
    </AuthLayout>
  );
}
