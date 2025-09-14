"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Progress } from "~/components/ui/progress";
import { Switch } from "~/components/ui/switch";
import { Navbar } from "~/components/navigation/navbar";
import { api } from "~/utils/api";
import { useToast } from "~/hooks/use-toast";
import {
  Crown,
  Check,
  X,
  Zap,
  Star,
  Sparkles,
  Users,
  Brain,
  Palette,
  Download,
  Shield,
  Headphones,
  CreditCard,
  Calendar,
  TrendingUp,
  BarChart3,
  FileText,
  Settings,
  ExternalLink,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
} from "lucide-react";

export default function SubscriptionPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [isYearly, setIsYearly] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  // API queries
  const { data: plans } = api.subscription.getPlans.useQuery();
  const { data: currentSubscription } = api.subscription.getCurrent.useQuery();
  const { data: subscriptionHistory } = api.subscription.getHistory.useQuery();
  const { data: usageLimits } = api.subscription.checkLimits.useQuery();

  // Mutations
  const createCheckoutSession = api.subscription.createCheckoutSession.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error) => {
      toast({
        title: "خطأ في الدفع",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const cancelSubscription = api.subscription.cancel.useMutation({
    onSuccess: () => {
      toast({
        title: "تم إلغاء الاشتراك",
        description: "سيستمر حتى نهاية الدورة الحالية",
      });
    },
  });

  const getBillingPortal = api.subscription.getBillingPortalUrl.useMutation({
    onSuccess: (data) => {
      window.open(data.url, '_blank');
    },
  });

  const handleSubscribe = (planId: string) => {
    if (!session) {
      router.push("/auth/signin");
      return;
    }

    setSelectedPlan(planId);
    createCheckoutSession.mutate({
      planId,
      successUrl: `${window.location.origin}/subscription?success=true`,
      cancelUrl: `${window.location.origin}/subscription?canceled=true`,
    });
  };

  const formatPrice = (price: number, interval: string) => {
    if (interval === "LIFETIME") return `$${price}`;
    const yearlyDiscount = isYearly ? price * 12 * 0.8 : price * 12;
    const displayPrice = isYearly ? yearlyDiscount : price;
    return `$${displayPrice.toFixed(0)}${isYearly ? '/سنة' : '/شهر'}`;
  };

  const getUsagePercentage = (used: number, limit: number | null) => {
    if (!limit) return 0;
    return Math.min((used / limit) * 100, 100);
  };

  const features = [
    {
      name: "مشاريع التصميم",
      free: "3 مشاريع",
      pro: "غير محدود",
      enterprise: "غير محدود",
      icon: Palette,
    },
    {
      name: "الذكاء الاصطناعي",
      free: "10 إنشاءات/شهر",
      pro: "500 إنشاء/شهر",
      enterprise: "غير محدود",
      icon: Brain,
    },
    {
      name: "مساحة التخزين",
      free: "100 ميجا",
      pro: "10 جيجا",
      enterprise: "100 جيجا",
      icon: Download,
    },
    {
      name: "القوالب المتقدمة",
      free: false,
      pro: true,
      enterprise: true,
      icon: Star,
    },
    {
      name: "التعاون",
      free: false,
      pro: "10 أعضاء",
      enterprise: "غير محدود",
      icon: Users,
    },
    {
      name: "خدمات الطباعة",
      free: false,
      pro: true,
      enterprise: true,
      icon: FileText,
    },
    {
      name: "الدعم الفني",
      free: "مجتمع",
      pro: "أولوية",
      enterprise: "مخصص 24/7",
      icon: Headphones,
    },
    {
      name: "تكامل API",
      free: false,
      pro: false,
      enterprise: true,
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl lg:text-6xl font-bold mb-6">
            اختر الخطة المناسبة لك
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            من الاستخدام الشخصي إلى المؤسسات الكبيرة، لدينا خطة تناسب احتياجاتك
          </p>

          {/* Yearly Toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className={!isYearly ? "font-semibold" : "text-muted-foreground"}>
              شهري
            </span>
            <Switch
              checked={isYearly}
              onCheckedChange={setIsYearly}
            />
            <span className={isYearly ? "font-semibold" : "text-muted-foreground"}>
              سنوي
            </span>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              وفر 20%
            </Badge>
          </div>
        </motion.div>

        {/* Current Subscription Status */}
        {currentSubscription && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-12"
          >
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Crown className="w-5 h-5 ml-2 text-primary" />
                  اشتراكك الحالي
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{currentSubscription.plan.name}</h3>
                    <p className="text-muted-foreground">
                      {currentSubscription.status === "ACTIVE" ? "نشط" : "غير نشط"}
                    </p>
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-bold">
                      ${currentSubscription.plan.price.toString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      /{currentSubscription.plan.interval === "MONTHLY" ? "شهر" : "سنة"}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => getBillingPortal.mutate({
                      returnUrl: window.location.href
                    })}
                  >
                    <CreditCard className="w-4 h-4 ml-1" />
                    إدارة الفواتير
                  </Button>
                  {currentSubscription.status === "ACTIVE" && (
                    <Button
                      variant="destructive"
                      onClick={() => cancelSubscription.mutate()}
                      disabled={cancelSubscription.isLoading}
                    >
                      {cancelSubscription.isLoading ? (
                        <RefreshCw className="w-4 h-4 animate-spin ml-1" />
                      ) : (
                        <X className="w-4 h-4 ml-1" />
                      )}
                      إلغاء الاشتراك
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Usage Stats */}
        {usageLimits && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold mb-6">إحصائيات الاستخدام</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <Palette className="w-5 h-5 text-blue-600 ml-2" />
                      <span className="font-medium">المشاريع</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {usageLimits.projects.used} / {usageLimits.projects.limit || "∞"}
                    </span>
                  </div>
                  <Progress
                    value={getUsagePercentage(usageLimits.projects.used, usageLimits.projects.limit)}
                    className="h-2"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <Brain className="w-5 h-5 text-purple-600 ml-2" />
                      <span className="font-medium">الذكاء الاصطناعي</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {usageLimits.aiCredits.used} / {usageLimits.aiCredits.limit || "∞"}
                    </span>
                  </div>
                  <Progress
                    value={getUsagePercentage(usageLimits.aiCredits.used, usageLimits.aiCredits.limit)}
                    className="h-2"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <Download className="w-5 h-5 text-green-600 ml-2" />
                      <span className="font-medium">التخزين</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {usageLimits.storage.used} / {usageLimits.storage.limit || "∞"} MB
                    </span>
                  </div>
                  <Progress
                    value={getUsagePercentage(usageLimits.storage.used, usageLimits.storage.limit)}
                    className="h-2"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <Users className="w-5 h-5 text-orange-600 ml-2" />
                      <span className="font-medium">المتعاونون</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {usageLimits.collaborators.used} / {usageLimits.collaborators.limit || "∞"}
                    </span>
                  </div>
                  <Progress
                    value={getUsagePercentage(usageLimits.collaborators.used, usageLimits.collaborators.limit)}
                    className="h-2"
                  />
                </CardContent>
              </Card>
            </div>
          </motion.div>
        )}

        <Tabs defaultValue="plans" className="space-y-8">
          <TabsList className="grid w-full lg:w-auto grid-cols-2">
            <TabsTrigger value="plans">الخطط والأسعار</TabsTrigger>
            <TabsTrigger value="history">سجل الفواتير</TabsTrigger>
          </TabsList>

          <TabsContent value="plans">
            {/* Pricing Plans */}
            <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {plans?.map((plan, index) => {
                const isPopular = plan.name === "احترافي";
                const isCurrentPlan = currentSubscription?.plan.id === plan.id;

                return (
                  <motion.div
                    key={plan.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <Card className={`relative h-full ${
                      isPopular ? 'border-primary shadow-xl scale-105' : ''
                    } ${isCurrentPlan ? 'bg-primary/5 border-primary' : ''}`}>
                      {isPopular && (
                        <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary">
                          <Star className="w-3 h-3 ml-1" />
                          الأكثر شعبية
                        </Badge>
                      )}

                      {isCurrentPlan && (
                        <Badge className="absolute -top-3 right-4 bg-green-600">
                          <CheckCircle className="w-3 h-3 ml-1" />
                          خطتك الحالية
                        </Badge>
                      )}

                      <CardHeader className="text-center pb-8">
                        <CardTitle className="text-2xl font-bold">
                          {plan.name}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {plan.description}
                        </CardDescription>
                        <div className="mt-6">
                          <div className="text-4xl font-bold">
                            {formatPrice(plan.price.toNumber(), plan.interval)}
                          </div>
                          {plan.interval !== "LIFETIME" && (
                            <div className="text-sm text-muted-foreground mt-1">
                              {isYearly ? "دفعة سنوية واحدة" : "شهرياً"}
                            </div>
                          )}
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-6">
                        <ul className="space-y-4">
                          {features.map((feature) => {
                            let value: string | boolean;
                            if (plan.name === "مجاني") value = feature.free;
                            else if (plan.name === "احترافي") value = feature.pro;
                            else value = feature.enterprise;

                            return (
                              <li key={feature.name} className="flex items-center gap-3">
                                <feature.icon className="w-5 h-5 text-primary flex-shrink-0" />
                                <span className="flex-1">{feature.name}</span>
                                {typeof value === 'boolean' ? (
                                  value ? (
                                    <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                                  ) : (
                                    <X className="w-5 h-5 text-red-500 flex-shrink-0" />
                                  )
                                ) : (
                                  <span className="text-sm font-medium flex-shrink-0">
                                    {value}
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>

                        <Button
                          className="w-full mt-8"
                          variant={isPopular ? "default" : "outline"}
                          disabled={isCurrentPlan || createCheckoutSession.isLoading}
                          onClick={() => handleSubscribe(plan.id)}
                        >
                          {isCurrentPlan ? (
                            "خطتك الحالية"
                          ) : createCheckoutSession.isLoading && selectedPlan === plan.id ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin ml-2" />
                              جاري التحويل...
                            </>
                          ) : plan.price.toNumber() === 0 ? (
                            "ابدأ مجاناً"
                          ) : (
                            <>
                              <Zap className="w-4 h-4 ml-2" />
                              اشترك الآن
                            </>
                          )}
                        </Button>

                        {plan.name === "مؤسسي" && (
                          <p className="text-xs text-center text-muted-foreground">
                            للمؤسسات الكبيرة التي تحتاج مزايا مخصصة
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            {/* Enterprise Contact */}
            <div className="mt-16 text-center">
              <Card className="max-w-2xl mx-auto bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-primary/20">
                <CardContent className="p-8">
                  <div className="flex items-center justify-center mb-4">
                    <Shield className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">حلول مؤسسية مخصصة</h3>
                  <p className="text-muted-foreground mb-6">
                    هل تحتاج مزايا خاصة لفريقك؟ تحدث معنا حول الحلول المخصصة
                    والتكامل مع أنظمتك الحالية
                  </p>
                  <div className="grid md:grid-cols-3 gap-4 mb-6">
                    <div className="text-center">
                      <Users className="w-6 h-6 mx-auto mb-2 text-primary" />
                      <div className="font-semibold">فرق كبيرة</div>
                      <div className="text-sm text-muted-foreground">+100 عضو</div>
                    </div>
                    <div className="text-center">
                      <Settings className="w-6 h-6 mx-auto mb-2 text-primary" />
                      <div className="font-semibold">تكامل مخصص</div>
                      <div className="text-sm text-muted-foreground">API & SSO</div>
                    </div>
                    <div className="text-center">
                      <Headphones className="w-6 h-6 mx-auto mb-2 text-primary" />
                      <div className="font-semibold">دعم مخصص</div>
                      <div className="text-sm text-muted-foreground">24/7 مباشر</div>
                    </div>
                  </div>
                  <Button size="lg">
                    <ExternalLink className="w-4 h-4 ml-2" />
                    تحدث مع المبيعات
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="history">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">سجل الفواتير</h2>
                <Button
                  variant="outline"
                  onClick={() => getBillingPortal.mutate({
                    returnUrl: window.location.href
                  })}
                >
                  <ExternalLink className="w-4 h-4 ml-1" />
                  إدارة الفواتير
                </Button>
              </div>

              {subscriptionHistory && subscriptionHistory.length > 0 ? (
                <div className="space-y-4">
                  {subscriptionHistory.map((subscription) => (
                    <Card key={subscription.id}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-lg">
                              {subscription.plan.name}
                            </h3>
                            <p className="text-muted-foreground">
                              {new Date(subscription.startDate).toLocaleDateString('ar-SA')} -
                              {subscription.endDate
                                ? new Date(subscription.endDate).toLocaleDateString('ar-SA')
                                : "مستمر"
                              }
                            </p>
                          </div>
                          <div className="text-left">
                            <div className="text-xl font-bold">
                              ${subscription.plan.price.toString()}
                            </div>
                            <Badge variant={
                              subscription.status === "ACTIVE" ? "default" :
                              subscription.status === "CANCELLED" ? "destructive" :
                              "secondary"
                            }>
                              {subscription.status === "ACTIVE" ? "نشط" :
                               subscription.status === "CANCELLED" ? "ملغي" :
                               subscription.status === "EXPIRED" ? "منتهي" : "معلق"}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">لا توجد فواتير</h3>
                    <p className="text-muted-foreground">
                      لم تقم بأي اشتراكات مدفوعة بعد
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* FAQ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-20"
        >
          <h2 className="text-3xl font-bold text-center mb-12">
            الأسئلة الشائعة
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">
                  هل يمكنني إلغاء الاشتراك في أي وقت؟
                </h3>
                <p className="text-muted-foreground">
                  نعم، يمكنك إلغاء اشتراكك في أي وقت. سيستمر حسابك نشطاً حتى نهاية
                  الدورة الحالية.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">
                  هل توجد رسوم خفية؟
                </h3>
                <p className="text-muted-foreground">
                  لا توجد أي رسوم خفية. جميع الأسعار واضحة ومحددة مسبقاً.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">
                  ماذا يحدث إذا تجاوزت الحدود؟
                </h3>
                <p className="text-muted-foreground">
                  سنرسل لك تنبيهاً عند اقترابك من الحدود، ويمكنك ترقية خطتك
                  في أي وقت.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">
                  هل يمكنني تغيير خطتي لاحقاً؟
                </h3>
                <p className="text-muted-foreground">
                  نعم، يمكنك ترقية أو تخفيض خطتك في أي وقت. سيتم احتساب
                  الفرق تلقائياً.
                </p>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
