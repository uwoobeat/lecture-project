import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AuthShell } from "@/components/auth-shell";

export default function Page() {
  return (
    <AuthShell>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">이메일을 확인해 주세요</CardTitle>
          <CardDescription>계정 인증 링크를 보내드렸어요.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            가입한 이메일의 인증 링크를 누르면 내 할 일 보드에 로그인할 수
            있어요.
          </p>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
