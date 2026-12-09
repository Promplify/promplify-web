import { LoginForm } from "@/components/auth/LoginForm";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { Logo } from "@/components/landing/Logo";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trackAuthStarted } from "@/lib/analytics";
import { buildAuthCallbackUrl, getSafeAuthRedirect } from "@/lib/authRedirect";
import { supabase } from "@/lib/supabase";
import { updateMeta } from "@/utils/meta";
import { ArrowLeft, Github, GitBranch, Layers, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

export default function Auth() {
  const [searchParams] = useSearchParams();
  const modeParam = searchParams.get("mode");
  const requestedMode = modeParam === "register" || modeParam === "signup" ? "register" : "login";
  const redirectPath = getSafeAuthRedirect(searchParams.get("next"));
  const [authMode, setAuthMode] = useState<"login" | "register">(requestedMode);
  const isRegistering = authMode === "register";

  useEffect(() => {
    updateMeta(
      "Sign In | Promplify",
      "Sign in or create an account to start managing your AI prompts with Promplify.",
      "sign in, login, register, account, AI prompt management"
    );
  }, []);

  useEffect(() => {
    setAuthMode(requestedMode);
  }, [requestedMode]);

  const handleSocialLogin = async (provider: "github" | "google") => {
    try {
      trackAuthStarted(authMode, provider);
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: buildAuthCallbackUrl(window.location.origin, redirectPath),
        },
      });

      if (error) {
        toast.error(error.message);
      }
    } catch (error) {
      console.error(`${provider} login error:`, error);
      toast.error(`An error occurred during ${provider} login`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950">
      <SEO
        canonicalPath="/auth"
        title="Sign In | Promplify"
        description="Sign in or create an account to start managing your AI prompts with Promplify."
        keywords="sign in, login, register, account, AI prompt management"
        robots="noindex, nofollow"
      />

      {/* Light navigation header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="flex items-center justify-between h-14">
            <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
              <Logo />
            </Link>
            <Link to="/" className="text-zinc-600 hover:text-zinc-950 transition-colors inline-flex items-center gap-2 text-sm font-medium">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back home</span>
              <span className="sm:hidden">Home</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 grid lg:grid-cols-[2fr_3fr]">
        {/* Left side editorial panel - hidden on mobile */}
        <aside className="hidden lg:flex flex-col justify-between bg-[#FAFAFB] border-r border-zinc-200 p-10 xl:p-14 text-zinc-950">
          <div className="space-y-8 max-w-md">
            <div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE] text-xs font-medium mb-4">
                MIT Open Source &middot; Prompt Workspace
              </span>
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 mb-3">Welcome to Promplify</h1>
              <p className="text-base text-zinc-600 leading-relaxed">Create, organize, version, and reuse AI prompts in one developer-focused workspace.</p>
            </div>

            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4 text-[#4C1D95]" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-950">One Prompt Workspace</h2>
                  <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">Keep system prompts, user prompts, tags, and variables organized.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center shrink-0">
                  <GitBranch className="w-4 h-4 text-[#4C1D95]" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-950">Version History</h2>
                  <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">Track semantic revisions and fetch pinned versions via REST API.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-[#4C1D95]" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-950">Portable &amp; Reusable</h2>
                  <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">Full JSON import and export across your prompt library anytime.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-zinc-200 max-w-md">
            <p className="text-xs font-medium text-zinc-800">Open-source prompt management maintained by GuGuData, LLC.</p>
            <p className="text-xs text-zinc-500 mt-1">Licensed under the MIT License.</p>
          </div>
        </aside>

        {/* Right side auth form */}
        <div className="flex items-center justify-center p-4 sm:p-8 bg-white">
          <div className="w-full max-w-[460px]">
            <Card className="p-6 sm:p-8 border border-zinc-200 bg-white shadow-xs rounded-xl">
              <CardHeader className="space-y-1.5 pb-6 px-0 pt-0">
                <CardTitle className="text-2xl text-center font-semibold tracking-tight text-zinc-950">
                  {isRegistering ? "Create your account" : "Welcome back"}
                </CardTitle>
                <CardDescription className="text-center text-sm text-zinc-600">
                  {isRegistering ? "Create an account to start managing prompts." : "Sign in to continue to your prompt workspace."}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 px-0">
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full h-10 text-sm border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-900"
                    onClick={() => handleSocialLogin("google")}
                  >
                    <FcGoogle className="mr-2 h-4 w-4" />
                    <span>Google</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full h-10 text-sm border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-900"
                    onClick={() => handleSocialLogin("github")}
                  >
                    <Github className="mr-2 h-4 w-4" />
                    <span>GitHub</span>
                  </Button>
                </div>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-zinc-200" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white px-3 text-zinc-500">Or continue with email</span>
                  </div>
                </div>
                <Tabs value={authMode} onValueChange={(value) => setAuthMode(value as "login" | "register")} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 h-10 mb-3 bg-[#FAFAFB] border border-zinc-200">
                    <TabsTrigger value="login" className="text-sm">
                      Login
                    </TabsTrigger>
                    <TabsTrigger value="register" className="text-sm">
                      Register
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="login">
                    <LoginForm redirectPath={redirectPath} />
                  </TabsContent>
                  <TabsContent value="register">
                    <SignUpForm redirectPath={redirectPath} />
                  </TabsContent>
                </Tabs>
              </CardContent>
              <CardFooter className="flex flex-col space-y-4 pt-4 pb-0 px-0">
                <div className="text-xs text-zinc-500 text-center leading-relaxed">
                  By continuing, you agree to our{" "}
                  <Link to="/terms/" className="underline underline-offset-4 text-zinc-700 hover:text-[#2C106A]">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link to="/privacy/" className="underline underline-offset-4 text-zinc-700 hover:text-[#2C106A]">
                    Privacy Policy
                  </Link>
                  .
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
