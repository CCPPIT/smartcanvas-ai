"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Navbar } from "~/components/navigation/navbar";
import {
  Palette,
  Sparkles,
  Zap,
  Users,
  Crown,
  Star,
  ArrowRight,
  CheckCircle,
  Play,
  Globe,
  Smartphone,
  Monitor,
  Brain,
  Image,
  Type,
  Shapes,
  Download,
  Share2,
  MessageSquare,
} from "lucide-react";

export default function HomePage() {
  const { data: session } = useSession();
  const [typedText, setTypedText] = useState("");
  const fullText = "صمم مشاريعك الإبداعية بقوة الذكاء الاصطناعي";

  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index <= fullText.length) {
        setTypedText(fullText.slice(0, index));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 100);

    return () => clearInterval(timer);
  }, []);

  const features = [
    {
      icon: Brain,
      title: "محرر ذكي مدعوم بـ AI",
      description: "مساعد ذكي يفهم متطلباتك ويقترح تصاميم مثالية بناءً على وصفك",
      color: "text-blue-600",
    },
    {
      icon: Image,
      title: "توليد الصور بـ DALL-E",
      description: "أنشئ صوراً فريدة ومذهلة مباشرة من النص باستخدام أحدث تقنيات الذكاء الاصطناعي",
      color: "text-purple-600",
    },
    {
      icon: Type,
      title: "كتابة تسويقية ذكية",
      description: "توليد المحتوى التسويقي والعناوين الجذابة تلقائياً باللغة العربية",
      color: "text-green-600",
    },
    {
      icon: Users,
      title: "تعاون فريق متقدم",
      description: "اعمل مع فريقك في الوقت الفعلي مع نظام تعليقات ومراجعات احترافي",
      color: "text-orange-600",
    },
    {
      icon: Download,
      title: "طباعة ونشر مباشر",
      description: "اطبع تصاميمك مباشرة أو انشرها على منصات التواصل الاجتماعي",
      color: "text-red-600",
    },
    {
      icon: Globe,
      title: "متعدد المنصات",
      description: "اعمل على الويب، الموبايل، أو سطح المكتب مع مزامنة تلقائية",
      color: "text-indigo-600",
    },
  ];

  const plans = [
    {
      name: "مجاني",
      price: "0",
      description: "للمبتدئين والاستخدام الشخصي",
      features: [
        "3 مشاريع",
        "10 إنشاءات بالذكاء الاصطناعي شهرياً",
        "100 ميجا تخزين",
        "قوالب أساسية",
        "دعم المجتمع",
      ],
      popular: false,
    },
    {
      name: "احترافي",
      price: "29",
      description: "للمصممين المحترفين",
      features: [
        "مشاريع غير محدودة",
        "500 إنشاء بالذكاء الاصطناعي شهرياً",
        "10 جيجا تخزين",
        "جميع القوالب المتقدمة",
        "تعاون مع 10 أعضاء",
        "خدمات الطباعة",
        "دعم أولوية",
      ],
      popular: true,
    },
    {
      name: "مؤسسي",
      price: "99",
      description: "للشركات والمؤسسات",
      features: [
        "كل شيء في الخطة الاحترافية",
        "إنشاءات ذكاء اصطناعي غير محدودة",
        "100 جيجا تخزين",
        "تعاون غير محدود",
        "دعم مخصص 24/7",
        "تكامل API",
        "تدريب الفريق",
      ],
      popular: false,
    },
  ];

  const testimonials = [
    {
      name: "أحمد محمد",
      role: "مدير تسويق",
      company: "شركة النجاح التقنية",
      content: "SmartCanvas AI غيّر طريقة عملنا في التصميم. الآن ننجز في ساعة واحدة ما كان يتطلب يوماً كاملاً.",
      rating: 5,
    },
    {
      name: "فاطمة العلي",
      role: "مصممة جرافيك",
      company: "وكالة الإبداع الرقمي",
      content: "أدوات الذكاء الاصطناعي مذهلة! خاصة توليد الصور والمحتوى التسويقي باللغة العربية.",
      rating: 5,
    },
    {
      name: "خالد السعد",
      role: "رائد أعمال",
      company: "متجر الرؤية",
      content: "كوني غير مختص في التصميم، SmartCanvas AI ساعدني في إنشاء هوية بصرية احترافية لمتجري.",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 lg:pt-32 lg:pb-24">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-blue-950 dark:via-background dark:to-purple-950" />
        <div className="container relative mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
                <Sparkles className="w-3 h-3 ml-1" />
                مدعوم بالذكاء الاصطناعي
              </Badge>
              <h1 className="text-5xl lg:text-7xl font-bold text-foreground mb-6 leading-tight">
                SmartCanvas AI
                <span className="block text-3xl lg:text-4xl text-primary mt-2">
                  {typedText}
                  <span className="animate-pulse">|</span>
                </span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                منصة تصميم ثورية تجمع بين سهولة الاستخدام وقوة الذكاء الاصطناعي.
                أنشئ تصاميم احترافية، شعارات مبتكرة، ومحتوى تسويقي جذاب في دقائق معدودة.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="text-lg px-8 py-4" asChild>
                  <Link href={session ? "/dashboard" : "/auth/signup"}>
                    <Palette className="w-5 h-5 ml-2" />
                    ابدأ التصميم الآن
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="text-lg px-8 py-4">
                  <Play className="w-5 h-5 ml-2" />
                  شاهد العرض التوضيحي
                </Button>
              </div>
              <div className="flex items-center gap-8 mt-8 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>مجاني للبدء</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>لا حاجة لبطاقة ائتمانية</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative mx-auto w-full max-w-lg">
                <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
                <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
                <div className="relative bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-2xl border">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                      <Palette className="w-8 h-8 text-primary-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">محرر التصميم الذكي</h3>
                    <p className="text-muted-foreground mb-4">
                      اسحب واتركعناصر التصميم، أضف النصوص والصور، واستخدم أدوات الذكاء الاصطناعي
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {[Brain, Image, Type, Shapes, Users, Download].map((Icon, i) => (
                        <div key={i} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <Icon className="w-6 h-6 mx-auto text-primary" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              مزايا قوية لتصميم احترافي
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              اكتشف كيف يمكن لـ SmartCanvas AI أن يحول أفكارك إلى تصاميم مذهلة
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow border-0 bg-white dark:bg-gray-800">
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4 ${feature.color}`}>
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              خطط بأسعار تناسب احتياجاتك
            </h2>
            <p className="text-xl text-muted-foreground">
              ابدأ مجاناً وانتقل إلى الخطط المدفوعة حسب نمو مشاريعك
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className={`relative h-full ${plan.popular ? 'border-primary shadow-lg scale-105' : ''}`}>
                  {plan.popular && (
                    <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-primary">
                      الأكثر شعبية
                    </Badge>
                  )}
                  <CardHeader className="text-center pb-8">
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <div className="mt-4">
                      <span className="text-4xl font-bold">${plan.price}</span>
                      <span className="text-muted-foreground">/شهر</span>
                    </div>
                    <CardDescription className="mt-2">
                      {plan.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-3">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-center gap-3">
                          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="w-full mt-6"
                      variant={plan.popular ? "default" : "outline"}
                      asChild
                    >
                      <Link href="/auth/signup">
                        ابدأ الآن
                        <ArrowRight className="w-4 h-4 mr-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              ماذا يقول عملاؤنا
            </h2>
            <p className="text-xl text-muted-foreground">
              آلاف المصممين والشركات يثقون في SmartCanvas AI
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full bg-white dark:bg-gray-800">
                  <CardContent className="p-6">
                    <div className="flex mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                      "{testimonial.content}"
                    </p>
                    <div>
                      <div className="font-semibold">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {testimonial.role} - {testimonial.company}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              هل أنت مستعد لثورة في عالم التصميم؟
            </h2>
            <p className="text-xl mb-8 opacity-90">
              انضم إلى آلاف المصممين الذين اختاروا SmartCanvas AI لتحويل أفكارهم إلى واقع
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" className="text-lg px-8 py-4" asChild>
                <Link href={session ? "/dashboard" : "/auth/signup"}>
                  <Zap className="w-5 h-5 ml-2" />
                  ابدأ مجاناً الآن
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 py-4 border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                <MessageSquare className="w-5 h-5 ml-2" />
                تحدث مع المبيعات
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse mb-4">
                <Palette className="h-6 w-6 text-primary" />
                <span className="font-bold text-xl text-white">SmartCanvas AI</span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                منصة التصميم الذكية التي تجمع بين الإبداع والتكنولوجيا لتقديم تجربة تصميم لا مثيل لها.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">المنتج</h3>
              <ul className="space-y-2">
                <li><Link href="/features" className="hover:text-primary transition-colors">المزايا</Link></li>
                <li><Link href="/templates" className="hover:text-primary transition-colors">القوالب</Link></li>
                <li><Link href="/pricing" className="hover:text-primary transition-colors">الأسعار</Link></li>
                <li><Link href="/api" className="hover:text-primary transition-colors">API</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">الشركة</h3>
              <ul className="space-y-2">
                <li><Link href="/about" className="hover:text-primary transition-colors">من نحن</Link></li>
                <li><Link href="/blog" className="hover:text-primary transition-colors">المدونة</Link></li>
                <li><Link href="/careers" className="hover:text-primary transition-colors">الوظائف</Link></li>
                <li><Link href="/contact" className="hover:text-primary transition-colors">اتصل بنا</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">الدعم</h3>
              <ul className="space-y-2">
                <li><Link href="/help" className="hover:text-primary transition-colors">مركز المساعدة</Link></li>
                <li><Link href="/tutorials" className="hover:text-primary transition-colors">الدروس التعليمية</Link></li>
                <li><Link href="/community" className="hover:text-primary transition-colors">المجتمع</Link></li>
                <li><Link href="/status" className="hover:text-primary transition-colors">حالة الخدمة</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400">
              © 2024 SmartCanvas AI. جميع الحقوق محفوظة.
            </p>
            <div className="flex space-x-6 rtl:space-x-reverse mt-4 md:mt-0">
              <Link href="/privacy" className="text-gray-400 hover:text-primary transition-colors">
                سياسة الخصوصية
              </Link>
              <Link href="/terms" className="text-gray-400 hover:text-primary transition-colors">
                شروط الاستخدام
              </Link>
              <Link href="/cookies" className="text-gray-400 hover:text-primary transition-colors">
                ملفات تعريف الارتباط
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
