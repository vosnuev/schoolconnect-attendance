import { useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { BookOpen } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/AuthContext";

// 외부 주소로 이동시키는 링크를 막기 위해 앱 안의 경로만 허용한다.
const safePath = (value) => (value && /^\/[a-z]*$/i.test(value) ? value : "/dashboard");

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={safePath(params.get("next"))} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout icon={BookOpen} title="관리자 로그인" subtitle="출결 기록은 관리자만 볼 수 있습니다">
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
    </AuthLayout>
  );
}
