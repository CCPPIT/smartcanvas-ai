"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { Badge } from "~/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Switch } from "~/components/ui/switch";
import { Separator } from "~/components/ui/separator";
import { Navbar } from "~/components/navigation/navbar";
import { api } from "~/utils/api";
import { useToast } from "~/hooks/use-toast";
import {
  User,
  Settings,
  Shield,
  Bell,
  Palette,
  Globe,
  Download,
  Trash2,
  Camera,
  Save,
  AlertTriangle,
  Key,
  CreditCard,
  Users,
  Eye,
  EyeOff,
  Smartphone,
  Monitor,
  Moon,
  Sun,
  Languages,
  Volume2,
  VolumeX,
  Mail,
  MessageSquare,
  Crown,
  Zap,
  RefreshCw,
} from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();

  // Form states
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    bio: "",
    phone: "",
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    projectUpdates: true,
    collaborationInvites: true,
    marketingEmails: false,
    weeklyDigest: true,
  });

  const [preferences, setPreferences] = useState({
    language: "ar",
    theme: "light",
    autoSave: true,
    gridSnap: true,
    soundEffects: true,
    keyboardShortcuts: true,
  });

  // API queries
  const { data: userProfile, refetch } = api.user.getProfile.useQuery();
  const { data: usageStats } = api.user.getUsageStats.useQuery();

  // Mutations
  const updateProfile = api.user.updateProfile.useMutation({
    onSuccess: () => {
      toast({
        title: "تم التحديث",
        description: "تم حفظ معلومات الملف الشخصي",
      });
      refetch();
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteAccount = api.user.deleteAccount.useMutation({
    onSuccess: () => {
      toast({
        title: "تم حذف الحساب",
        description: "تم حذف حسابك نهائياً",
      });
      router.push("/");
    },
  });

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(profileForm);
  };

  const handleDeleteAccount = () => {
    if (confirm("هل أنت متأكد من حذف حسابك نهائياً؟ هذا الإجراء لا يمكن التراجع عنه.")) {
      deleteAccount.mutate();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold">الإعدادات</h1>
              <p className="text-muted-foreground">
                إدارة حسابك وتخصيص تجربتك
              </p>
            </div>

            {userProfile?.subscriptions?.[0] && (
              <Badge variant="secondary" className="flex items-center">
                <Crown className="w-4 h-4 ml-1" />
                {userProfile.subscriptions[0].plan.name}
              </Badge>
            )}
          </div>

          <Tabs defaultValue="profile" className="space-y-8">
            <TabsList className="grid w-full lg:w-auto grid-cols-2 lg:grid-cols-6">
              <TabsTrigger value="profile" className="flex items-center">
                <User className="w-4 h-4 ml-1" />
                الملف الشخصي
              </TabsTrigger>
              <TabsTrigger value="account" className="flex items-center">
                <Settings className="w-4 h-4 ml-1" />
                الحساب
              </TabsTrigger>
              <TabsTrigger value="notifications" className="flex items-center">
                <Bell className="w-4 h-4 ml-1" />
                الإشعارات
              </TabsTrigger>
              <TabsTrigger value="preferences" className="flex items-center">
                <Palette className="w-4 h-4 ml-1" />
                التفضيلات
              </TabsTrigger>
              <TabsTrigger value="security" className="flex items-center">
                <Shield className="w-4 h-4 ml-1" />
                الأمان
              </TabsTrigger>
              <TabsTrigger value="billing" className="flex items-center">
                <CreditCard className="w-4 h-4 ml-1" />
                الفواتير
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>المعلومات الشخصية</CardTitle>
                  <CardDescription>
                    قم بتحديث معلومات ملفك الشخصي وصورتك
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileSubmit} className="space-y-6">
                    {/* Avatar */}
                    <div className="flex items-center space-x-4 rtl:space-x-reverse">
                      <Avatar className="w-20 h-20">
                        <AvatarImage
                          src={userProfile?.avatar || session?.user?.image || ""}
                          alt={userProfile?.firstName || session?.user?.name || ""}
                        />
                        <AvatarFallback className="text-lg">
                          {userProfile?.firstName?.charAt(0) || session?.user?.name?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <Button variant="outline">
                          <Camera className="w-4 h-4 ml-1" />
                          تغيير الصورة
                        </Button>
                        <p className="text-sm text-muted-foreground mt-1">
                          JPG, PNG, GIF حتى 10MB
                        </p>
                      </div>
                    </div>

                    {/* Personal Info */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">الاسم الأول</Label>
                        <Input
                          id="firstName"
                          value={profileForm.firstName}
                          onChange={(e) => setProfileForm(prev => ({
                            ...prev, firstName: e.target.value
                          }))}
                          placeholder={userProfile?.firstName || ""}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">الاسم الأخير</Label>
                        <Input
                          id="lastName"
                          value={profileForm.lastName}
                          onChange={(e) => setProfileForm(prev => ({
                            ...prev, lastName: e.target.value
                          }))}
                          placeholder={userProfile?.lastName || ""}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="username">اسم المستخدم</Label>
                      <Input
                        id="username"
                        value={profileForm.username}
                        onChange={(e) => setProfileForm(prev => ({
                          ...prev, username: e.target.value
                        }))}
                        placeholder={userProfile?.username || ""}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">النبذة الشخصية</Label>
                      <Textarea
                        id="bio"
                        value={profileForm.bio}
                        onChange={(e) => setProfileForm(prev => ({
                          ...prev, bio: e.target.value
                        }))}
                        placeholder={userProfile?.bio || "اكتب نبذة مختصرة عنك..."}
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">رقم الهاتف</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm(prev => ({
                          ...prev, phone: e.target.value
                        }))}
                        placeholder={userProfile?.phone || "+966"}
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={updateProfile.isLoading}
                    >
                      {updateProfile.isLoading ? (
                        <RefreshCw className="w-4 h-4 animate-spin ml-1" />
                      ) : (
                        <Save className="w-4 h-4 ml-1" />
                      )}
                      حفظ التغييرات
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Usage Statistics */}
              <Card>
                <CardHeader>
                  <CardTitle>إحصائيات الاستخدام</CardTitle>
                  <CardDescription>
                    ملخص نشاطك على المنصة
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">
                        {usageStats?.projects || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">مشروع</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600">
                        {usageStats?.aiGenerations || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">إنشاء بالذكاء الاصطناعي</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600">
                        {usageStats?.storageUsed || 0} MB
                      </div>
                      <div className="text-sm text-muted-foreground">مساحة مستخدمة</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Account Tab */}
            <TabsContent value="account" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>معلومات الحساب</CardTitle>
                  <CardDescription>
                    إدارة معلومات حسابك الأساسية
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>البريد الإلكتروني</Label>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <span>{session?.user?.email}</span>
                      <Badge variant="secondary">محقق</Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>تاريخ الانضمام</Label>
                    <div className="p-3 border rounded-lg text-muted-foreground">
                      {userProfile?.createdAt
                        ? new Date(userProfile.createdAt).toLocaleDateString('ar-SA')
                        : "غير محدد"
                      }
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-red-600">
                      المنطقة الخطيرة
                    </h3>
                    <Card className="border-red-200">
                      <CardContent className="p-6">
                        <div className="flex items-start space-x-4 rtl:space-x-reverse">
                          <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                          <div className="flex-1">
                            <h4 className="font-semibold mb-2">حذف الحساب</h4>
                            <p className="text-sm text-muted-foreground mb-4">
                              حذف حسابك نهائياً سيؤدي إلى فقدان جميع مشاريعك وبياناتك.
                              هذا الإجراء لا يمكن التراجع عنه.
                            </p>
                            <Button
                              variant="destructive"
                              onClick={handleDeleteAccount}
                              disabled={deleteAccount.isLoading}
                            >
                              {deleteAccount.isLoading ? (
                                <RefreshCw className="w-4 h-4 animate-spin ml-1" />
                              ) : (
                                <Trash2 className="w-4 h-4 ml-1" />
                              )}
                              حذف الحساب نهائياً
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>إعدادات الإشعارات</CardTitle>
                  <CardDescription>
                    اختر كيف ومتى تريد أن نتواصل معك
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">إشعارات البريد الإلكتروني</Label>
                        <p className="text-sm text-muted-foreground">
                          استقبل إشعارات مهمة عبر البريد الإلكتروني
                        </p>
                      </div>
                      <Switch
                        checked={notificationSettings.emailNotifications}
                        onCheckedChange={(checked) =>
                          setNotificationSettings(prev => ({
                            ...prev, emailNotifications: checked
                          }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">الإشعارات الفورية</Label>
                        <p className="text-sm text-muted-foreground">
                          إشعارات فورية في المتصفح
                        </p>
                      </div>
                      <Switch
                        checked={notificationSettings.pushNotifications}
                        onCheckedChange={(checked) =>
                          setNotificationSettings(prev => ({
                            ...prev, pushNotifications: checked
                          }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">تحديثات المشاريع</Label>
                        <p className="text-sm text-muted-foreground">
                          إشعارات عن تغييرات المشاريع التي تتابعها
                        </p>
                      </div>
                      <Switch
                        checked={notificationSettings.projectUpdates}
                        onCheckedChange={(checked) =>
                          setNotificationSettings(prev => ({
                            ...prev, projectUpdates: checked
                          }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">دعوات التعاون</Label>
                        <p className="text-sm text-muted-foreground">
                          إشعارات عن دعوات انضمام للمشاريع
                        </p>
                      </div>
                      <Switch
                        checked={notificationSettings.collaborationInvites}
                        onCheckedChange={(checked) =>
                          setNotificationSettings(prev => ({
                            ...prev, collaborationInvites: checked
                          }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">رسائل تسويقية</Label>
                        <p className="text-sm text-muted-foreground">
                          أخبار المنتج وعروض خاصة
                        </p>
                      </div>
                      <Switch
                        checked={notificationSettings.marketingEmails}
                        onCheckedChange={(checked) =>
                          setNotificationSettings(prev => ({
                            ...prev, marketingEmails: checked
                          }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">الملخص الأسبوعي</Label>
                        <p className="text-sm text-muted-foreground">
                          ملخص أسبوعي عن نشاطك ومشاريعك
                        </p>
                      </div>
                      <Switch
                        checked={notificationSettings.weeklyDigest}
                        onCheckedChange={(checked) =>
                          setNotificationSettings(prev => ({
                            ...prev, weeklyDigest: checked
                          }))
                        }
                      />
                    </div>
                  </div>

                  <Button>
                    <Save className="w-4 h-4 ml-1" />
                    حفظ إعدادات الإشعارات
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Preferences Tab */}
            <TabsContent value="preferences" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>تفضيلات التطبيق</CardTitle>
                  <CardDescription>
                    خصص تجربتك وتفضيلاتك في التطبيق
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>اللغة</Label>
                      <Select value={preferences.language} onValueChange={(value) =>
                        setPreferences(prev => ({ ...prev, language: value }))
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ar">العربية</SelectItem>
                          <SelectItem value="en">English</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>السمة</Label>
                      <Select value={preferences.theme} onValueChange={(value) =>
                        setPreferences(prev => ({ ...prev, theme: value }))
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">فاتح</SelectItem>
                          <SelectItem value="dark">مظلم</SelectItem>
                          <SelectItem value="system">تلقائي</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">إعدادات المحرر</h3>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">حفظ تلقائي</Label>
                        <p className="text-sm text-muted-foreground">
                          حفظ المشاريع تلقائياً أثناء العمل
                        </p>
                      </div>
                      <Switch
                        checked={preferences.autoSave}
                        onCheckedChange={(checked) =>
                          setPreferences(prev => ({ ...prev, autoSave: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">المحاذاة للشبكة</Label>
                        <p className="text-sm text-muted-foreground">
                          محاذاة العناصر تلقائياً للشبكة
                        </p>
                      </div>
                      <Switch
                        checked={preferences.gridSnap}
                        onCheckedChange={(checked) =>
                          setPreferences(prev => ({ ...prev, gridSnap: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">الأصوات</Label>
                        <p className="text-sm text-muted-foreground">
                          تشغيل الأصوات عند التفاعل
                        </p>
                      </div>
                      <Switch
                        checked={preferences.soundEffects}
                        onCheckedChange={(checked) =>
                          setPreferences(prev => ({ ...prev, soundEffects: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">اختصارات لوحة المفاتيح</Label>
                        <p className="text-sm text-muted-foreground">
                          تفعيل اختصارات لوحة المفاتيح
                        </p>
                      </div>
                      <Switch
                        checked={preferences.keyboardShortcuts}
                        onCheckedChange={(checked) =>
                          setPreferences(prev => ({ ...prev, keyboardShortcuts: checked }))
                        }
                      />
                    </div>
                  </div>

                  <Button>
                    <Save className="w-4 h-4 ml-1" />
                    حفظ التفضيلات
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>الأمان وكلمة المرور</CardTitle>
                  <CardDescription>
                    إدارة أمان حسابك وطرق المصادقة
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">كلمة المرور</Label>
                        <p className="text-sm text-muted-foreground">
                          آخر تغيير: منذ 30 يوماً
                        </p>
                      </div>
                      <Button variant="outline">
                        <Key className="w-4 h-4 ml-1" />
                        تغيير كلمة المرور
                      </Button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">المصادقة الثنائية</Label>
                        <p className="text-sm text-muted-foreground">
                          طبقة أمان إضافية لحسابك
                        </p>
                      </div>
                      <Button variant="outline">
                        <Shield className="w-4 h-4 ml-1" />
                        تفعيل
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">الجلسات النشطة</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3 rtl:space-x-reverse">
                          <Monitor className="w-5 h-5 text-green-600" />
                          <div>
                            <div className="font-medium">متصفح Chrome - Windows</div>
                            <div className="text-sm text-muted-foreground">الرياض، السعودية - نشط الآن</div>
                          </div>
                        </div>
                        <Badge variant="secondary">الحالي</Badge>
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3 rtl:space-x-reverse">
                          <Smartphone className="w-5 h-5 text-blue-600" />
                          <div>
                            <div className="font-medium">متصفح Safari - iPhone</div>
                            <div className="text-sm text-muted-foreground">جدة، السعودية - منذ ساعتين</div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          إنهاء الجلسة
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Billing Tab */}
            <TabsContent value="billing" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>معلومات الفواتير</CardTitle>
                  <CardDescription>
                    إدارة اشتراكك ومعلومات الدفع
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {userProfile?.subscriptions?.[0] ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h3 className="font-semibold text-lg">
                            {userProfile.subscriptions[0].plan.name}
                          </h3>
                          <p className="text-muted-foreground">
                            ${userProfile.subscriptions[0].plan.price.toString()}
                            /{userProfile.subscriptions[0].plan.interval === "MONTHLY" ? "شهر" : "سنة"}
                          </p>
                        </div>
                        <Badge variant="default">نشط</Badge>
                      </div>

                      <div className="flex gap-4">
                        <Button variant="outline">
                          <CreditCard className="w-4 h-4 ml-1" />
                          إدارة الفواتير
                        </Button>
                        <Button variant="outline">
                          <Zap className="w-4 h-4 ml-1" />
                          ترقية الخطة
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">لا يوجد اشتراك نشط</h3>
                      <p className="text-muted-foreground mb-4">
                        أنت تستخدم الخطة المجانية حالياً
                      </p>
                      <Button>
                        <Crown className="w-4 h-4 ml-1" />
                        ترقية للخطة المدفوعة
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
