"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { api } from "~/utils/api";
import { useToast } from "~/hooks/use-toast";
import {
  Sparkles,
  Brain,
  Image as ImageIcon,
  Type,
  Crown,
  Wand2,
  Download,
  RefreshCw,
  Copy,
  Heart,
  Star,
  Zap,
  Palette,
  FileText,
  MessageSquare,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyDesign?: (design: any) => void;
}

export function AIAssistant({ isOpen, onClose, onApplyDesign }: AIAssistantProps) {
  const [activeTab, setActiveTab] = useState("design");
  const [prompt, setPrompt] = useState("");
  const [designType, setDesignType] = useState("poster");
  const [style, setStyle] = useState("");
  const [colors, setColors] = useState<string[]>([]);
  const [businessName, setBusinessName] = useState("");
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [generatedResults, setGeneratedResults] = useState<any[]>([]);
  const { toast } = useToast();

  // AI API mutations
  const generateDesign = api.ai.generateDesignSuggestions.useMutation({
    onSuccess: (data) => {
      try {
        const suggestions = JSON.parse(data.suggestions);
        setGeneratedResults([suggestions]);
        toast({
          title: "تم توليد التصميم!",
          description: "تم إنشاء اقتراحات التصميم بنجاح",
        });
      } catch (error) {
        toast({
          title: "خطأ في التحليل",
          description: "حدث خطأ في تحليل النتائج",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "خطأ في التوليد",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const generateImage = api.ai.generateImage.useMutation({
    onSuccess: (data) => {
      setGeneratedResults(prev => [...prev, { type: 'image', url: data.imageUrl }]);
      toast({
        title: "تم توليد الصورة!",
        description: "تم إنشاء الصورة بالذكاء الاصطناعي",
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ في توليد الصورة",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const generateLogo = api.ai.generateLogo.useMutation({
    onSuccess: (data) => {
      setGeneratedResults(data.logoUrls.map(url => ({ type: 'logo', url })));
      toast({
        title: "تم توليد الشعارات!",
        description: `تم إنشاء ${data.logoUrls.length} مفاهيم للشعار`,
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ في توليد الشعار",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const generateCopy = api.ai.generateCopy.useMutation({
    onSuccess: (data) => {
      try {
        const copyOptions = JSON.parse(data.copy);
        setGeneratedResults([{ type: 'copy', options: copyOptions.options }]);
        toast({
          title: "تم توليد المحتوى!",
          description: "تم إنشاء المحتوى التسويقي",
        });
      } catch (error) {
        toast({
          title: "خطأ في التحليل",
          description: "حدث خطأ في تحليل المحتوى",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "خطأ في توليد المحتوى",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGenerateDesign = () => {
    if (!prompt.trim()) {
      toast({
        title: "يرجى إدخال وصف",
        description: "اكتب وصفاً للتصميم المطلوب",
        variant: "destructive",
      });
      return;
    }

    generateDesign.mutate({
      prompt,
      designType: designType as any,
      style,
      colors,
    });
  };

  const handleGenerateImage = () => {
    if (!prompt.trim()) {
      toast({
        title: "يرجى إدخال وصف",
        description: "اكتب وصفاً للصورة المطلوبة",
        variant: "destructive",
      });
      return;
    }

    generateImage.mutate({
      prompt,
      size: "1024x1024",
      quality: "hd",
      style: "vivid",
    });
  };

  const handleGenerateLogo = () => {
    if (!businessName.trim() || !industry.trim()) {
      toast({
        title: "معلومات ناقصة",
        description: "يرجى إدخال اسم النشاط التجاري والصناعة",
        variant: "destructive",
      });
      return;
    }

    generateLogo.mutate({
      businessName,
      industry,
      style,
      colors,
      description,
    });
  };

  const handleGenerateCopy = () => {
    if (!businessName.trim() || !industry.trim()) {
      toast({
        title: "معلومات ناقصة",
        description: "يرجى إدخال اسم النشاط التجاري والصناعة",
        variant: "destructive",
      });
      return;
    }

    generateCopy.mutate({
      type: "headline",
      businessName,
      industry,
      tone: "professional",
      length: "medium",
    });
  };

  const designTypes = [
    { value: "poster", label: "ملصق" },
    { value: "banner", label: "بانر" },
    { value: "card", label: "بطاقة" },
    { value: "flyer", label: "منشور" },
    { value: "logo", label: "شعار" },
  ];

  const styleOptions = [
    { value: "modern", label: "عصري" },
    { value: "classic", label: "كلاسيكي" },
    { value: "minimalist", label: "بسيط" },
    { value: "creative", label: "إبداعي" },
    { value: "professional", label: "احترافي" },
    { value: "playful", label: "مرح" },
  ];

  const isLoading = generateDesign.isLoading || generateImage.isLoading || generateLogo.isLoading || generateCopy.isLoading;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-2xl">
            <Sparkles className="w-6 h-6 ml-2 text-primary" />
            مساعد الذكاء الاصطناعي
          </DialogTitle>
          <DialogDescription>
            استخدم قوة الذكاء الاصطناعي لإنشاء تصاميم احترافية ومحتوى إبداعي
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="design" className="flex items-center">
              <Brain className="w-4 h-4 ml-1" />
              تصميم ذكي
            </TabsTrigger>
            <TabsTrigger value="image" className="flex items-center">
              <ImageIcon className="w-4 h-4 ml-1" />
              توليد صور
            </TabsTrigger>
            <TabsTrigger value="logo" className="flex items-center">
              <Crown className="w-4 h-4 ml-1" />
              شعارات
            </TabsTrigger>
            <TabsTrigger value="copy" className="flex items-center">
              <FileText className="w-4 h-4 ml-1" />
              محتوى تسويقي
            </TabsTrigger>
          </TabsList>

          {/* Design Generation Tab */}
          <TabsContent value="design" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">وصف التصميم</CardTitle>
                    <CardDescription>
                      اكتب وصفاً مفصلاً للتصميم المطلوب
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="prompt">الوصف</Label>
                      <Textarea
                        id="prompt"
                        placeholder="مثال: تصميم ملصق إعلاني لمطعم عربي بألوان دافئة وخط عربي جميل..."
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        rows={4}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="designType">نوع التصميم</Label>
                        <Select value={designType} onValueChange={setDesignType}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {designTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="style">الأسلوب</Label>
                        <Select value={style} onValueChange={setStyle}>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الأسلوب" />
                          </SelectTrigger>
                          <SelectContent>
                            {styleOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Button
                      onClick={handleGenerateDesign}
                      disabled={isLoading}
                      className="w-full"
                    >
                      {generateDesign.isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin ml-2" />
                          جاري التوليد...
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-4 h-4 ml-2" />
                          إنشاء التصميم
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                {generatedResults.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center">
                        <CheckCircle className="w-5 h-5 ml-2 text-green-600" />
                        النتائج
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {generatedResults.map((result, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="p-4 border rounded-lg"
                          >
                            {result.layout && (
                              <div className="space-y-2">
                                <h4 className="font-semibold">تخطيط التصميم:</h4>
                                <p className="text-sm text-muted-foreground">{result.layout}</p>
                              </div>
                            )}
                            {result.colors && (
                              <div className="space-y-2">
                                <h4 className="font-semibold">الألوان المقترحة:</h4>
                                <div className="flex space-x-2 rtl:space-x-reverse">
                                  {result.colors.map((color: string, i: number) => (
                                    <div
                                      key={i}
                                      className="w-8 h-8 rounded-full border"
                                      style={{ backgroundColor: color }}
                                      title={color}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}
                            {result.typography && (
                              <div className="space-y-2">
                                <h4 className="font-semibold">الخطوط:</h4>
                                <p className="text-sm text-muted-foreground">{result.typography}</p>
                              </div>
                            )}
                            <Button size="sm" className="mt-3">
                              <Download className="w-3 h-3 ml-1" />
                              تطبيق التصميم
                            </Button>
                          </motion.div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Image Generation Tab */}
          <TabsContent value="image" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">وصف الصورة</CardTitle>
                  <CardDescription>
                    اكتب وصفاً مفصلاً للصورة التي تريد إنشاءها
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="imagePrompt">الوصف</Label>
                    <Textarea
                      id="imagePrompt"
                      placeholder="مثال: رجل أعمال عربي يجلس في مكتب عصري، إضاءة طبيعية، جودة عالية..."
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      rows={4}
                    />
                  </div>

                  <Button
                    onClick={handleGenerateImage}
                    disabled={isLoading}
                    className="w-full"
                  >
                    {generateImage.isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin ml-2" />
                        جاري التوليد...
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-4 h-4 ml-2" />
                        إنشاء الصورة
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {generatedResults.filter(r => r.type === 'image').length > 0 && (
                <div className="space-y-4">
                  {generatedResults
                    .filter(r => r.type === 'image')
                    .map((result, index) => (
                      <Card key={index}>
                        <CardContent className="p-4">
                          <img
                            src={result.url}
                            alt="Generated image"
                            className="w-full rounded-lg"
                          />
                          <div className="flex items-center justify-between mt-3">
                            <Button size="sm">
                              <Download className="w-3 h-3 ml-1" />
                              إضافة للتصميم
                            </Button>
                            <Button size="sm" variant="outline">
                              <Heart className="w-3 h-3 ml-1" />
                              حفظ
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Logo Generation Tab */}
          <TabsContent value="logo" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">معلومات النشاط التجاري</CardTitle>
                  <CardDescription>
                    أدخل معلومات عن نشاطك التجاري لإنشاء شعار مناسب
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="businessName">اسم النشاط التجاري</Label>
                    <Input
                      id="businessName"
                      placeholder="مثال: مطعم الرياض"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="industry">الصناعة</Label>
                    <Input
                      id="industry"
                      placeholder="مثال: مطاعم"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">وصف إضافي (اختياري)</Label>
                    <Textarea
                      id="description"
                      placeholder="اكتب وصفاً مختصراً عن نشاطك التجاري..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <Button
                    onClick={handleGenerateLogo}
                    disabled={isLoading}
                    className="w-full"
                  >
                    {generateLogo.isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin ml-2" />
                        جاري التوليد...
                      </>
                    ) : (
                      <>
                        <Crown className="w-4 h-4 ml-2" />
                        إنشاء الشعارات
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {generatedResults.filter(r => r.type === 'logo').length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">مفاهيم الشعارات</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {generatedResults
                      .filter(r => r.type === 'logo')
                      .map((result, index) => (
                        <Card key={index} className="group hover:shadow-lg transition-shadow">
                          <CardContent className="p-4">
                            <img
                              src={result.url}
                              alt={`Logo concept ${index + 1}`}
                              className="w-full aspect-square object-cover rounded-lg"
                            />
                            <div className="flex items-center justify-between mt-3">
                              <Button size="sm">
                                <Download className="w-3 h-3 ml-1" />
                                استخدام
                              </Button>
                              <div className="flex space-x-1 rtl:space-x-reverse">
                                <Button size="sm" variant="outline">
                                  <Heart className="w-3 h-3" />
                                </Button>
                                <Button size="sm" variant="outline">
                                  <RefreshCw className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Marketing Copy Tab */}
          <TabsContent value="copy" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">توليد المحتوى التسويقي</CardTitle>
                  <CardDescription>
                    أنشئ عناوين وشعارات ومحتوى تسويقي جذاب
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="businessNameCopy">اسم النشاط التجاري</Label>
                    <Input
                      id="businessNameCopy"
                      placeholder="اسم نشاطك التجاري"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="industryCopy">المجال</Label>
                    <Input
                      id="industryCopy"
                      placeholder="مجال عملك"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                    />
                  </div>

                  <Button
                    onClick={handleGenerateCopy}
                    disabled={isLoading}
                    className="w-full"
                  >
                    {generateCopy.isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin ml-2" />
                        جاري التوليد...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 ml-2" />
                        إنشاء المحتوى
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {generatedResults.filter(r => r.type === 'copy').length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">المحتوى المُولد</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {generatedResults
                        .filter(r => r.type === 'copy')[0]?.options
                        ?.map((option: string, index: number) => (
                          <div
                            key={index}
                            className="p-3 border rounded-lg hover:bg-muted/50 cursor-pointer group"
                          >
                            <p className="font-medium">{option}</p>
                            <div className="flex items-center justify-between mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button size="sm" variant="outline">
                                <Copy className="w-3 h-3 ml-1" />
                                نسخ
                              </Button>
                              <Button size="sm">
                                <Download className="w-3 h-3 ml-1" />
                                استخدام
                              </Button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
