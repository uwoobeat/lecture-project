import type { ReactNode } from "react";
import { Check } from "lucide-react";
import Link from "next/link";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="auth-page">
      <Link className="auth-brand" href="/auth/login" aria-label="할 일 보드 로그인">
        <span className="task-brand-mark" aria-hidden="true">
          <Check size={17} strokeWidth={2.5} />
        </span>
        <span>할 일 보드</span>
      </Link>
      <div className="auth-content">
        <div className="auth-message">
          <p className="task-eyebrow">PERSONAL TASK BOARD</p>
          <h1>할 일을 가볍게 정리하고, 중요한 일에 집중해요.</h1>
          <p>로그인하면 어디서든 나만의 보드를 이어서 사용할 수 있어요.</p>
        </div>
        <div className="auth-form-shell">{children}</div>
      </div>
      <p className="auth-footer">간단하고 차분한 나만의 작업 공간</p>
    </main>
  );
}
