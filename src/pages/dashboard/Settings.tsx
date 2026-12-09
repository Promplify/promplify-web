import { ApiTokenManager } from "@/components/ApiTokenManager";
import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getErrorMessage } from "@/lib/errors";
import { supabase } from "@/lib/supabase";
import { deleteOwnAccount, exportUserData, importUserData } from "@/services/promptService";
import { AlertTriangle, Download, KeyRound, Trash2, Upload, User } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

type SettingsTab = "profile" | "tokens" | "import-export" | "danger";

interface ProfileState {
  full_name: string;
  username: string;
  website: string;
  avatar_url: string;
  bio: string;
  company: string;
  location: string;
}

const EMPTY_PROFILE: ProfileState = {
  full_name: "",
  username: "",
  website: "",
  avatar_url: "",
  bio: "",
  company: "",
  location: "",
};

const normalizeTabParam = (rawTab: string | null): SettingsTab => {
  if (rawTab === "tokens") return "tokens";
  if (rawTab === "import-export" || rawTab === "data") return "import-export";
  if (rawTab === "danger") return "danger";
  return "profile";
};

export default function Settings() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = normalizeTabParam(searchParams.get("tab"));

  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");

  // Profile state
  const [profile, setProfile] = useState<ProfileState>(EMPTY_PROFILE);
  const [initialProfile, setInitialProfile] = useState<ProfileState>(EMPTY_PROFILE);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Import/Export state
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Delete account state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session) {
          navigate("/auth");
          return;
        }

        if (!active) return;
        setUserId(session.user.id);
        setUserEmail(session.user.email || "");

        const [userResponse, profileResponse] = await Promise.all([
          supabase.auth.getUser(),
          supabase.from("profiles").select("*").eq("id", session.user.id).single(),
        ]);

        if (userResponse.error) throw userResponse.error;
        const { user } = userResponse.data;

        const profileData =
          profileResponse.error && profileResponse.error.code === "PGRST116"
            ? {}
            : profileResponse.error
              ? (() => {
                  throw profileResponse.error;
                })()
              : profileResponse.data;

        const loadedProfile: ProfileState = {
          full_name: profileData?.full_name || user?.user_metadata?.full_name || "",
          username: profileData?.username || user?.user_metadata?.username || "",
          website: profileData?.website || "",
          avatar_url: profileData?.avatar_url || user?.user_metadata?.avatar_url || "",
          bio: profileData?.bio || "",
          company: profileData?.company || "",
          location: profileData?.location || "",
        };

        if (active) {
          setProfile(loadedProfile);
          setInitialProfile(loadedProfile);
        }
      } catch (error) {
        console.error("Error loading settings:", error);
        toast.error("Failed to load account settings");
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadSettings();

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleTabChange = (value: string) => {
    const nextTab = normalizeTabParam(value);
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }

      const updates = (Object.keys(profile) as Array<keyof ProfileState>).reduce<Partial<ProfileState>>((acc, key) => {
        if (profile[key] !== initialProfile[key]) {
          acc[key] = profile[key];
        }
        return acc;
      }, {});

      if (Object.keys(updates).length === 0) {
        toast.success("No changes to save");
        return;
      }

      if (updates.full_name !== undefined || updates.username !== undefined || updates.avatar_url !== undefined) {
        const { error: authError } = await supabase.auth.updateUser({
          data: {
            full_name: profile.full_name,
            username: profile.username,
            avatar_url: profile.avatar_url,
          },
        });
        if (authError) throw authError;
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", session.user.id);

      if (profileError) {
        if (profileError.code === "23505") {
          toast.error("Username is already taken. Please choose another one.");
          return;
        }
        throw profileError;
      }

      setInitialProfile(profile);
      toast.success("Profile updated successfully");
    } catch (error: unknown) {
      console.error("Error updating profile:", error);
      toast.error(getErrorMessage(error, "Failed to update profile"));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleExport = async () => {
    if (!userId) return;
    setIsExporting(true);
    try {
      const data = await exportUserData(userId);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `promplify-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Workspace data exported successfully");
    } catch (error) {
      console.error("Error exporting data:", error);
      toast.error(getErrorMessage(error, "Failed to export data"));
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!userId) return;
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const loadingId = toast.loading("Importing workspace data...");
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      const result = await importUserData(userId, payload);
      toast.success(`Imported ${result.prompts_created} prompts, ${result.categories_created} categories, ${result.tags_created} tags`, {
        id: loadingId,
      });
    } catch (error: unknown) {
      console.error("Error importing data:", error);
      toast.error(`Failed to import data: ${getErrorMessage(error, "Invalid JSON file")}`, { id: loadingId });
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation.trim() !== "DELETE") {
      toast.error('Please type "DELETE" to confirm account deletion');
      return;
    }

    setIsDeletingAccount(true);
    try {
      await deleteOwnAccount();
      await supabase.auth.signOut().catch(() => undefined);
      window.localStorage.removeItem("initialProfile");
      toast.success("Your account and workspace data have been permanently deleted.");
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Error deleting account:", error);
      toast.error(getErrorMessage(error, "Failed to delete account"));
    } finally {
      setIsDeletingAccount(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAFAFB]">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2C106A] mx-auto mb-3"></div>
            <p className="text-sm text-zinc-600">Loading settings...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFB] text-zinc-950">
      <SEO
        canonicalPath="/settings"
        title="Settings | Promplify"
        description="Manage your profile, API tokens, JSON data export/import, and account settings in Promplify."
        keywords="Promplify settings, profile settings, API token management, prompt export"
        robots="noindex, nofollow"
      />
      <Navigation />

      <main className="flex-1 w-full">
        <div className="border-b border-zinc-200 bg-[#FAFAFB] py-8 sm:py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-7">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">Account Settings</h1>
            <p className="text-sm text-zinc-600 mt-1">Manage your public profile, API tokens, JSON backups, and account lifecycle.</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-7 py-8 sm:py-10">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="grid grid-cols-1 lg:grid-cols-[224px_1fr] gap-6 lg:gap-10 items-start">
            <TabsList className="w-full lg:w-auto h-auto p-1 lg:p-0 bg-zinc-100 lg:bg-transparent border border-zinc-200 lg:border-0 rounded-lg flex lg:flex-col justify-start items-stretch overflow-x-auto gap-1">
              <TabsTrigger
                value="profile"
                className="justify-start gap-2 px-3 py-2 text-xs sm:text-sm rounded-md text-zinc-600 hover:text-zinc-950 data-[state=active]:bg-white lg:data-[state=active]:bg-[#F5F3FF] data-[state=active]:text-zinc-950 lg:data-[state=active]:text-[#4C1D95] data-[state=active]:shadow-xs lg:data-[state=active]:shadow-none lg:data-[state=active]:border lg:data-[state=active]:border-[#DDD6FE]"
              >
                <User className="h-4 w-4 shrink-0" />
                Profile
              </TabsTrigger>
              <TabsTrigger
                value="tokens"
                className="justify-start gap-2 px-3 py-2 text-xs sm:text-sm rounded-md text-zinc-600 hover:text-zinc-950 data-[state=active]:bg-white lg:data-[state=active]:bg-[#F5F3FF] data-[state=active]:text-zinc-950 lg:data-[state=active]:text-[#4C1D95] data-[state=active]:shadow-xs lg:data-[state=active]:shadow-none lg:data-[state=active]:border lg:data-[state=active]:border-[#DDD6FE]"
              >
                <KeyRound className="h-4 w-4 shrink-0" />
                API Tokens
              </TabsTrigger>
              <TabsTrigger
                value="import-export"
                className="justify-start gap-2 px-3 py-2 text-xs sm:text-sm rounded-md text-zinc-600 hover:text-zinc-950 data-[state=active]:bg-white lg:data-[state=active]:bg-[#F5F3FF] data-[state=active]:text-zinc-950 lg:data-[state=active]:text-[#4C1D95] data-[state=active]:shadow-xs lg:data-[state=active]:shadow-none lg:data-[state=active]:border lg:data-[state=active]:border-[#DDD6FE]"
              >
                <Download className="h-4 w-4 shrink-0" />
                Import &amp; Export
              </TabsTrigger>
              <TabsTrigger
                value="danger"
                className="justify-start gap-2 px-3 py-2 text-xs sm:text-sm rounded-md text-zinc-600 hover:text-red-700 data-[state=active]:bg-white lg:data-[state=active]:bg-red-50 data-[state=active]:text-red-700 data-[state=active]:shadow-xs lg:data-[state=active]:shadow-none lg:data-[state=active]:border lg:data-[state=active]:border-red-200"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Danger Zone
              </TabsTrigger>
            </TabsList>

            <div className="min-w-0">
              {/* Profile Tab */}
              <TabsContent value="profile" className="mt-0">
                <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8">
                  <div className="mb-6 pb-5 border-b border-zinc-100">
                    <h2 className="text-lg font-semibold text-zinc-950">Profile Information</h2>
                    <p className="text-sm text-zinc-600 mt-1">
                      Your name, username, and avatar are public while you have a prompt published on Discover. Your website, bio, company, and location are
                      private.
                    </p>
                  </div>

                  <form onSubmit={handleProfileSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="account-email" className="text-sm font-medium text-zinc-800">
                          Email
                        </Label>
                        <Input id="account-email" value={userEmail} disabled className="bg-[#FAFAFB] border-zinc-200 text-zinc-600" />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="website" className="text-sm font-medium text-zinc-800">
                          Website
                        </Label>
                        <Input
                          id="website"
                          type="url"
                          value={profile.website}
                          onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                          placeholder="https://your-website.com"
                          className="border-zinc-200 bg-white focus:border-zinc-400"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="full_name" className="text-sm font-medium text-zinc-800">
                          Full Name
                        </Label>
                        <Input
                          id="full_name"
                          value={profile.full_name}
                          onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                          placeholder="Your full name"
                          className="border-zinc-200 bg-white focus:border-zinc-400"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="username" className="text-sm font-medium text-zinc-800">
                          Username
                        </Label>
                        <Input
                          id="username"
                          value={profile.username}
                          onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                          placeholder="Your username"
                          className="border-zinc-200 bg-white focus:border-zinc-400"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="bio" className="text-sm font-medium text-zinc-800">
                        Bio
                      </Label>
                      <Input
                        id="bio"
                        value={profile.bio}
                        onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                        placeholder="A short bio about yourself"
                        className="border-zinc-200 bg-white focus:border-zinc-400"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="company" className="text-sm font-medium text-zinc-800">
                          Company
                        </Label>
                        <Input
                          id="company"
                          value={profile.company}
                          onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                          placeholder="Your company name"
                          className="border-zinc-200 bg-white focus:border-zinc-400"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="location" className="text-sm font-medium text-zinc-800">
                          Location
                        </Label>
                        <Input
                          id="location"
                          value={profile.location}
                          onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                          placeholder="Your location"
                          className="border-zinc-200 bg-white focus:border-zinc-400"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end border-t border-zinc-100">
                      <Button type="submit" disabled={isSavingProfile} className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white shadow-none">
                        {isSavingProfile ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </form>
                </div>
              </TabsContent>

              {/* API Tokens Tab */}
              <TabsContent value="tokens" className="mt-0">
                <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8">
                  <ApiTokenManager />
                </div>
              </TabsContent>

              {/* Import & Export Tab */}
              <TabsContent value="import-export" className="mt-0">
                <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold text-zinc-950">Import &amp; Export</h2>
                    <p className="text-sm text-zinc-600 mt-1">
                      Download a portable JSON backup of your prompts, categories, and tags, or restore from an earlier Promplify export.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-zinc-200 bg-[#FAFAFB] p-5 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-950">Export Workspace JSON</h3>
                        <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                          Generates a JSON archive containing all your prompts, categories, and tag associations.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleExport}
                        disabled={isExporting}
                        className="w-fit border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50 shadow-none"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        {isExporting ? "Exporting..." : "Download JSON Export"}
                      </Button>
                    </div>

                    <div className="rounded-xl border border-zinc-200 bg-[#FAFAFB] p-5 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-950">Import Workspace JSON</h3>
                        <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                          Imports categories, tags, and prompts from a previously exported Promplify JSON file without overwriting existing prompts.
                        </p>
                      </div>
                      <div>
                        <input ref={fileInputRef} onChange={handleImportChange} type="file" accept="application/json,.json" className="hidden" />
                        <Button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isImporting}
                          className="w-fit bg-[#2C106A] hover:bg-[#1E0B4B] text-white shadow-none"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          {isImporting ? "Importing..." : "Select JSON File"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Danger Zone Tab */}
              <TabsContent value="danger" className="mt-0">
                <div className="bg-white border border-red-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-red-200 bg-red-50/70">
                    <h2 className="text-lg font-semibold text-red-900">Danger Zone</h2>
                    <p className="text-sm text-red-700 mt-0.5">Irreversible actions affecting your Promplify account and stored prompts.</p>
                  </div>

                  <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                      <h3 className="text-sm font-semibold text-zinc-950">Delete Account</h3>
                      <p className="text-sm text-zinc-600 leading-relaxed">
                        Permanently deletes your account, prompts, version history, categories, tags, API tokens, share links, and Discover entries. Export a
                        JSON backup first if you want to keep a copy.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => {
                        setDeleteConfirmation("");
                        setShowDeleteModal(true);
                      }}
                      className="shrink-0 bg-red-600 hover:bg-red-700 text-white shadow-none"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Account
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </main>

      <Footer />

      <AlertDialog
        open={showDeleteModal}
        onOpenChange={(open) => {
          setShowDeleteModal(open);
          if (!open) {
            setDeleteConfirmation("");
          }
        }}
      >
        <AlertDialogContent className="bg-white border-zinc-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-zinc-950 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Permanently delete your account?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-600 space-y-3">
              <span className="block">
                This action cannot be undone. All of your prompts, version history, API tokens, and profile data will be permanently erased.
              </span>
              <span className="block text-xs font-medium text-zinc-800">
                Type <code className="font-mono bg-zinc-100 px-1.5 py-0.5 rounded text-red-700">DELETE</code> below to confirm:
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <Input
            value={deleteConfirmation}
            onChange={(e) => setDeleteConfirmation(e.target.value)}
            placeholder="Type DELETE to confirm"
            className="border-zinc-200 focus-visible:ring-red-600 font-mono text-sm"
            aria-label="Confirm account deletion"
          />

          <AlertDialogFooter>
            <AlertDialogCancel className="border-zinc-200" disabled={isDeletingAccount}>
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={isDeletingAccount || deleteConfirmation.trim() !== "DELETE"}
              className="bg-red-600 hover:bg-red-700 text-white shadow-none"
            >
              {isDeletingAccount ? "Deleting..." : "Permanently Delete Account"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
