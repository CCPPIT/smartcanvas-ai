"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Input } from "~/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Navbar } from "~/components/navigation/navbar";
import { api } from "~/utils/api";
import {
  Plus,
  Search,
  Filter,
  Grid3X3,
  List,
  Clock,
  Star,
  Eye,
  MoreHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  FileImage,
  Palette,
  Brain,
  Crown,
  Download,
  Share2,
  Edit,
  Trash2,
} from "lucide-react";

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [activeTab, setActiveTab] = useState("projects");

  // API calls
  const { data: projects, isLoading: projectsLoading } = api.project.getAll.useQuery({
    limit: 12,
  });

  const { data: templates, isLoading: templatesLoading } = api.template.getFeatured.useQuery();

  const { data: userProfile } = api.user.getProfile.useQuery();

  const { data: usageStats } = api.user.getUsageStats.useQuery();

  const stats = [
    {
      title: "مشاريعي",
      value: usageStats?.projects || 0,
      icon: FileImage,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "إنشاءات الذكاء الاصطناعي",
      value: usageStats?.aiGenerations || 0,
      icon: Brain,
      color: "text-purple-600",
      bg: "bg-purple-50 dark:bg-purple-950",
    },
    {
      title: "التخزين المستخدم",
      value: `${usageStats?.storageUsed || 0} MB`,
      icon: Download,
      color: "text-green-600",
      bg: "bg-green-50 dark:bg-green-950",
    },
    {
      title: "التعاونات",
      value: "5",
      icon: Users,
      color: "text-orange-600",
      bg: "bg-orange-50 dark:bg-orange-950",
    },
  ];

  const quickActions = [
    {
      title: "تصميم فارغ",
      description: "ابدأ من الصفر",
      icon: Plus,
      href: "/editor",
      color: "bg-primary text-primary-foreground",
    },
    {
      title: "مساعد الذكاء الاصطناعي",
      description: "أنشئ تصميم بالوصف",
      icon: Sparkles,
      href: "/editor?ai=true",
      color: "bg-gradient-to-r from-purple-500 to-pink-500 text-white",
    },
    {
      title: "استخدم قالب",
      description: "من مكتبة القوالب",
      icon: Grid3X3,
      href: "/templates",
      color: "bg-gradient-to-r from-blue-500 to-cyan-500 text-white",
    },
    {
      title: "شعار بالذكاء الاصطناعي",
      description: "صمم شعار احترافي",
      icon: Crown,
      href: "/editor?type=logo",
      color: "bg-gradient-to-r from-yellow-500 to-orange-500 text-white",
    },
  ];

  if (!session) {
    router.push("/auth/signin");
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
                مرحباً، {userProfile?.firstName || session.user?.name}! 👋
              </h1>
              <p className="text-xl text-muted-foreground">
                ماذا ستصمم اليوم؟
              </p>
            </div>

            {userProfile?.subscriptions?.[0] && (
              <Badge variant="secondary" className="mt-4 lg:mt-0">
                <Crown className="w-4 h-4 ml-1" />
                {userProfile.subscriptions[0].plan.name}
              </Badge>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {stat.title}
                        </p>
                        <p className="text-2xl font-bold">{stat.value}</p>
                      </div>
                      <div className={`p-3 rounded-full ${stat.bg}`}>
                        <stat.icon className={`h-6 w-6 ${stat.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
                  <Link href={action.href}>
                    <CardContent className="p-6">
                      <div className={`w-12 h-12 rounded-lg ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                        <action.icon className="h-6 w-6" />
                      </div>
                      <h3 className="font-semibold mb-1">{action.title}</h3>
                      <p className="text-sm text-muted-foreground">{action.description}</p>
                    </CardContent>
                  </Link>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Tabs defaultValue="projects" className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <TabsList className="grid w-full lg:w-auto grid-cols-3">
                <TabsTrigger value="projects">مشاريعي</TabsTrigger>
                <TabsTrigger value="templates">القوالب</TabsTrigger>
                <TabsTrigger value="recent">الأخيرة</TabsTrigger>
              </TabsList>

              <div className="flex items-center space-x-4 rtl:space-x-reverse mt-4 lg:mt-0">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="البحث في المشاريع..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-10 w-64"
                  />
                </div>

                <div className="flex items-center border rounded-lg">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <TabsContent value="projects" className="space-y-6">
              {projectsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <div className="aspect-video bg-muted"></div>
                      <CardContent className="p-4">
                        <div className="h-4 bg-muted rounded mb-2"></div>
                        <div className="h-3 bg-muted rounded w-2/3"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : projects?.projects?.length === 0 ? (
                <div className="text-center py-12">
                  <FileImage className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">لا توجد مشاريع بعد</h3>
                  <p className="text-muted-foreground mb-4">
                    ابدأ أول مشروع لك واكتشف قوة SmartCanvas AI
                  </p>
                  <Button asChild>
                    <Link href="/editor">
                      <Plus className="h-4 w-4 ml-2" />
                      إنشاء مشروع جديد
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className={viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                  : "space-y-4"
                }>
                  {projects?.projects?.map((project, index) => (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <Card className="group hover:shadow-lg transition-all">
                        <div className="relative">
                          <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-t-lg flex items-center justify-center">
                            {project.thumbnail ? (
                              <img
                                src={project.thumbnail}
                                alt={project.title}
                                className="w-full h-full object-cover rounded-t-lg"
                              />
                            ) : (
                              <Palette className="h-12 w-12 text-muted-foreground" />
                            )}
                          </div>

                          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button size="sm" variant="secondary">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold truncate">{project.title}</h3>
                            <Badge variant={project.status === "PUBLISHED" ? "default" : "secondary"}>
                              {project.status === "PUBLISHED" ? "منشور" : "مسودة"}
                            </Badge>
                          </div>

                          {project.description && (
                            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                              {project.description}
                            </p>
                          )}

                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <div className="flex items-center space-x-4 rtl:space-x-reverse">
                              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                                <Eye className="h-4 w-4" />
                                <span>{project.likes?.length || 0}</span>
                              </div>
                              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                                <Star className="h-4 w-4" />
                                <span>{project.comments?.length || 0}</span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-1 rtl:space-x-reverse">
                              <Clock className="h-4 w-4" />
                              <span>{new Date(project.updatedAt).toLocaleDateString('ar-SA')}</span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 rtl:space-x-reverse mt-4">
                            <Button size="sm" asChild>
                              <Link href={`/editor/${project.id}`}>
                                <Edit className="h-4 w-4 ml-1" />
                                تحرير
                              </Link>
                            </Button>
                            <Button size="sm" variant="outline">
                              <Share2 className="h-4 w-4 ml-1" />
                              مشاركة
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="templates">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {templates?.map((template, index) => (
                  <motion.div
                    key={template.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <Card className="group hover:shadow-lg transition-all cursor-pointer">
                      <div className="relative">
                        <img
                          src={template.thumbnail}
                          alt={template.title}
                          className="w-full aspect-square object-cover rounded-t-lg"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-t-lg flex items-center justify-center">
                          <Button className="opacity-0 group-hover:opacity-100 transition-opacity">
                            استخدم القالب
                          </Button>
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold mb-2">{template.title}</h3>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>{template.category}</span>
                          <div className="flex items-center space-x-1 rtl:space-x-reverse">
                            <Download className="h-4 w-4" />
                            <span>{template.downloads}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="recent">
              <div className="text-center py-12">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">المشاريع الأخيرة</h3>
                <p className="text-muted-foreground">
                  ستظهر هنا المشاريع التي عملت عليها مؤخراً
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
