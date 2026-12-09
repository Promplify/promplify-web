import { Logo } from "@/components/landing/Logo";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/errors";
import { supabase } from "@/lib/supabase";
import { updateMeta } from "@/utils/meta";
import { ArrowLeft, GitBranch, Layers, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Check if there's a reset token
  const hasResetToken = searchParams.has("token");

  useEffect(() => {
    updateMeta("Reset Password | Promplify", "Reset your password to secure your Promplify account.", "password reset, account security, Promplify");
  }, []);

  const handleSendResetLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      toast.success("Password reset link has been sent to your email");
      setEmail("");
    } catch (error: unknown) {
      console.error("Error sending reset link:", error);
      toast.error(getErrorMessage(error, "Failed to send reset link"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) throw error;

      toast.success("Password has been reset successfully");
      navigate("/auth");
    } catch (error: unknown) {
      console.error("Error resetting password:", error);
      toast.error(getErrorMessage(error, "Failed to reset password"));
    } finally {
      setIsLoading(false);
    }
  };

  const renderForm = () => {
    if (!hasResetToken) {
      return (
        <Card className="p-6 sm:p-8 border border-zinc-200 bg-white shadow-xs rounded-xl">
          <CardHeader className="space-y-1.5 pb-6 px-0 pt-0">
            <CardTitle className="text-2xl text-center font-semibold tracking-tight text-zinc-950">Reset Password</CardTitle>
            <CardDescription className="text-center text-sm text-zinc-600">Enter your email and we&apos;ll send you a password reset link.</CardDescription>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <form onSubmit={handleSendResetLink} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm text-zinc-800">
                  Email address
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="h-10 border-zinc-200"
                />
              </div>

              <Button type="submit" disabled={isLoading} className="w-full bg-[#2C106A] hover:bg-[#1E0B4B] text-white h-10">
                {isLoading ? "Sending..." : "Send Reset Link"}
              </Button>
            </form>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card className="p-6 sm:p-8 border border-zinc-200 bg-white shadow-xs rounded-xl">
        <CardHeader className="space-y-1.5 pb-6 px-0 pt-0">
          <CardTitle className="text-2xl text-center font-semibold tracking-tight text-zinc-950">Set New Password</CardTitle>
          <CardDescription className="text-center text-sm text-zinc-600">Enter a new password for your account.</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm text-zinc-800">
                New Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your new password"
                className="h-10 border-zinc-200"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-sm text-zinc-800">
                Confirm New Password
              </Label>
              <Input
                id="confirm-password"
                name="confirm-password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your new password"
                className="h-10 border-zinc-200"
              />
            </div>

            <Button type="submit" disabled={isLoading} className="w-full bg-[#2C106A] hover:bg-[#1E0B4B] text-white h-10">
              {isLoading ? "Resetting..." : "Reset Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950">
      <SEO
        canonicalPath="/reset-password"
        title="Reset Password | Promplify"
        description="Reset your Promplify account password securely."
        keywords="reset password, forgot password, account recovery"
        robots="noindex, nofollow"
      />

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-7">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
              <Logo />
            </Link>
            <Link to="/auth" className="text-zinc-600 hover:text-zinc-950 transition-colors inline-flex items-center gap-2 text-sm font-medium">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to sign in</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 grid lg:grid-cols-[2fr_3fr]">
        <aside className="hidden lg:flex flex-col justify-between bg-[#FAFAFB] border-r border-zinc-200 p-10 xl:p-14 text-zinc-950">
          <div className="space-y-8 max-w-md">
            <div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE] text-xs font-medium mb-4">
                Account Recovery
              </span>
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 mb-3">Promplify</h1>
              <p className="text-base text-zinc-600 leading-relaxed">Create, organize, version, and reuse AI prompts in one workspace.</p>
            </div>

            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4 text-[#4C1D95]" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-950">One Prompt Workspace</h2>
                  <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">Keep prompts, versions, and tags organized.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center shrink-0">
                  <GitBranch className="w-4 h-4 text-[#4C1D95]" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-950">Version Control</h2>
                  <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">Track and improve your prompts over time.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-[#4C1D95]" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-950">Reusable Prompts</h2>
                  <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">Save useful prompts and adapt them for future tasks.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-zinc-200 max-w-md">
            <p className="text-xs font-medium text-zinc-800">Open-source prompt management maintained by GuGuData, LLC.</p>
            <p className="text-xs text-zinc-500 mt-1">Licensed under the MIT License.</p>
          </div>
        </aside>

        <div className="flex items-center justify-center p-4 sm:p-8 bg-white">
          <div className="w-full max-w-[460px]">{renderForm()}</div>
        </div>
      </div>
    </div>
  );
}
