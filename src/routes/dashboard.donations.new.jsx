import { useNavigate } from "react-router-dom";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ChefHat,
  ImagePlus,
  Loader2,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { UrgencyBadge } from "@/components/common/UrgencyBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { donationStore } from "@/services/donationStore";
import { buildAnalysis, identifyFood } from "@/services/aiService";
import { CITY_CENTER } from "@/services/mockData";
import { STORAGE_METHODS } from "@/constants";
import { relativeTime } from "@/utils/format";
import { cn } from "@/lib/utils";

function validateDonationForm(form) {
  const errors = {};

  if (!form.foodName || !form.foodName.trim()) {
    errors.foodName = "Food name is required";
  } else if (form.foodName.trim().length < 3) {
    errors.foodName = "Food name must be at least 3 characters";
  }

  if (!form.category) {
    errors.category = "Please select a food category";
  }

  if (
    form.quantity === undefined ||
    form.quantity === null ||
    String(form.quantity).trim() === ""
  ) {
    errors.quantity = "Quantity is required";
  } else {
    const qty = Number(form.quantity);
    if (isNaN(qty) || !Number.isInteger(qty) || qty < 1) {
      errors.quantity = "Must be a positive integer (at least 1 serving)";
    } else if (qty > 10000) {
      errors.quantity = "Quantity cannot exceed 10,000 servings";
    }
  }

  if (!form.storage) {
    errors.storage = "Please select a storage method";
  }

  if (!form.preparedAt) {
    errors.preparedAt = "Preparation date & time is required";
  } else {
    const prepDate = new Date(form.preparedAt);
    if (isNaN(prepDate.getTime())) {
      errors.preparedAt = "Invalid preparation date/time";
    } else if (prepDate.getTime() > Date.now() + 3600 * 1000) {
      errors.preparedAt = "Preparation time cannot be set in the future";
    }
  }

  if (!form.pickupDeadline) {
    errors.pickupDeadline = "Pickup deadline date & time is required";
  } else {
    const deadlineDate = new Date(form.pickupDeadline);
    if (isNaN(deadlineDate.getTime())) {
      errors.pickupDeadline = "Invalid pickup deadline date/time";
    } else if (form.preparedAt) {
      const prepDate = new Date(form.preparedAt);
      if (!isNaN(prepDate.getTime())) {
        if (deadlineDate.getTime() <= prepDate.getTime()) {
          errors.pickupDeadline = "Pickup deadline must be after preparation time";
        } else if (deadlineDate.getTime() - prepDate.getTime() < 15 * 60 * 1000) {
          errors.pickupDeadline =
            "Pickup deadline must be at least 15 minutes after preparation time";
        }
      }
    }
  }

  if (!form.address || !form.address.trim()) {
    errors.address = "Pickup address is required";
  } else if (form.address.trim().length < 5) {
    errors.address = "Pickup address must be at least 5 characters";
  }

  return errors;
}

