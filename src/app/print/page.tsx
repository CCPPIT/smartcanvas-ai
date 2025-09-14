"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Separator } from "~/components/ui/separator";
import { Navbar } from "~/components/navigation/navbar";
import { api } from "~/utils/api";
import { useToast } from "~/hooks/use-toast";
import {
  ShoppingCart,
  Package,
  Truck,
  CreditCard,
  MapPin,
  Phone,
  Mail,
  FileImage,
  Ruler,
  Palette,
  Star,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  Minus,
  Calculator,
  Download,
  Share2,
  Eye,
  Edit,
  Printer,
  Package2,
  Zap,
  Crown,
  RefreshCw,
} from "lucide-react";

export default function PrintPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectId = searchParams.get("project");
  const { toast } = useToast();

  // Form states
  const [selectedProject, setSelectedProject] = useState<string | null>(projectId);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [shippingAddress, setShippingAddress] = useState({
    fullName: "",
    company: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    zipCode: "",
    country: "SA",
    phone: "",
  });
  const [notes, setNotes] = useState("");

  // API queries
  const { data: projects } = api.project.getAll.useQuery({ limit: 50 });
  const { data: printingOptions } = api.order.getPrintingOptions.useQuery();
  const { data: orders } = api.order.getAll.useQuery({ limit: 10 });

  // Mutations
  const createOrder = api.order.create.useMutation({
    onSuccess: (order) => {
      toast({
        title: "تم إنشاء الطلب!",
        description: `رقم الطلب: ${order.orderNumber}`,
      });
      // Redirect to payment
      createPayment.mutate({
        orderId: order.id,
        successUrl: `${window.location.origin}/print?success=true`,
        cancelUrl: `${window.location.origin}/print?canceled=true`,
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ في إنشاء الطلب",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createPayment = api.order.createPayment.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
  });

  const addToOrder = (item: any) => {
    const existingItem = orderItems.find(i =>
      i.type === item.type &&
      i.size === item.size &&
      i.material === item.material
    );

    if (existingItem) {
      setOrderItems(prev => prev.map(i =>
        i === existingItem
          ? { ...i, quantity: i.quantity + 1 }
          : i
      ));
    } else {
      setOrderItems(prev => [...prev, { ...item, quantity: 1 }]);
    }

    toast({
      title: "تم الإضافة!",
      description: "تم إضافة العنصر إلى الطلب",
    });
  };

  const updateQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      setOrderItems(prev => prev.filter((_, i) => i !== index));
    } else {
      setOrderItems(prev => prev.map((item, i) =>
        i === index ? { ...item, quantity } : item
      ));
    }
  };

  const calculateTotal = () => {
    const subtotal = orderItems.reduce((sum, item) =>
      sum + (item.price * item.quantity), 0
    );
    const shipping = 15.00;
    const tax = subtotal * 0.08;
    return {
      subtotal,
      shipping,
      tax,
      total: subtotal + shipping + tax,
    };
  };

  const handleCreateOrder = () => {
    if (!selectedProject) {
      toast({
        title: "اختر مشروع",
        description: "يرجى اختيار المشروع المراد طباعته",
        variant: "destructive",
      });
      return;
    }

    if (orderItems.length === 0) {
      toast({
        title: "السلة فارغة",
        description: "يرجى إضافة عناصر للطلب",
        variant: "destructive",
      });
      return;
    }

    if (!shippingAddress.fullName || !shippingAddress.address1) {
      toast({
        title: "معلومات ناقصة",
        description: "يرجى ملء عنوان الشحن",
        variant: "destructive",
      });
      return;
    }

    createOrder.mutate({
      projectId: selectedProject,
      items: orderItems,
      shippingAddress,
      notes,
    });
  };

  if (!session) {
    router.push("/auth/signin");
    return null;
  }

  const totals = calculateTotal();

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
              <h1 className="text-3xl font-bold">خدمات الطباعة الاحترافية</h1>
              <p className="text-muted-foreground">
                اطبع تصاميمك بجودة عالية وتوصيل سريع
              </p>
            </div>

            <Badge variant="secondary" className="flex items-center">
              <Package className="w-4 h-4 ml-1" />
              {orders?.orders?.length || 0} طلب سابق
            </Badge>
          </div>

          <Tabs defaultValue="print" className="space-y-8">
            <TabsList className="grid w-full lg:w-auto grid-cols-3">
              <TabsTrigger value="print" className="flex items-center">
                <Printer className="w-4 h-4 ml-1" />
                طلب جديد
              </TabsTrigger>
              <TabsTrigger value="orders" className="flex items-center">
                <Package2 className="w-4 h-4 ml-1" />
                طلباتي
              </TabsTrigger>
              <TabsTrigger value="templates" className="flex items-center">
                <FileImage className="w-4 h-4 ml-1" />
                نماذج جاهزة
              </TabsTrigger>
            </TabsList>

            {/* New Order Tab */}
            <TabsContent value="print" className="space-y-8">
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Column - Product Selection */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Project Selection */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <FileImage className="w-5 h-5 ml-2" />
                        اختر المشروع
                      </CardTitle>
                      <CardDescription>
                        اختر التصميم المراد طباعته
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {projects?.projects && projects.projects.length > 0 ? (
                        <div className="grid md:grid-cols-2 gap-4">
                          {projects.projects.slice(0, 6).map((project) => (
                            <Card
                              key={project.id}
                              className={`cursor-pointer transition-all ${
                                selectedProject === project.id
                                  ? "border-primary bg-primary/5"
                                  : "hover:shadow-md"
                              }`}
                              onClick={() => setSelectedProject(project.id)}
                            >
                              <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-t-lg flex items-center justify-center">
                                {project.thumbnail ? (
                                  <img
                                    src={project.thumbnail}
                                    alt={project.title}
                                    className="w-full h-full object-cover rounded-t-lg"
                                  />
                                ) : (
                                  <Palette className="h-8 w-8 text-muted-foreground" />
                                )}
                              </div>
                              <CardContent className="p-4">
                                <h3 className="font-semibold truncate">{project.title}</h3>
                                <p className="text-sm text-muted-foreground">
                                  {project.width} × {project.height} px
                                </p>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <FileImage className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">لا توجد مشاريع</h3>
                          <p className="text-muted-foreground mb-4">
                            أنشئ مشروعاً أولاً لتتمكن من طباعته
                          </p>
                          <Button asChild>
                            <a href="/editor">
                              <Plus className="w-4 h-4 ml-1" />
                              إنشاء مشروع جديد
                            </a>
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Print Options */}
                  {printingOptions && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Printer className="w-5 h-5 ml-2" />
                          خيارات الطباعة
                        </CardTitle>
                        <CardDescription>
                          اختر نوع المنتج والمواصفات
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-2 gap-6">
                          {printingOptions.types.map((type) => (
                            <Card key={type.id} className="border-2 hover:border-primary/50 transition-colors">
                              <CardContent className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                  <h3 className="font-semibold text-lg">{type.name}</h3>
                                  <Badge variant="secondary">
                                    من ${type.basePrice}
                                  </Badge>
                                </div>

                                <div className="space-y-4">
                                  <div>
                                    <Label className="text-sm font-medium">الأحجام</Label>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                      {type.sizes.map((size) => (
                                        <Badge key={size} variant="outline">
                                          {size}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>

                                  <div>
                                    <Label className="text-sm font-medium">المواد</Label>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                      {type.materials.map((material) => (
                                        <Badge key={material} variant="outline">
                                          {material}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                <Button
                                  className="w-full mt-4"
                                  onClick={() => addToOrder({
                                    type: type.id,
                                    name: type.name,
                                    size: type.sizes[0],
                                    material: type.materials[0],
                                    price: type.basePrice,
                                  })}
                                  disabled={!selectedProject}
                                >
                                  <Plus className="w-4 h-4 ml-1" />
                                  إضافة للطلب
                                </Button>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Shipping Address */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <MapPin className="w-5 h-5 ml-2" />
                        عنوان الشحن
                      </CardTitle>
                      <CardDescription>
                        أدخل عنوان التوصيل
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="fullName">الاسم الكامل</Label>
                          <Input
                            id="fullName"
                            value={shippingAddress.fullName}
                            onChange={(e) => setShippingAddress(prev => ({
                              ...prev, fullName: e.target.value
                            }))}
                            placeholder="الاسم الكامل"
                          />
                        </div>
                        <div>
                          <Label htmlFor="phone">رقم الهاتف</Label>
                          <Input
                            id="phone"
                            value={shippingAddress.phone}
                            onChange={(e) => setShippingAddress(prev => ({
                              ...prev, phone: e.target.value
                            }))}
                            placeholder="+966"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="address1">العنوان</Label>
                        <Input
                          id="address1"
                          value={shippingAddress.address1}
                          onChange={(e) => setShippingAddress(prev => ({
                            ...prev, address1: e.target.value
                          }))}
                          placeholder="الشارع والحي"
                        />
                      </div>

                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="city">المدينة</Label>
                          <Input
                            id="city"
                            value={shippingAddress.city}
                            onChange={(e) => setShippingAddress(prev => ({
                              ...prev, city: e.target.value
                            }))}
                            placeholder="الرياض"
                          />
                        </div>
                        <div>
                          <Label htmlFor="state">المنطقة</Label>
                          <Input
                            id="state"
                            value={shippingAddress.state}
                            onChange={(e) => setShippingAddress(prev => ({
                              ...prev, state: e.target.value
                            }))}
                            placeholder="منطقة الرياض"
                          />
                        </div>
                        <div>
                          <Label htmlFor="zipCode">الرمز البريدي</Label>
                          <Input
                            id="zipCode"
                            value={shippingAddress.zipCode}
                            onChange={(e) => setShippingAddress(prev => ({
                              ...prev, zipCode: e.target.value
                            }))}
                            placeholder="12345"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="notes">ملاحظات إضافية</Label>
                        <Textarea
                          id="notes"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="أي تعليمات خاصة للطباعة أو التوصيل..."
                          rows={3}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Right Column - Order Summary */}
                <div className="space-y-6">
                  <Card className="sticky top-4">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <ShoppingCart className="w-5 h-5 ml-2" />
                        ملخص الطلب
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {orderItems.length === 0 ? (
                        <div className="text-center py-8">
                          <ShoppingCart className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-muted-foreground">السلة فارغة</p>
                        </div>
                      ) : (
                        <>
                          <div className="space-y-3">
                            {orderItems.map((item, index) => (
                              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                                <div className="flex-1">
                                  <h4 className="font-medium">{item.name}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {item.size} - {item.material}
                                  </p>
                                </div>
                                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => updateQuantity(index, item.quantity - 1)}
                                  >
                                    <Minus className="w-3 h-3" />
                                  </Button>
                                  <span className="w-8 text-center">{item.quantity}</span>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => updateQuantity(index, item.quantity + 1)}
                                  >
                                    <Plus className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>

                          <Separator />

                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span>المجموع الفرعي</span>
                              <span>${totals.subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>الشحن</span>
                              <span>${totals.shipping.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>الضريبة</span>
                              <span>${totals.tax.toFixed(2)}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between font-semibold text-lg">
                              <span>المجموع الكلي</span>
                              <span>${totals.total.toFixed(2)}</span>
                            </div>
                          </div>

                          <Button
                            className="w-full"
                            onClick={handleCreateOrder}
                            disabled={createOrder.isLoading || !selectedProject}
                          >
                            {createOrder.isLoading ? (
                              <RefreshCw className="w-4 h-4 animate-spin ml-1" />
                            ) : (
                              <CreditCard className="w-4 h-4 ml-1" />
                            )}
                            إتمام الطلب والدفع
                          </Button>
                        </>
                      )}
                    </CardContent>
                  </Card>

                  {/* Shipping Options */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Truck className="w-5 h-5 ml-2" />
                        خيارات الشحن
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {printingOptions?.shippingOptions.map((option) => (
                          <div key={option.name} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <div className="font-medium">{option.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {option.days} أيام عمل
                              </div>
                            </div>
                            <div className="text-lg font-semibold">
                              ${option.price}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* My Orders Tab */}
            <TabsContent value="orders" className="space-y-6">
              {orders?.orders && orders.orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.orders.map((order) => (
                    <Card key={order.id}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-lg">
                              طلب #{order.orderNumber}
                            </h3>
                            <p className="text-muted-foreground">
                              {new Date(order.orderDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                          <Badge variant={
                            order.status === "DELIVERED" ? "default" :
                            order.status === "SHIPPED" ? "secondary" :
                            order.status === "PROCESSING" ? "secondary" :
                            order.status === "CANCELLED" ? "destructive" :
                            "outline"
                          }>
                            {order.status === "PENDING" ? "في الانتظار" :
                             order.status === "PROCESSING" ? "قيد المعالجة" :
                             order.status === "PRINTING" ? "قيد الطباعة" :
                             order.status === "SHIPPED" ? "تم الشحن" :
                             order.status === "DELIVERED" ? "تم التوصيل" :
                             "ملغي"}
                          </Badge>
                        </div>

                        <div className="grid md:grid-cols-3 gap-4 mb-4">
                          <div>
                            <Label className="text-sm font-medium">المجموع</Label>
                            <div className="text-lg font-semibold">
                              ${order.total.toString()}
                            </div>
                          </div>
                          <div>
                            <Label className="text-sm font-medium">حالة الدفع</Label>
                            <div className={
                              order.paymentStatus === "PAID" ? "text-green-600" :
                              order.paymentStatus === "FAILED" ? "text-red-600" :
                              "text-yellow-600"
                            }>
                              {order.paymentStatus === "PAID" ? "مدفوع" :
                               order.paymentStatus === "FAILED" ? "فشل" :
                               order.paymentStatus === "REFUNDED" ? "مسترد" :
                               "في الانتظار"}
                            </div>
                          </div>
                          <div>
                            <Label className="text-sm font-medium">التتبع</Label>
                            <div className="text-sm">
                              {order.trackingNumber || "سيتم إرساله قريباً"}
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-3 h-3 ml-1" />
                            عرض التفاصيل
                          </Button>
                          {order.status === "DELIVERED" && (
                            <Button variant="outline" size="sm">
                              <Star className="w-3 h-3 ml-1" />
                              تقييم الخدمة
                            </Button>
                          )}
                          {order.status === "PENDING" && (
                            <Button variant="destructive" size="sm">
                              إلغاء الطلب
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">لا توجد طلبات</h3>
                    <p className="text-muted-foreground mb-4">
                      لم تقم بأي طلبات طباعة بعد
                    </p>
                    <Button>
                      <Printer className="w-4 h-4 ml-1" />
                      اطلب طباعة أول تصميم
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Templates Tab */}
            <TabsContent value="templates">
              <Card>
                <CardContent className="p-12 text-center">
                  <FileImage className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">نماذج الطباعة الجاهزة</h3>
                  <p className="text-muted-foreground mb-4">
                    استخدم النماذج الجاهزة للطباعة المباشرة
                  </p>
                  <Button>
                    <Zap className="w-4 h-4 ml-1" />
                    تصفح النماذج
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
