// صفحة قاعدة الأدوية
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Pill, Search, X } from 'lucide-react';
import { getAllMedications, createMedication } from '@/db/api';
import type { Medication } from '@/types';
import { toast } from 'sonner';

export default function MedicationsPage() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [filteredMeds, setFilteredMeds] = useState<Medication[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    warnings: ''
  });
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [newIngredient, setNewIngredient] = useState('');

  useEffect(() => {
    loadMedications();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = medications.filter(med =>
        med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        med.active_ingredients.some(ing => ing.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredMeds(filtered);
    } else {
      setFilteredMeds(medications);
    }
  }, [searchQuery, medications]);

  const loadMedications = async () => {
    const data = await getAllMedications();
    setMedications(data);
    setFilteredMeds(data);
  };

  const addIngredient = () => {
    if (newIngredient.trim() && !ingredients.includes(newIngredient.trim())) {
      setIngredients([...ingredients, newIngredient.trim()]);
      setNewIngredient('');
    }
  };

  const removeIngredient = (ingredient: string) => {
    setIngredients(ingredients.filter(i => i !== ingredient));
  };

  const handleSubmit = async () => {
    if (!formData.name || ingredients.length === 0) {
      toast.error('يرجى إدخال اسم الدواء والمواد الفعالة');
      return;
    }

    const medication: Partial<Medication> = {
      name: formData.name,
      active_ingredients: ingredients,
      description: formData.description || null,
      warnings: formData.warnings || null
    };

    const result = await createMedication(medication);
    if (result) {
      toast.success('تم إضافة الدواء بنجاح');
      setDialogOpen(false);
      setFormData({ name: '', description: '', warnings: '' });
      setIngredients([]);
      loadMedications();
    } else {
      toast.error('فشل إضافة الدواء');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">قاعدة الأدوية</h1>
          <p className="text-muted-foreground">إدارة قاعدة بيانات الأدوية</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="ml-2 h-4 w-4" />
              إضافة دواء
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة دواء جديد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم الدواء *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="أدخل اسم الدواء"
                />
              </div>

              <div className="space-y-2">
                <Label>المواد الفعالة *</Label>
                <div className="flex gap-2">
                  <Input
                    value={newIngredient}
                    onChange={(e) => setNewIngredient(e.target.value)}
                    placeholder="أضف مادة فعالة"
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addIngredient())}
                  />
                  <Button type="button" onClick={addIngredient}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {ingredients.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {ingredients.map((ing, idx) => (
                      <Badge key={idx} variant="secondary" className="gap-1">
                        {ing}
                        <button type="button" onClick={() => removeIngredient(ing)}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="وصف الدواء..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>التحذيرات</Label>
                <Textarea
                  value={formData.warnings}
                  onChange={(e) => setFormData({ ...formData, warnings: e.target.value })}
                  placeholder="تحذيرات الاستخدام..."
                  rows={3}
                />
              </div>

              <Button onClick={handleSubmit} className="w-full">
                حفظ الدواء
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="البحث عن دواء أو مادة فعالة..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pr-10"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredMeds.map((medication) => (
          <Card key={medication.id}>
            <CardHeader>
              <div className="flex items-start gap-3">
                <Pill className="h-5 w-5 text-primary mt-0.5" />
                <div className="flex-1">
                  <CardTitle className="text-lg">{medication.name}</CardTitle>
                  {medication.description && (
                    <p className="text-sm text-muted-foreground mt-1">{medication.description}</p>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium mb-2">المواد الفعالة:</p>
                <div className="flex flex-wrap gap-1">
                  {medication.active_ingredients.map((ing, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {ing}
                    </Badge>
                  ))}
                </div>
              </div>
              {medication.warnings && (
                <div className="pt-2 border-t border-border">
                  <p className="text-xs text-destructive">{medication.warnings}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