export default function NewDonationPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const formRef = useRef(null);
  const [image, setImage] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const [form, setForm] = useState({
    foodName: "",
    category: "",
    quantity: 60,
    storage: "hot_hold",
    preparedAt: nowLocal(),
    pickupDeadline: futureLocal(4),
    address: "MG Road, Bengaluru",
  });

  const [touched, setTouched] = useState({
    foodName: false,
    category: false,
    quantity: false,
    storage: false,
    preparedAt: false,
    pickupDeadline: false,
    address: false,
  });

  function markTouched(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function updateField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (!touched[field]) {
      setTouched((prev) => ({ ...prev, [field]: true }));
    }
  }

  const errors = useMemo(() => validateDonationForm(form), [form]);
  const isValid = Object.keys(errors).length === 0;

  function pickImage(file) {
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  }

  async function runAI() {
    setAiLoading(true);
    setAiResult(null);
    const res = await identifyFood(image);
    setAiResult(res);
    setForm((f) => ({ ...f, foodName: res.foodName, category: res.category }));
    setTouched((prev) => ({ ...prev, foodName: true, category: true }));
    setAiLoading(false);
    toast.info(`AI identified: ${res.foodName}`, {
      description: `Category set to ${res.category} with ${Math.round(res.confidence * 100)}% confidence`,
    });
  }

  const analysis = useMemo(() => {
    if (!form.foodName || !form.category || !isValid) return null;
    return buildAnalysis({
      category: form.category,
      storage: form.storage,
      preparedAt: new Date(form.preparedAt).toISOString(),
      quantityServings: form.quantity,
      distanceKm: 3.2,
      foodName: form.foodName,
      confidence: aiResult?.confidence ?? 0.92,
    });
  }, [form, aiResult, isValid]);

  function submit(e) {
    e.preventDefault();
    setFormSubmitted(true);

    // Mark all fields as touched
    setTouched({
      foodName: true,
      category: true,
      quantity: true,
      storage: true,
      preparedAt: true,
      pickupDeadline: true,
      address: true,
    });

    const currentErrors = validateDonationForm(form);
    const errorKeys = Object.keys(currentErrors);

    if (errorKeys.length > 0) {
      toast.error("Form validation failed", {
        description: `Please fix the ${errorKeys.length} error${errorKeys.length > 1 ? "s" : ""} highlighted below.`,
      });
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (!analysis) {
      toast.error("Could not generate AI safety analysis", {
        description: "Please check that all fields are filled out correctly.",
      });
      return;
    }

    const id = `d_${Date.now()}`;
    const donation = {
      id,
      donorId: user?.id ?? "restaurant_demo",
      donorName: user?.organization ?? user?.name ?? "Your kitchen",
      imageUrl: image ?? void 0,
      foodName: form.foodName,
      category: form.category,
      quantityServings: form.quantity,
      storageMethod: form.storage,
      preparedAt: new Date(form.preparedAt).toISOString(),
      pickupDeadline: new Date(form.pickupDeadline).toISOString(),
      address: form.address,
      lat: CITY_CENTER.lat + (Math.random() - 0.5) * 0.04,
      lng: CITY_CENTER.lng + (Math.random() - 0.5) * 0.04,
      status: "pending",
      ai: analysis,
      createdAt: new Date().toISOString(),
      timeline: [
        {
          at: new Date().toISOString(),
          label: "Donation created",
          by: user?.name,
        },
      ],
    };

    donationStore.add(donation);
    toast.success("Donation logged successfully", {
      description: "Nearby NGOs are being notified.",
    });
    navigate(`/dashboard/donations/${id}`);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Log surplus donation"
        description="Snap a photo — the AI names the dish, estimates the rescue window, and scores urgency."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <form
          ref={formRef}
          onSubmit={submit}
          noValidate
          className="card-elevated space-y-6 p-6 lg:col-span-3"
        >
          {/* Form Validation Summary Banner */}
          {formSubmitted && !isValid && (
            <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-destructive">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="text-sm">
                <div className="font-semibold">Submission blocked by validation errors</div>
                <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs opacity-90">
                  {Object.values(errors).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Image */}
          <div>
            <Label>Food image (Optional)</Label>
            <div
              className="mt-2 flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors hover:border-primary/50 hover:bg-primary-soft/40"
              onClick={() => fileRef.current?.click()}
            >
              {image ? (
                <img src={image} alt="food" className="h-full w-full object-cover" />
              ) : (
                <div className="text-center">
                  <ImagePlus className="mx-auto h-8 w-8 text-muted-foreground" />
                  <div className="mt-2 text-sm font-medium">Click to upload photo</div>
                  <div className="text-xs text-muted-foreground">JPG or PNG, up to 10 MB</div>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) pickImage(f);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={runAI}
              disabled={aiLoading}
            >
              {aiLoading ? (
                <>
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  Analyzing…
                </>
              ) : (
                <>
                  <Sparkles className="mr-1.5 h-4 w-4" /> Run AI identification
                </>
              )}
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Food Name */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="food" className="flex items-center gap-1">
                  Food name <span className="text-destructive">*</span>
                </Label>
                {touched.foodName && !errors.foodName && form.foodName && (
                  <span className="flex items-center gap-0.5 text-xs text-emerald-600 font-medium dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                  </span>
                )}
              </div>
              <Input
                id="food"
                required
                placeholder="e.g. Paneer Butter Masala"
                value={form.foodName}
                onChange={(e) => updateField("foodName", e.target.value)}
                onBlur={() => markTouched("foodName")}
                aria-invalid={touched.foodName && !!errors.foodName}
                className={cn(
                  touched.foodName &&
                    errors.foodName &&
                    "border-destructive focus-visible:ring-destructive/30",
                )}
              />
              {touched.foodName && errors.foodName && (
                <p className="flex items-center gap-1 text-xs text-destructive font-medium mt-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.foodName}
                </p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-1">
                  Category <span className="text-destructive">*</span>
                </Label>
                {touched.category && !errors.category && form.category && (
                  <span className="flex items-center gap-0.5 text-xs text-emerald-600 font-medium dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                  </span>
                )}
              </div>
              <Select value={form.category} onValueChange={(v) => updateField("category", v)}>
                <SelectTrigger
                  onBlur={() => markTouched("category")}
                  aria-invalid={touched.category && !!errors.category}
                  className={cn(
                    touched.category &&
                      errors.category &&
                      "border-destructive focus:ring-destructive/30",
                  )}
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {[
                    "Cooked Curry",
                    "Rice & Grains",
                    "Bakery",
                    "Dairy",
                    "Fresh Produce",
                    "Packaged",
                    "Beverages",
                    "Desserts",
                  ].map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {touched.category && errors.category && (
                <p className="flex items-center gap-1 text-xs text-destructive font-medium mt-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.category}
                </p>
              )}
            </div>

            {/* Quantity */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="qty" className="flex items-center gap-1">
                  Quantity (servings) <span className="text-destructive">*</span>
                </Label>
                {touched.quantity && !errors.quantity && (
                  <span className="flex items-center gap-0.5 text-xs text-emerald-600 font-medium dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                  </span>
                )}
              </div>
              <Input
                id="qty"
                type="number"
                min={1}
                max={10000}
                value={form.quantity}
                onChange={(e) =>
                  updateField("quantity", e.target.value === "" ? "" : Number(e.target.value))
                }
                onBlur={() => markTouched("quantity")}
                aria-invalid={touched.quantity && !!errors.quantity}
                className={cn(
                  touched.quantity &&
                    errors.quantity &&
                    "border-destructive focus-visible:ring-destructive/30",
                )}
              />
              {touched.quantity && errors.quantity && (
                <p className="flex items-center gap-1 text-xs text-destructive font-medium mt-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.quantity}
                </p>
              )}
            </div>

            {/* Storage method */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-1">
                  Storage method <span className="text-destructive">*</span>
                </Label>
                {touched.storage && !errors.storage && (
                  <span className="flex items-center gap-0.5 text-xs text-emerald-600 font-medium dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                  </span>
                )}
              </div>
              <Select value={form.storage} onValueChange={(v) => updateField("storage", v)}>
                <SelectTrigger
                  onBlur={() => markTouched("storage")}
                  aria-invalid={touched.storage && !!errors.storage}
                  className={cn(
                    touched.storage &&
                      errors.storage &&
                      "border-destructive focus:ring-destructive/30",
                  )}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STORAGE_METHODS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {touched.storage && errors.storage && (
                <p className="flex items-center gap-1 text-xs text-destructive font-medium mt-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.storage}
                </p>
              )}
            </div>

            {/* Prepared At */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="prep" className="flex items-center gap-1">
                  Prepared at <span className="text-destructive">*</span>
                </Label>
                {touched.preparedAt && !errors.preparedAt && (
                  <span className="flex items-center gap-0.5 text-xs text-emerald-600 font-medium dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                  </span>
                )}
              </div>
              <Input
                id="prep"
                type="datetime-local"
                value={form.preparedAt}
                onChange={(e) => updateField("preparedAt", e.target.value)}
                onBlur={() => markTouched("preparedAt")}
                aria-invalid={touched.preparedAt && !!errors.preparedAt}
                className={cn(
                  touched.preparedAt &&
                    errors.preparedAt &&
                    "border-destructive focus-visible:ring-destructive/30",
                )}
              />
              {touched.preparedAt && errors.preparedAt && (
                <p className="flex items-center gap-1 text-xs text-destructive font-medium mt-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.preparedAt}
                </p>
              )}
            </div>

            {/* Pickup Deadline */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="deadline" className="flex items-center gap-1">
                  Pickup deadline <span className="text-destructive">*</span>
                </Label>
                {touched.pickupDeadline && !errors.pickupDeadline && (
                  <span className="flex items-center gap-0.5 text-xs text-emerald-600 font-medium dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                  </span>
                )}
              </div>
              <Input
                id="deadline"
                type="datetime-local"
                value={form.pickupDeadline}
                onChange={(e) => updateField("pickupDeadline", e.target.value)}
                onBlur={() => markTouched("pickupDeadline")}
                aria-invalid={touched.pickupDeadline && !!errors.pickupDeadline}
                className={cn(
                  touched.pickupDeadline &&
                    errors.pickupDeadline &&
                    "border-destructive focus-visible:ring-destructive/30",
                )}
              />
              {touched.pickupDeadline && errors.pickupDeadline && (
                <p className="flex items-center gap-1 text-xs text-destructive font-medium mt-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.pickupDeadline}
                </p>
              )}
            </div>

            {/* Pickup Address */}
            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="addr" className="flex items-center gap-1">
                  Pickup address <span className="text-destructive">*</span>
                </Label>
                {touched.address && !errors.address && (
                  <span className="flex items-center gap-0.5 text-xs text-emerald-600 font-medium dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                  </span>
                )}
              </div>
              <Textarea
                id="addr"
                rows={2}
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
                onBlur={() => markTouched("address")}
                aria-invalid={touched.address && !!errors.address}
                className={cn(
                  touched.address &&
                    errors.address &&
                    "border-destructive focus-visible:ring-destructive/30",
                )}
              />
              {touched.address && errors.address && (
                <p className="flex items-center gap-1 text-xs text-destructive font-medium mt-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.address}
                </p>
              )}
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={!isValid || !analysis}>
            <ChefHat className="mr-1.5 h-4 w-4" /> Publish donation
          </Button>
        </form>

        <aside className="space-y-4 lg:col-span-2">
          <motion.div layout className="card-elevated p-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
              <Sparkles className="h-3.5 w-3.5" /> AI analysis
            </div>
            {!aiResult && !analysis && (
              <p className="mt-3 text-sm text-muted-foreground">
                Enter valid food details above or upload a photo and click{" "}
                <b>Run AI identification</b> to see Gemini Vision results, rescue window, and
                urgency score.
              </p>
            )}
            {aiResult && (
              <div className="mt-4 rounded-lg border p-3">
                <div className="text-xs text-muted-foreground">Identified as</div>
                <div className="mt-1 flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{aiResult.foodName}</div>
                    <div className="text-xs text-muted-foreground">{aiResult.category}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-primary">
                      {Math.round(aiResult.confidence * 100)}%
                    </div>
                    <div className="text-xs text-muted-foreground">confidence</div>
                  </div>
                </div>
              </div>
            )}
            {analysis && (
              <div className="mt-4 space-y-4">
                <div className="rounded-lg border p-4">
                  <div className="text-xs text-muted-foreground">Rescue window</div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <div className="font-display text-4xl text-foreground">
                      {analysis.rescueWindowHours}
                    </div>
                    <div className="text-sm text-muted-foreground">hours</div>
                  </div>
                </div>
                <div className="rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">Urgency score</div>
                    <UrgencyBadge level={analysis.urgencyLevel} score={analysis.urgencyScore} />
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${analysis.urgencyScore}%` }}
                    />
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">{analysis.notes}</p>
                </div>
                {form.pickupDeadline && !errors.pickupDeadline && (
                  <div className="text-xs text-muted-foreground">
                    Pickup deadline is {relativeTime(new Date(form.pickupDeadline).toISOString())}.
                  </div>
                )}
              </div>
            )}
          </motion.div>

          <div className="card-elevated p-6">
            <h3 className="text-sm font-semibold">Tips for accurate AI</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <Camera className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Shoot in good light, top-down for containers.
              </li>
              <li className="flex gap-2">
                <ChefHat className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Include one dish per photo where possible.
              </li>
              <li className="flex gap-2">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Confirm the category — you can override it.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function pad(n) {
  return String(n).padStart(2, "0");
}
function nowLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function futureLocal(hours) {
  const d = new Date(Date.now() + hours * 36e5);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
