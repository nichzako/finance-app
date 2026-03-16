"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Wallet } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await loginAction(formData);
      // ถ้า login สำเร็จ → Server Action จะ redirect ไป /dashboard โดยอัตโนมัติ
      // ถ้ามาถึงบรรทัดนี้ แปลว่ามี error
      if (!result.success) {
        setError(result.error ?? "เกิดข้อผิดพลาด");
      }
    });
  }

  return (
    <Card className="w-full max-w-md bg-slate-800/50 border-slate-700 text-white backdrop-blur-sm">
      <CardHeader className="space-y-2 text-center">
        <div className="flex justify-center mb-2">
          <div className="p-3 bg-emerald-500/20 rounded-full">
            <Wallet className="w-8 h-8 text-emerald-400" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold text-white">ยินดีต้อนรับกลับ</CardTitle>
        <CardDescription className="text-slate-400">
          เข้าสู่ระบบเพื่อจัดการการเงินของคุณ
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 rounded-md bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-300">อีเมล</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-slate-300">รหัสผ่าน</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              required
              className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-emerald-500"
            />
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Button
            type="submit"
            disabled={isPending}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                กำลังเข้าสู่ระบบ...
              </>
            ) : (
              "เข้าสู่ระบบ"
            )}
          </Button>
          <p className="text-sm text-slate-400">
            ยังไม่มีบัญชี?{" "}
            <Link href="/register" className="text-emerald-400 hover:text-emerald-300 font-medium">
              สมัครสมาชิก
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
