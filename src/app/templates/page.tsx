"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Navbar } from "~/components/navigation/navbar";
import { api } from "~/utils/api";
import { useToast } from "~/hooks/use-toast";
import {
  Search,
  Filter,
  Grid3X3,
  List,
  Heart,
  Download,
  Star,
  TrendingUp,
  Crown,
  Sparkles,
  Eye,
  Users,
  Calendar,
  ArrowRight,
  Zap,
  Palette,
  FileImage,
  Play,
  Bookmark,
  Share2,
} from "lucide-react";

export default function TemplatesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("popular");
  const [showPremiumOnly, setShowPremiumOnly] = useState(false);

  // API queries
  const { data: templates, isLoading, refetch } = api.template.getAll.useQuery({
    limit: 24,
    category: selectedCategory || undefined,
    isPremium: showPremiumOnly || undefined,
    search: searchQuery || undefined,
  });

  const { data: featuredTemplates } = api.template.getFeatured.useQuery();
  const { data: categories } = api.template.getCategories.useQuery();
  const { data: likedTemplates } = api.template.getLiked.useQuery();

  const useTemplateMutation = api.template.useTemplate.useMutation({
    onSuccess: (template) => {
      toast({
        title: "تم اختيار القالب!",
        description: "سيتم نقلك إلى المحرر",
      });
      router.push(`/editor?template=${template.id}`);
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const toggleLikeMutation = api.template.toggleLike.useMutation({
    onSuccess: () => {
      refetch();
      toast({
        title: "تم!",
        description: "تم تحديث المفضلة",
      });
    },
  });

  const handleUseTemplate = (templateId: string) => {
    if (!session) {
      router.push("/auth/signin");
      return;
    }
    useTemplateMutation.mutate({ id: templateId });
  };

  const handleToggleLike = (templateId: string) => {
    if (!session) {
      router.push("/auth/signin");
      return;
    }
    toggleLikeMutation.mutate({ id: templateId });
  };

  const popularCategories = [
    { name: "إعلانات تجارية", count: 234, icon: TrendingUp },
    { name: "وسائل التواصل", count: 189, icon: Users },
    { name: "شعارات", count: 156, icon: Crown },
    { name: "بطاقات أعمال", count: 98, icon: FileImage },
    { name: "دعوات", count: 87, icon: Calendar },
    { name: "ملصقات", count: 76, icon: Palette },
  ];

  const topTags = [
    "عصري", "بسيط", "احترافي", "ملون", "أبيض وأسود", "متدرج",
    "عربي", "إسلامي", "تجاري", "إبداعي", "أنيق", "مرح"
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl lg:text-6xl font-bold mb-6">
            مكتبة القوالب الاحترافية
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            آلاف القوالب المصممة بعناية لجميع احتياجاتك التصميمية.
            من الإعلانات التجارية إلى الدعوات الشخصية.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder="ابحث في آلاف القوالب..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-12 w-full sm:w-96 h-12 text-lg"
              />
            </div>
            <Button size="lg" className="h-12 px-8">
              <Sparkles className="w-5 h-5 ml-2" />
              إنشاء بالذكاء الاصطناعي
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {topTags.slice(0, 6).map((tag) => (
              <Badge
                key={tag}
                variant={selectedTag === tag ? "default" : "secondary"}
                className="cursor-pointer hover:bg-primary/20 transition-colors"
                onClick={() => setSelectedTag(selectedTag === tag ? "" : tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
        </motion.div>

        {/* Popular Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-12"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">الفئات الشائعة</h2>
            <Button variant="outline">
              عرض الكل
              <ArrowRight className="w-4 h-4 mr-2" />
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {popularCategories.map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 * index }}
              >
                <Card
                  className="cursor-pointer hover:shadow-lg transition-all group"
                  onClick={() => setSelectedCategory(category.name)}
                >
                  <CardContent className="p-6 text-center">
                    <div className="mb-4">
                      <category.icon className="w-8 h-8 mx-auto text-primary group-hover:scale-110 transition-transform" />
                    </div>
                    <h3 className="font-semibold mb-1">{category.name}</h3>
                    <p className="text-sm text-muted-foreground">{category.count} قالب</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Featured Templates */}
        {featuredTemplates && featuredTemplates.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mb-12"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center">
                <Star className="w-6 h-6 ml-2 text-yellow-500" />
                القوالب المميزة
              </h2>
              <Button variant="outline">عرض الكل</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredTemplates.slice(0, 4).map((template, index) => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 * index }}
                >
                  <Card className="group hover:shadow-xl transition-all overflow-hidden">
                    <div className="relative">
                      <img
                        src={template.thumbnail}
                        alt={template.title}
                        className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <Button
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleUseTemplate(template.id)}
                        >
                          <Play className="w-4 h-4 ml-1" />
                          استخدم القالب
                        </Button>
                      </div>
                      <div className="absolute top-2 right-2">
                        <Badge variant="secondary" className="bg-black/70 text-white">
                          <Star className="w-3 h-3 ml-1" />
                          مميز
                        </Badge>
                      </div>
                      <div className="absolute top-2 left-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="bg-black/70 hover:bg-black/90"
                          onClick={() => handleToggleLike(template.id)}
                        >
                          <Heart className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2 truncate">{template.title}</h3>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>{template.category}</span>
                        <div className="flex items-center space-x-2 rtl:space-x-reverse">
                          <Eye className="w-4 h-4" />
                          <span>{template.downloads}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Filters and Templates Grid */}
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4 bg-card rounded-lg border">
            <div className="flex flex-col sm:flex-row gap-4">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="جميع الفئات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">جميع الفئات</SelectItem>
                  {categories?.map((category) => (
                    <SelectItem key={category.name} value={category.name}>
                      {category.name} ({category.count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">الأكثر شعبية</SelectItem>
                  <SelectItem value="recent">الأحدث</SelectItem>
                  <SelectItem value="downloads">الأكثر تحميلاً</SelectItem>
                  <SelectItem value="likes">الأكثر إعجاباً</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant={showPremiumOnly ? "default" : "outline"}
                onClick={() => setShowPremiumOnly(!showPremiumOnly)}
              >
                <Crown className="w-4 h-4 ml-1" />
                مميز
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex border rounded-lg">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
              <span className="text-sm text-muted-foreground">
                {templates?.templates?.length || 0} قالب
              </span>
            </div>
          </div>

          {/* Templates Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="aspect-square bg-muted"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : templates?.templates?.length === 0 ? (
            <div className="text-center py-12">
              <FileImage className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">لا توجد قوالب</h3>
              <p className="text-muted-foreground mb-4">
                لم نجد قوالب تطابق البحث الحالي
              </p>
              <Button onClick={() => {
                setSearchQuery("");
                setSelectedCategory("");
                setShowPremiumOnly(false);
              }}>
                مسح المرشحات
              </Button>
            </div>
          ) : (
            <div className={viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
              : "space-y-4"
            }>
              {templates?.templates?.map((template, index) => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                >
                  {viewMode === "grid" ? (
                    <Card className="group hover:shadow-xl transition-all overflow-hidden">
                      <div className="relative">
                        <img
                          src={template.thumbnail}
                          alt={template.title}
                          className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity space-y-2">
                            <Button
                              className="w-full"
                              onClick={() => handleUseTemplate(template.id)}
                            >
                              <Play className="w-4 h-4 ml-1" />
                              استخدم القالب
                            </Button>
                            <div className="flex space-x-2 rtl:space-x-reverse">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleToggleLike(template.id)}
                              >
                                <Heart className="w-3 h-3" />
                              </Button>
                              <Button size="sm" variant="secondary">
                                <Share2 className="w-3 h-3" />
                              </Button>
                              <Button size="sm" variant="secondary">
                                <Bookmark className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                        {template.isPremium && (
                          <div className="absolute top-2 right-2">
                            <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500">
                              <Crown className="w-3 h-3 ml-1" />
                              مميز
                            </Badge>
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold mb-2 truncate">{template.title}</h3>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>{template.category}</span>
                          <div className="flex items-center space-x-3 rtl:space-x-reverse">
                            <div className="flex items-center space-x-1 rtl:space-x-reverse">
                              <Heart className="w-4 h-4" />
                              <span>{template._count?.templateLikes || 0}</span>
                            </div>
                            <div className="flex items-center space-x-1 rtl:space-x-reverse">
                              <Download className="w-4 h-4" />
                              <span>{template.downloads}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="group hover:shadow-lg transition-all">
                      <div className="flex">
                        <img
                          src={template.thumbnail}
                          alt={template.title}
                          className="w-32 h-32 object-cover rounded-r-lg"
                        />
                        <CardContent className="flex-1 p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-semibold text-lg">{template.title}</h3>
                              <p className="text-muted-foreground">{template.category}</p>
                            </div>
                            {template.isPremium && (
                              <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500">
                                <Crown className="w-3 h-3 ml-1" />
                                مميز
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 rtl:space-x-reverse text-sm text-muted-foreground">
                              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                                <Heart className="w-4 h-4" />
                                <span>{template._count?.templateLikes || 0}</span>
                              </div>
                              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                                <Download className="w-4 h-4" />
                                <span>{template.downloads}</span>
                              </div>
                            </div>

                            <div className="flex items-center space-x-2 rtl:space-x-reverse">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleToggleLike(template.id)}
                              >
                                <Heart className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleUseTemplate(template.id)}
                              >
                                <Play className="w-3 h-3 ml-1" />
                                استخدم
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </div>
                    </Card>
                  )}
                </motion.div>
              ))}
            </div>
          )}

          {/* Load More */}
          {templates?.templates && templates.templates.length > 0 && (
            <div className="text-center pt-8">
              <Button variant="outline" size="lg">
                تحميل المزيد
                <ArrowRight className="w-4 h-4 mr-2" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
