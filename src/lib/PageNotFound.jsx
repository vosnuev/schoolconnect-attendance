import React from "react";
import { Link } from "react-router-dom";

export default function PageNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      <h1 className="font-heading text-[34px] font-semibold">페이지를 찾을 수 없습니다</h1>
      <Link to="/" className="text-primary hover:underline">출결 신고로 이동</Link>
    </div>
  );
}
