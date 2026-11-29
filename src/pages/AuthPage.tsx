import { useState } from "react";
import type { FormEvent, InputHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  FlaskConical,
  Headset,
  LogIn,
  Lock,
  Mail,
  MapPin,
  Navigation,
  Pill,
  Store,
  User,
  UserPlus,
} from "lucide-react";
import LocationPicker from "../components/LocationPicker";
import Logo from "../components/Logo";

type Mode = "signin" | "register";

const inputClass =
  "h-11 w-full rounded-lg border border-border-strong bg-surface pl-10 pr-3 text-foreground " +
  "outline-none transition placeholder:text-subtle focus:border-ring focus:shadow-focus";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon: ReactNode;
  trailing?: ReactNode;
};

function Field({ label, icon, trailing, className, ...input }: FieldProps) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <label htmlFor={input.id} className="flex items-center gap-1 text-sm font-semibold">
        {label}
        {input.required && <span className="text-danger">*</span>}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-3 text-muted">{icon}</span>
        <input {...input} className={`${inputClass} ${trailing ? "pr-10" : ""}`} />
        {trailing && <span className="absolute right-3 top-3 text-muted">{trailing}</span>}
      </div>
    </div>
  );
}

function PasswordField({
  label,
  show,
  onToggle,
  ...input
}: Omit<FieldProps, "icon" | "trailing" | "type"> & { show: boolean; onToggle: () => void }) {
  return (
    <Field
      {...input}
      label={label}
      type={show ? "text" : "password"}
      icon={<Lock size={18} />}
      trailing={
        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? "Hide password" : "Show password"}
          className="hover:text-foreground"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      }
    />
  );
}

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("register");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [signin, setSignin] = useState({ email: "", password: "" });
  const [reg, setReg] = useState({
    pharmacyName: "",
    pharmacistName: "",
    email: "",
    password: "",
    location: "",
    latitude: "",
    longitude: "",
  });

  const setRegField = (key: keyof typeof reg) => (e: { target: { value: string } }) =>
    setReg((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSignin = (e: FormEvent) => {
    e.preventDefault();
    // TODO: call your login API (axios.post("/auth/login", signin))
    console.log("signin payload:", signin);
  };

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    if (!reg.latitude || !reg.longitude) {
      setError("Please pick the pharmacy location on the map.");
      return;
    }
    setError("");
    const payload = {
      ...reg,
      latitude: parseFloat(reg.latitude),
      longitude: parseFloat(reg.longitude),
    };
    // TODO: call your register API (axios.post("/auth/register", payload))
    console.log("register payload:", payload);
  };

  const tabClass = (active: boolean) =>
    "flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition " +
    (active ? "bg-surface text-primary shadow-sm" : "text-muted hover:text-foreground");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10">
      {/* ambient glows */}
      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />

      <div
        className={`relative w-full overflow-hidden rounded-2xl bg-surface shadow-lg ${
          mode === "register" ? "max-w-5xl" : "max-w-md"
        }`}
      >
        <div className="h-1.5 w-full bg-primary" />

        <div className="space-y-6 p-6 md:p-8">
          {/* Header */}
          <div className="flex flex-col items-center space-y-2 text-center">
            {/* Replace the icon with your logo: <img src={logo} className="h-12 w-12 rounded-lg object-contain" /> */}
            <Logo showBadge={false} />
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">Sanad</h1>
              <span className="font-display text-lg font-bold text-primary">| سند</span>
            </div>
            <p className="text-sm text-muted">Rural Pharmacy Network Portal</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 rounded-lg bg-primary-soft p-1">
            <button type="button" className={tabClass(mode === "signin")} onClick={() => setMode("signin")}>
              <LogIn size={16} /> Sign In to Pharmacy
            </button>
            <button type="button" className={tabClass(mode === "register")} onClick={() => setMode("register")}>
              <UserPlus size={16} /> Register Pharmacy
            </button>
          </div>

          {/* Sign in */}
          {mode === "signin" && (
            <form className="space-y-4" onSubmit={handleSignin}>
              <Field
                id="signin-email"
                label="Pharmacist Email"
                type="email"
                required
                icon={<Mail size={18} />}
                placeholder="clinic@sanad.health"
                value={signin.email}
                onChange={(e) => setSignin({ ...signin, email: e.target.value })}
              />
              <PasswordField
                id="signin-password"
                label="Password"
                required
                placeholder="••••••••••••"
                show={showPassword}
                onToggle={() => setShowPassword((s) => !s)}
                value={signin.password}
                onChange={(e) => setSignin({ ...signin, password: e.target.value })}
              />
              <button
                type="submit"
                className="btn-primary h-11 w-full"
              >
                Sign In to Workspace <ArrowRight size={16} />
              </button>
            </form>
          )}

          {/* Register: left = form, right = map */}
          {mode === "register" && (
            <form className="grid gap-6 lg:grid-cols-2" onSubmit={handleRegister}>
              {/* Left column */}
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="reg-pharmacy"
                    label="Pharmacy Name"
                    required
                    icon={<Store size={18} />}
                    placeholder="Al-Karamah Pharmacy"
                    value={reg.pharmacyName}
                    onChange={setRegField("pharmacyName")}
                  />
                  <Field
                    id="reg-pharmacist"
                    label="Pharmacist Name"
                    required
                    icon={<User size={18} />}
                    placeholder="Dr. Laila Haddad"
                    value={reg.pharmacistName}
                    onChange={setRegField("pharmacistName")}
                  />
                </div>
                <Field
                  id="reg-email"
                  label="Pharmacist Email"
                  type="email"
                  required
                  icon={<Mail size={18} />}
                  placeholder="pharmacist@sanad.health"
                  value={reg.email}
                  onChange={setRegField("email")}
                />
                <PasswordField
                  id="reg-password"
                  label="Password"
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
                  show={showPassword}
                  onToggle={() => setShowPassword((s) => !s)}
                  value={reg.password}
                  onChange={setRegField("password")}
                />
                <Field
                  id="reg-location"
                  label="Pharmacist Location"
                  required
                  icon={<MapPin size={18} />}
                  placeholder="City / Village / Street"
                  value={reg.location}
                  onChange={setRegField("location")}
                />
              </div>

              {/* Right column: map + coordinates */}
              <div className="flex flex-col gap-4">
                <div className="min-h-0 flex-1">
                  <LocationPicker
                    lat={reg.latitude}
                    lng={reg.longitude}
                    onChange={(latitude, longitude) =>
                      setReg((p) => ({ ...p, latitude, longitude }))
                    }
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="reg-lat"
                    label="Latitude"
                    type="number"
                    step="any"
                    min={-90}
                    max={90}
                    required
                    icon={<Navigation size={18} />}
                    placeholder="31.953900"
                    value={reg.latitude}
                    onChange={setRegField("latitude")}
                  />
                  <Field
                    id="reg-lng"
                    label="Longitude"
                    type="number"
                    step="any"
                    min={-180}
                    max={180}
                    required
                    icon={<Navigation size={18} className="rotate-90" />}
                    placeholder="35.910600"
                    value={reg.longitude}
                    onChange={setRegField("longitude")}
                  />
                </div>
              </div>

              {/* Submit spans both columns */}
              <div className="space-y-2 lg:col-span-2">
                {error && <p className="text-sm font-medium text-danger">{error}</p>}
                <button type="submit" className="btn-primary h-11 w-full">
                  Register Pharmacy <ArrowRight size={16} />
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
